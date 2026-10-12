"use client";

import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import {
    CHALLENGE_PROMPTS,
    type ChallengeType,
    extractSignals,
    type FailReason,
    LivenessSession,
    type Snapshot,
} from "@/lib/liveness";

export interface LivenessEvidence {
    /** Neutral, front-facing frame captured at the start (for face match). */
    selfie: Blob;
    /** One frame per passed challenge, same order as `challenges`. */
    frames: Blob[];
    challenges: { type: ChallengeType; passedAtMs: number }[];
    durationMs: number;
}

interface LivenessCheckProps {
    challenges: ChallengeType[];
    onComplete: (evidence: LivenessEvidence) => void;
    onFail: (reason: FailReason) => void;
    onError: (message: string) => void;
}

const WASM_PATH = "/mediapipe/wasm";
const MODEL_PATH = "/models/face_landmarker.task";

function captureFrame(
    video: HTMLVideoElement,
    maxWidth: number,
    quality: number,
): Promise<Blob> {
    const scale = Math.min(1, maxWidth / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    // Raw (un-mirrored) pixels: what the backend should see.
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error("Capture failed"))),
            "image/jpeg",
            quality,
        );
    });
}

function measureBrightness(
    video: HTMLVideoElement,
    probe: HTMLCanvasElement,
): number {
    const ctx = probe.getContext("2d", { willReadFrequently: true });
    if (!ctx) return 255;
    ctx.drawImage(video, 0, 0, probe.width, probe.height);
    const { data } = ctx.getImageData(0, 0, probe.width, probe.height);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
        sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    }
    return sum / (data.length / 4);
}

export default function LivenessCheck({
    challenges,
    onComplete,
    onFail,
    onError,
}: LivenessCheckProps) {
    const videoRef = useRef<HTMLVideoElement>(null);

    const [loading, setLoading] = useState(true);
    const [aspect, setAspect] = useState(4 / 3);
    const [snap, setSnap] = useState<Snapshot | null>(null);
    const [passed, setPassed] = useState(0);

    // Keep latest callbacks without restarting the camera effect.
    const callbacks = useRef({ onComplete, onFail, onError });
    useEffect(() => {
        callbacks.current = { onComplete, onFail, onError };
    }, [onComplete, onFail, onError]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: the session is created once per mount; the page remounts this component (via `key`) for every attempt
    useEffect(() => {
        let cancelled = false;
        let stream: MediaStream | null = null;
        let landmarker: FaceLandmarker | null = null;
        let raf = 0;

        const video = videoRef.current;

        if (!video) return;

        // MediaPipe logs INFO lines via console.error; keep real errors visible.
        const originalConsoleError = console.error;
        console.error = (...args: unknown[]) => {
            if (typeof args[0] === "string" && args[0].startsWith("INFO:")) return;
            originalConsoleError(...args);
        };

        const session = new LivenessSession(challenges);
        const probe = document.createElement("canvas");
        probe.width = 64;
        probe.height = 48;

        let selfie: Promise<Blob> | null = null;
        let frames: Promise<Blob>[] = [];
        let passedList: { type: ChallengeType; passedAtMs: number }[] = [];

        let lastVideoTime = -1;
        let lastBrightnessAt = 0;
        let brightness = 255;
        let lastKey = "";

        const stop = () => {
            cancelAnimationFrame(raf);
            stream?.getTracks().forEach((t) => {
                t.stop();
            });
            landmarker?.close();
            landmarker = null;
        };

        const tick = () => {
            if (cancelled) return;
            raf = requestAnimationFrame(tick);

            if (
                !landmarker ||
                video.readyState < 2 ||
                !video.videoWidth ||
                video.currentTime === lastVideoTime
            ) {
                return;
            }
            lastVideoTime = video.currentTime;
            const now = performance.now();

            if (now - lastBrightnessAt > 400) {
                brightness = measureBrightness(video, probe);
                lastBrightnessAt = now;
            }

            const result = landmarker.detectForVideo(video, now);
            const signals = extractSignals(
                result.faceLandmarks,
                result.faceBlendshapes,
                video.videoWidth,
                video.videoHeight,
                brightness,
            );
            const next = session.update(signals, now);

            for (const ev of next.events) {
                if (ev.type === "aligned") {
                    selfie = captureFrame(video, 1280, 0.92);
                } else if (ev.type === "challenge_passed") {
                    frames[ev.index] = captureFrame(video, 640, 0.8);
                    passedList.push({
                        type: ev.challenge,
                        passedAtMs: Math.round(ev.atMs),
                    });
                    setPassed(passedList.length);
                } else if (ev.type === "restart") {
                    selfie = null;
                    frames = [];
                    passedList = [];
                    setPassed(0);
                } else if (ev.type === "completed") {
                    const done = [...passedList];
                    const selfiePromise = selfie;
                    const framePromises = [...frames];
                    stop();
                    Promise.all([selfiePromise, ...framePromises])
                        .then(([s, ...f]) => {
                            if (!s) throw new Error("No selfie captured");
                            callbacks.current.onComplete({
                                selfie: s,
                                frames: f as Blob[],
                                challenges: done,
                                durationMs: ev.durationMs,
                            });
                        })
                        .catch(() =>
                            callbacks.current.onError(
                                "Could not capture images. Please try again.",
                            ),
                        );
                    setSnap(next);
                    return;
                } else if (ev.type === "failed") {
                    stop();
                    callbacks.current.onFail(ev.reason);
                    setSnap(next);
                    return;
                }
            }

            // Only re-render when something visible changed.
            const key = `${next.phase}|${next.index}|${next.message}|${next.warning}|${Math.round(
                next.progress * 20,
            )}`;
            if (key !== lastKey) {
                lastKey = key;
                setSnap(next);
            }
        };

        const start = async () => {
            try {
                if (!navigator.mediaDevices?.getUserMedia) {
                    throw new Error("camera-unsupported");
                }

                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: "user",
                        width: { ideal: 640 },
                        height: { ideal: 480 },
                    },
                    audio: false,
                });
            } catch {
                if (!cancelled) {
                    callbacks.current.onError(
                        "Unable to access the camera. Please allow camera permission in your browser and try again.",
                    );
                }
                return;
            }

            if (cancelled) {
                stream.getTracks().forEach((t) => {
                    t.stop();
                });
                return;
            }

            video.srcObject = stream;
            try {
                await video.play();
            } catch {
                // autoplay quirks: the frame loop still works once data arrives
            }
            if (video.videoWidth && video.videoHeight) {
                setAspect(video.videoWidth / video.videoHeight);
            }

            try {
                const { FaceLandmarker, FilesetResolver } = await import(
                    "@mediapipe/tasks-vision"
                );
                const fileset = await FilesetResolver.forVisionTasks(WASM_PATH);

                const create = (delegate: "GPU" | "CPU") =>
                    FaceLandmarker.createFromOptions(fileset, {
                        baseOptions: {
                            modelAssetPath: MODEL_PATH,
                            delegate,
                        },
                        runningMode: "VIDEO",
                        numFaces: 2, // 2 so we can detect (and reject) a second face
                        outputFaceBlendshapes: true,
                    });

                let lm: FaceLandmarker;
                try {
                    lm = await create("GPU");
                } catch {
                    lm = await create("CPU");
                }

                if (cancelled) {
                    lm.close();
                    return;
                }
                landmarker = lm;
            } catch {
                if (!cancelled) {
                    stop();
                    callbacks.current.onError(
                        "Face detection could not be loaded. Please check your connection and try again.",
                    );
                }
                return;
            }

            setLoading(false);
            raf = requestAnimationFrame(tick);
        };

        void start();

        return () => {
            cancelled = true;
            stop();
            console.error = originalConsoleError;
        };
        // The session is created once per mount; the page remounts this
        // component (via `key`) for every new attempt.
    }, []);

    const warning = snap?.warning ?? null;
    const active = snap && snap.phase !== "align" && !warning;
    const ringColor = warning
        ? "border-amber-400"
        : active || (snap?.progress ?? 0) > 0
            ? "border-green-500"
            : "border-white";

    return (
        <div className="mx-auto flex w-full max-w-md flex-col items-center">
            <div
                className="relative w-full overflow-hidden rounded-2xl bg-black"
                style={{ aspectRatio: aspect }}
            >
                {/* Mirrored preview feels natural; analysis uses raw frames. */}
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full -scale-x-100 object-cover"
                />

                {/* Face oval; the box-shadow darkens everything outside it. */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div
                        className={`aspect-[4/5] h-[82%] max-w-[90%] rounded-[50%] border-4 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] transition-colors ${ringColor}`}
                    />
                </div>

                {loading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 text-white">
                        <Spinner color="white" />
                        <p className="text-sm">Preparing camera…</p>
                    </div>
                )}

                {warning && (
                    <p className="absolute inset-x-3 bottom-3 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white">
                        {warning}
                    </p>
                )}
            </div>

            <output className="mt-5 block min-h-16 text-center" aria-live="polite">
                <p className="text-lg font-semibold text-gray-900 sm:text-xl">
                    {snap?.message ?? "Look straight at the camera"}
                </p>
                {snap?.phase === "challenge" && snap.challenge && (
                    <p className="mt-1 text-sm text-gray-500">
                        {snap.challenge === "turn_left" &&
                            "Turn toward the left side of the screen"}
                        {snap.challenge === "turn_right" &&
                            "Turn toward the right side of the screen"}
                        {snap.challenge === "blink" && "Close and open your eyes once"}
                        {snap.challenge === "smile" && "Show a natural smile"}
                        {snap.challenge === "open_mouth" && "Open wide, then relax"}
                    </p>
                )}
            </output>

            <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200"
                aria-hidden="true"
            >
                <div
                    className="h-full rounded-full bg-green-600 transition-[width] duration-100"
                    style={{ width: `${Math.round((snap?.progress ?? 0) * 100)}%` }}
                />
            </div>

            <ol className="mt-5 flex w-full justify-center gap-2" aria-label="Steps">
                {challenges.map((c, i) => {
                    const state =
                        i < passed
                            ? "done"
                            : i === snap?.index && snap.phase === "challenge"
                                ? "current"
                                : "todo";
                    return (
                        <li
                            key={c}
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${state === "done"
                                    ? "border-green-600 bg-green-600 text-white"
                                    : state === "current"
                                        ? "border-green-600 text-green-700"
                                        : "border-gray-300 text-gray-400"
                                }`}
                        >
                            {state === "done" ? "✓ " : ""}
                            {CHALLENGE_PROMPTS[c]}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
