"use client";

import type React from "react";
import { CustomButton } from "./CustomButton";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { EnterOtpZodSchema } from "@/validations/otpValidation";
import { verifyContactNumberAction } from "@/app/_actions/ContactNumberAction";

interface OTPFormProps {
  contactNumber: string;
}

const OTPForm = ({ contactNumber }: OTPFormProps) => {
  const router = useRouter();

  const [timeLeft, setTimeLeft] = useState(180);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");

  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();
  const paramsOtp = searchParams.get("otp")?.trim() ?? "";

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_MOCK_PROJECT) {
      if (!paramsOtp) {
        toast.error("OTP not found!");

        router.replace("/create-account");
      }

      toast.success("OTP is logged in console to mock OTP sending via SMS");
      console.log("OTP: ", paramsOtp, "\nOTP is logged in console to mock OTP sending via SMS");
    }
  }, [paramsOtp, router]);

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

  const validation = EnterOtpZodSchema.safeParse({ otp });
  const isOtpValid = validation.success;

  const handleResend = async () => {
    router.push("/verify-account");
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (timeLeft <= 0) {
      setOtpError("Your OTP has expired. Please request a new one.");
      return;
    }

    if (!otp) {
      setOtpError("Please enter OTP to proceed");
      return;
    }

    if (!validation.success) {
      const message = validation.error.issues[0]?.message ??
        "Please enter the correct 6-digits OTP sent to your mobile number";

      setOtpError(message);
      toast.error(message);
      return;
    }

    setOtpError("");
    setLoading(true);

    try {
      const result = await verifyContactNumberAction(otp.trim());

      if (!result.success) {
        setOtpError(result.message);
        toast.error(result.message);
        return;
      }

      toast.success(result.message || "OTP verified");
      router.push(`/upload-nid`);
    }
    catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again later";

      setOtpError(message);
      toast.error(message);
      setLoading(false);
    }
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

      <div className="m-5 flex flex-col items-center justify-center">
        <p className="mt-10">Did not receive the OTP?</p>

        {/* <form action={resendOTP}> */}
        <button
          type="button"
          onClick={handleResend}
          className="mt-3 cursor-pointer rounded-lg border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50"
        >
          Resend OTP
        </button>
        {/* </form> */}
      </div>

    </div>
  );
};

export default OTPForm;