"use client";

import { useEffect, useRef, useState } from "react";

interface CameraCaptureProps {
    onCapture: (file: File) => void;
    onClose: () => void;
}

export default function CameraCapture({
    onCapture,
    onClose,
}: CameraCaptureProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const startCamera = async () => {
            try {
                const stream =
                    await navigator.mediaDevices.getUserMedia({
                        video: {
                            facingMode: { ideal: "environment" },
                        },
                        audio: false,
                    });

                if (cancelled) {
                    // biome-ignore lint/suspicious/useIterableCallbackReturn: <explanation>
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }

                streamRef.current = stream;

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }
            } catch {
                if (!cancelled) {
                    setError(
                        "Unable to access the camera. Allow camera permission or use file upload.",
                    );
                }
            }
        };

        void startCamera();

        return () => {
            cancelled = true;
            // biome-ignore lint/suspicious/useIterableCallbackReturn: <explanation>
            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        };
    }, []);

    const takePhoto = () => {
        const video = videoRef.current;

        if (!video || !video.videoWidth || !video.videoHeight) {
            setError("The camera is not ready yet.");
            return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext("2d");

        if (!context) {
            setError("Could not capture the image.");
            return;
        }

        context.drawImage(video, 0, 0);

        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    setError("Could not create the image.");
                    return;
                }

                const file = new File(
                    [blob],
                    `nid - ${Date.now()}.jpg`,
                    { type: "image/jpeg" },
                );

                onCapture(file);
                onClose();
            },
            "image/jpeg",
            0.92,
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-4">
                <h2 className="mb-4 text-lg font-semibold">
                    Take a photo
                </h2>

                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full rounded-xl bg-black"
                />

                {error && (
                    <p role="alert" className="mt-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <div className="mt-4 flex gap-3">
                    <button
                        type="button"
                        onClick={takePhoto}
                        className="flex-1 rounded-lg bg-green-700 px-4 py-3 font-medium text-white transition hover:bg-green-800 cursor-pointer"
                    >
                        Capture photo
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 rounded-lg border border-red-200 px-4 py-3 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}