"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FaCheckCircle } from "react-icons/fa";
import LivelinessCheck, {
    type LivelinessEvidence,
} from "@/components/LivelinessCheck";
import { Spinner } from "@/components/ui/spinner";
import {
    LIVENESS_CONFIG,
    isChallengeList,
    type ChallengeType,
    type FailReason,
} from "@/lib/liveness";

type Stage =
    | "intro"
    | "starting"
    | "check"
    | "submitting"
    | "success"
    | "retry"
    | "locked";

const FAIL_MESSAGES: Record<FailReason, string> = {
    timeout: "We didn't catch the action in time.",
    multiple_faces: "More than one face was visible in the camera.",
};

const LivenessPage = () => {
    const router = useRouter();

    const [stage, setStage] = useState<Stage>("intro");
    const [message, setMessage] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [session, setSession] = useState<{
        token: string;
        challenges: ChallengeType[];
    } | null>(null);

    useEffect(() => {
        if (!sessionStorage.getItem("ekyc:nid-uploaded")) {
            router.replace("/upload-nid");
        }
    }, [router]);

    const failAttempt = (msg: string) => {
        const next = attempt + 1;
        setAttempt(next);
        setMessage(msg);
        setStage(next >= LIVENESS_CONFIG.maxAttempts ? "locked" : "retry");
    };

    const start = async () => {
        setStage("starting");
        setMessage("");

        try {
            const res = await fetch("/api/liveness/challenge", {
                cache: "no-store",
            });
            const data = await res.json();

            if (
                !res.ok ||
                typeof data.sessionToken !== "string" ||
                !isChallengeList(data.challenges)
            ) {
                toast.error("Something went wrong. Please try again later");
                return;
            }

            setSession({
                token: data.sessionToken,
                challenges: data.challenges,
            });
            setStage("check");
        } catch {
            setMessage("Could not start the check. Please try again.");
            setStage("retry");
        }
    };

    const submit = async (evidence: LivelinessEvidence) => {
        if (!session) 
            return;

        setStage("submitting");

        try {
            const form = new FormData();
            form.append("sessionToken", session.token);
            form.append(
                "evidence",
                JSON.stringify({
                    challenges: evidence.challenges,
                    durationMs: evidence.durationMs,
                }),
            );
            form.append("selfie", evidence.selfie, "selfie.jpg");
            evidence.frames.forEach((frame, i) => {
                form.append(`frame_${i}`, frame, `frame_${i}.jpg`);
            });

            const res = await fetch("/api/liveness", {
                method: "POST",
                body: form,
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok || !data.ok) {
                toast.error(
                    data.message ?? "Verification could not be completed.",
                );
            }

            sessionStorage.setItem("ekyc:liveness-session", data.sessionId);
            toast.success("Liveness check completed.");
            setStage("success");
        } catch (err) {
            failAttempt(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again.",
            );
        }
    };

    const attemptsLeft = LIVENESS_CONFIG.maxAttempts - attempt;

    return (
        <div className="flex w-full justify-center">
            <div className="my-4 w-full max-w-7xl rounded-2xl bg-white p-4 text-center shadow-2xl sm:px-8 sm:py-4">
                <h1 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                    Liveness Check
                </h1>
                <p className="mb-6 text-sm text-gray-500 sm:text-base">
                    We need to confirm that a real person is applying. This
                    takes about 15 seconds.
                </p>

                {stage === "intro" && (
                    <div className="mx-auto max-w-md">
                        <ul className="mb-6 space-y-2 text-left text-gray-700">
                            <li>• Find a well-lit place and face the light.</li>
                            <li>• Remove sunglasses, masks and hats.</li>
                            <li>
                                • Make sure you are the only person in view.
                            </li>
                            <li>
                                • Follow the on-screen instructions, for example
                                blink or turn your head.
                            </li>
                        </ul>
                        <p className="mb-6 text-xs leading-5 text-gray-500">
                            Your camera images are used only to verify your
                            identity for this account application.
                        </p>
                        <button
                            type="button"
                            onClick={start}
                            className="w-full cursor-pointer rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white transition hover:bg-green-800"
                        >
                            Start liveness check
                        </button>
                    </div>
                )}

                {stage === "starting" && (
                    <div className="flex flex-col items-center gap-3 py-16">
                        <Spinner color="green" />
                        <p className="text-sm text-gray-500">Getting ready…</p>
                    </div>
                )}

                {stage === "check" && session && (
                    <LivelinessCheck
                        // New mount (new camera + session) for every attempt.
                        key={session.token}
                        challenges={session.challenges}
                        onComplete={submit}
                        onFail={(reason) => failAttempt(FAIL_MESSAGES[reason])}
                        onError={(msg) => failAttempt(msg)}
                    />
                )}

                {stage === "submitting" && (
                    <div className="flex flex-col items-center gap-3 py-16">
                        <Spinner color="green" />
                        <p className="text-sm text-gray-500">
                            Verifying… Please do not close this page.
                        </p>
                    </div>
                )}

                {stage === "success" && (
                    <div className="flex flex-col items-center gap-3 py-12">
                        <FaCheckCircle size={48} color="green" />
                        <p className="text-lg font-semibold text-gray-900">
                            Liveness check completed
                        </p>
                        <p className="text-sm text-gray-500">
                            Thank you. Your photo has been submitted for
                            verification.
                        </p>
                    </div>
                )}

                {stage === "retry" && (
                    <div className="mx-auto max-w-md py-8">
                        <p
                            role="alert"
                            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                        >
                            {message}
                        </p>
                        <p className="mb-5 text-sm text-gray-500">
                            {attemptsLeft} {attemptsLeft === 1 ? "attempt" : "attempts"} remaining.
                        </p>
                        <button
                            type="button"
                            onClick={start}
                            className="w-full cursor-pointer rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white transition hover:bg-green-800"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {stage === "locked" && (
                    <div className="mx-auto max-w-md py-8">
                        <p
                            role="alert"
                            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                        >
                            {message}
                        </p>
                        <p className="text-sm text-gray-600">
                            We couldn&apos;t complete the automatic check. Please
                            visit your nearest branch to continue opening your
                            account.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LivenessPage;
