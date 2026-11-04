"use client";

import type React from "react";
import { CustomButton } from "./CustomButton";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { EnterOtpZodSchema } from "@/validations/otpValidation";

interface OTPFormProps {
  contactNumber: string;
}

const OTPForm = ({ contactNumber }: OTPFormProps) => {
  const router = useRouter();

  const [timeLeft, setTimeLeft] = useState(180);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");

  const [loading, setLoading] = useState(false);

  const maskedContactNumber =
    contactNumber.length > 3
      ? contactNumber.slice(0, 3) +
      "*".repeat(Math.max(0, contactNumber.length - 6)) +
      contactNumber.slice(-3)
      : contactNumber;

  useEffect(() => {
    if (!contactNumber) {
      toast.error("Please enter valid phone number to continue!");
      router.push("/create-account");
      return;
    }

    if (timeLeft <= 0)
      return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, contactNumber, router]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const otpValidation = EnterOtpZodSchema.safeParse({
    otp,
  });
  const isOtpValid = otpValidation.success;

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

    const validation = EnterOtpZodSchema.safeParse({ otp });

    if (!validation.success) {
      const message = validation.error.issues[0]?.message ??
        "Please enter the correct 6-digits OTP sent to your mobile number";

      setOtpError(message);
      toast.error(message);
      return;
    }

    setOtpError("");
    setLoading(true);

    // Demo only: this does not verify the OTP with a server.
    toast.success("OTP verified");

    router.push(`/upload-nid`);
    // router.push(`/upload-nid?number=${encodeURIComponent(contactNumber)}`);
  };

  return (
    <div className="m-120 flex flex-col items-center justify-center sm:m-5">
      <p className="text-center text-sm text-gray-500 sm:text-base">
        We have sent a 6-digit OTP to +88 {maskedContactNumber}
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
            <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={otp} onChange={(value) => {
              setOtp(value);
              setOtpError("");
            }}>
              <InputOTPGroup className="bg-white">
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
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
          <CustomButton disabled={!isOtpValid || timeLeft === 0 || loading}
            className='text-lg px-8 py-4 flex'
            preChildren=
            {
              loading && (<AiOutlineLoading3Quarters className="size-6 animate-spin mr-3" />)
            }
            text={loading ? "Verifying..." : "Verify"}>
          </CustomButton>
        </div>
      </form>

    </div>
  );
};

export default OTPForm;