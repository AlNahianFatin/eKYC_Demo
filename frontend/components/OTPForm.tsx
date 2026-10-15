"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { type ChangeEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "./Button";

interface OTPFormProps {
  number: string;
}

const OTPForm = ({ number }: OTPFormProps) => {
  const router = useRouter();

  const [timeLeft, setTimeLeft] = useState(180);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");

  const maskedNumber =
    number.length > 3
      ? number.slice(0, 3) +
      "*".repeat(Math.max(0, number.length - 6)) +
      number.slice(-3)
      : number;

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const isOtpValid = /^\d{6}$/.test(otp);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (!/^\d*$/.test(value)) return;

    setOtp(value);
    setOtpError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (timeLeft <= 0) {
      setOtpError("Your OTP has expired. Please request a new one.");
      return;
    }

    if (!otp) {
      setOtpError("Please enter OTP to proceed");
      return;
    }

    if (!isOtpValid) {
      setOtpError("Please enter the valid 6 digit OTP");
      return;
    }

    setOtpError("");

    // Demo only: this does not verify the OTP with a server.
    toast.success("OTP verified");

    router.push("/upload-nid");
  };

  return (
    <div className="m-8 flex flex-col items-center justify-center sm:m-12">
      <p className="text-center text-sm text-gray-500 sm:text-base">
        We have sent a 6-digit OTP to +88 {maskedNumber}
      </p>

      <p className="mt-5 text-center text-sm text-gray-500 sm:text-base">
        The validity of the OTP will expire in{" "}
        <span className="font-semibold text-green-600">
          {String(minutes).padStart(2, "0")}:
          {String(seconds).padStart(2, "0")}
        </span>
      </p>

      {timeLeft === 0 && (
        <p className="mt-2 text-center text-red-600">
          Your OTP has expired. Please request a new one.
        </p>
      )}

      <form className="flex w-fit flex-col" onSubmit={handleSubmit}>
        <div className="flex flex-row items-center justify-center gap-5">
          <div className="mt-5 flex flex-row items-center gap-3 rounded-2xl bg-green-700 p-3">
            <p className="text-gray-50">OTP</p>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter Your OTP"
              className="max-w-35 bg-gray-50 px-2 text-center text-gray-900"
              value={otp}
              onChange={handleChange}
              maxLength={6}
              aria-label="Six-digit OTP"
            />
          </div>

          <p className="mt-5 text-end text-gray-500">
            {otp.length}/6
          </p>
        </div>

        {otpError && (
          <p role="alert" className="mt-2 text-center text-red-600">
            {otpError}
          </p>
        )}

        <div className="mt-5 flex justify-center">
          <Button
            text="Proceed"
            disabled={!isOtpValid || timeLeft === 0}
            className="text-lg px-8 py-4"
          />
        </div>
      </form>
    </div>
  );
};

export default OTPForm;