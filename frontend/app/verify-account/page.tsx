"use client";

import OTPForm from "@/components/OTPForm";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MdOutlineDomainVerification } from "react-icons/md";

const VerifyAccountPage = () => {
    const searchParams = useSearchParams();
    const number = searchParams.get("number") ?? "";

    const [timeLeft, setTimeLeft] = useState(180);

    const maskedNumber =
        number.length > 3
            ? number.slice(0, 3) + "*".repeat(number.length - 6) + number.slice(-3)
            : number;

    useEffect(() => {
        if (timeLeft <= 0)
            return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => Math.max(prev - 1, 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <main className="flex min-h-[calc(100vh-5rem)] flex-col items-center px-4 py-6">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-800">
                <MdOutlineDomainVerification size={30} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
                Upload your NID
            </h1>

            <p className="mt-4 text-center">
                We have sent a 6-digit OTP to +88 {maskedNumber}
            </p>
            <p className="mt-4 text-center">
                The validity of the OTP will expire in{" "}
                <span className="font-semibold text-green-600">
                    {String(minutes).padStart(2, "0")}:
                    {String(seconds).padStart(2, "0")}
                </span>
            </p>

            {
                timeLeft === 0 && (
                    <p className="mt-2 text-center text-red-600">
                        Your OTP has expired. Please request a new one.
                    </p>
                )
            }

            <OTPForm />

            <p className="mt-10">Did not receive the OTP?</p>
            <button
                type="button"
                className="mt-3 rounded-lg border border-red-200 px-4 py-3 text-red-600 hover:bg-red-50 cursor-pointer"
            >
                Resend OTP
            </button>
        </main>
    );
};

export default VerifyAccountPage;
