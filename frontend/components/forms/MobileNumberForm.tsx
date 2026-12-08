"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaMobileAlt } from "react-icons/fa";
import { toast } from "sonner";
import { CustomButton } from "../CustomButton";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "../ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { submitContactNumberAction } from "@/app/_actions/ContactNumberAction";
import { SubmitContactNumberZodSchema } from "@/validations/contactNumberValidation";

const MobileNumberForm = ({ isMockProject = false }: { isMockProject?: boolean }) => {
  const router = useRouter();

  const [contactNumber, setContactNumber] = useState("");
  const [contactNumberError, setContactNumberError] = useState("");

  const [loading, setLoading] = useState(false);

  const validation = SubmitContactNumberZodSchema.safeParse({ contactNumber });
  const isNumberValid = validation.success;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!contactNumber) {
      setContactNumberError("Mobile number is required to proceed");
      return;
    }

    if (!validation.success) {
      const message = validation.error.issues[0]?.message ??
        "Please provide a valid mobile number.";

      setContactNumberError(message);
      toast.error(message);
      return;
    }

    setContactNumberError("");
    setLoading(true);

    try {
      const result = await submitContactNumberAction(contactNumber.trim());

      if (!result.success) {
        setContactNumberError(result.message);
        toast.error(result.message);
        return;
      }

      toast.success(result.message || "OTP sent");

      if (isMockProject) {
        if (!result.data?.otp) {
          toast.error("OTP not found!");
          return;
        }

        const params = new URLSearchParams({ otp: result.data?.otp });
        router.push(`/verify-account?${params.toString()}`);
        return;
      }

      router.push(`/verify-account`);
    }
    catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again later";

      setContactNumberError(message);
      toast.error(message);
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center m-34">
      <div className="sm:px-5 flex flex-row justify-center items-center w-fit">
        <h2 className="text-gray-900 font-semibold text-base sm:text-lg flex items-center gap-2">
          Enter your phone number to receive an OTP
        </h2>
      </div>
      <form className="w-fit flex flex-col" onSubmit={handleSubmit}>
        <div className="flex flex-row gap-5 items-center justify-center">
          <div className="bg-emerald-600 flex flex-row items-center gap-3 rounded-2xl my-5 p-3">
            <span className="mt-0.7">
              <FaMobileAlt color="white" />
            </span>

            <p className="text-gray-50">+88</p>

            <InputOTP maxLength={11} pattern={REGEXP_ONLY_DIGITS} value={contactNumber} onChange={(value) => {
              setContactNumber(value.trim());
              setContactNumberError("");

              if (value.length >= 1 && !value.startsWith("0")) {
                setContactNumberError("Mobile number must start with 0");
                return;
              }

              if (value.length >= 2 && !value.startsWith("01")) {
                setContactNumberError("Mobile number must start with 01");
                return;
              }

              if (value.length >= 3 && (value.startsWith("010") || value.startsWith("011") || value.startsWith("012"))) {
                setContactNumberError("Please provide a valid Bangladeshi mobile number");
                return;
              }
            }}>
              <InputOTPGroup className="bg-white">
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
              </InputOTPGroup>
              <InputOTPSeparator className="px-2" />
              <InputOTPGroup className="bg-white">
                <InputOTPSlot index={5} />
                <InputOTPSlot index={6} />
                <InputOTPSlot index={7} />
                <InputOTPSlot index={8} />
                <InputOTPSlot index={9} />
                <InputOTPSlot index={10} />
              </InputOTPGroup>
            </InputOTP>
          </div>
          <p className="text-end text-gray-500 text-lg">{contactNumber.length}/11</p>
        </div>
        {contactNumberError && (
          <p className="text-red-600 text-center mb-5">{contactNumberError}</p>
        )}

        <div className="flex justify-center">
          <CustomButton disabled={!isNumberValid || loading}
            className='text-lg px-8 py-4'
            preChildren=
            {
              loading && (<AiOutlineLoading3Quarters className="size-5 animate-spin mr-3" />)
            }
            text={loading ? "Proceeding..." : "Proceed"}>
          </CustomButton>
        </div>
      </form>
    </div>
  );
};

export default MobileNumberForm;
