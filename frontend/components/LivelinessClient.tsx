"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { toast } from "sonner";
import LivelinessCheck, {
    type LivelinessEvidence,
} from "@/components/LivelinessCheck";
import { Spinner } from "@/components/ui/spinner";
import {
    type ChallengeType,
    type FailReason,
    isChallengeList,
    LIVELINESS_CONFIG,
} from "@/lib/liveliness";
import Steps from "@/components/Steps";

type Stage =
    | "intro"
    | "starting"
    | "check"
    | "submitting"
    | "success"
    | "retry"
    | "locked";

const FAIL_MESSAGES: Record<FailReason, string> = {
    timeout: "We couldn't catch the action in time.",
    multiple_faces: "More than one face was visible in the camera.",
};

const LivelinessClientPage = () => {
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
        setStage(next >= LIVELINESS_CONFIG.maxAttempts ? "locked" : "retry");
    };

    const start = async () => {
        setStage("starting");
        setMessage("");

        try {
            const res = await fetch("/api/liveliness/challenge", {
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
        if (!session) return;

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

            const res = await fetch("/api/liveliness", {
                method: "POST",
                body: form,
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok || !data.ok) {
                const errorMessage =
                    data.message ?? "Verification could not be completed.";

                toast.error(errorMessage);
                failAttempt(errorMessage);
                return;
            }

            sessionStorage.setItem("ekyc:liveliness-session", data.sessionId);
            toast.success("Liveliness and face matching completed.");
            setStage("success");

            router.push("/product-selection");
        } catch (err) {
            failAttempt(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again later",
            );
        }
    };

    const attemptsLeft = LIVELINESS_CONFIG.maxAttempts - attempt;

    return (
        <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto flex flex-col items-center">
                <Steps stepNumber={4} />

                <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                    <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
                        <div className="flex flex-col justify-center items-center">
                            <h1 className="text-2xl sm:text-2xl font-bold mt-1">
                                Check Liveliness
                            </h1>
                        </div>
                    </div>

                    <div className="my-5">
                        <p className="mb-5 text-sm text-gray-500 sm:text-base text-center">
                            We need to confirm that a real person is applying. This takes
                            about 15 seconds.
                        </p>

                        {stage === "intro" && (
                            <div className="mx-auto max-w-md">
                                <ul className="mb-6 space-y-2 text-left text-gray-700">
                                    <li>• Find a well-lit place and face the light.</li>
                                    <li>• Remove sunglasses, masks and hats.</li>
                                    <li>• Make sure you are the only person in view.</li>
                                    <li>
                                        • Follow the on-screen instructions, for example blink or
                                        turn your head.
                                    </li>
                                </ul>
                                <p className="mb-6 text-xs leading-5 text-gray-500">
                                    Your camera images are used only to verify your identity for
                                    this account application.
                                </p>

                                <div className="flex justify-center">
                                    <button
                                        type="button"
                                        onClick={start}
                                        className="px-8 py-4 w-full sm:w-auto inline-flex items-center justify-center rounded-xl text-white font-semibold text-sm shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20">
                                        Start Liveliness Check
                                    </button>
                                </div>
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
                                    Identity verification completed
                                </p>
                                <p className="text-sm text-gray-500">
                                    Your live selfie matches the photograph on your NID record.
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
                                    {attemptsLeft} {attemptsLeft === 1 ? "attempt" : "attempts"}{" "}
                                    remaining.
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
                                    We couldn&apos;t complete the automatic check. Please visit
                                    your nearest branch to continue opening your account.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LivelinessClientPage;
