"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaMobileAlt } from "react-icons/fa";
import { toast } from "sonner";
import { Button } from "./Button";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "./ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";

const MobileNumberForm = () => {
  const router = useRouter();

  const [number, setNumber] = useState("");
  const [numberError, setNumberError] = useState("");

  const isNumberValid = /^01\d{9}$/.test(number);

  // const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
  //   const value = e.target.value;

  //   if (!/^\d*$/.test(value)) {
  //     return;
  //   }

  //   setNumber(value);
  //   setNumberError("");

  //   if (value.length > 0 && !value.startsWith("01")) {
  //     setNumberError("Mobile number must start with 01");
  //     return;
  //   }
  // };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!number) {
      setNumberError("Mobile number is required to proceed");
      return;
    }

    if (!isNumberValid) {
      setNumberError(
        number.startsWith("01")
          ? "Please enter a valid 11 digit mobile number"
          : "Mobile number must start with 01",
      );
      return;
    }

    setNumberError("");

    toast.success("OTP sent");

    router.push(`/verify-account?number=${encodeURIComponent(number)}`);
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
          <div className="bg-green-700 flex flex-row items-center gap-3 rounded-2xl my-5 p-3">
            <span className="mt-0.7">
              <FaMobileAlt color="white" />
            </span>

            <p className="text-gray-50">+88</p>

            {/* <input
              type="text"
              inputMode="numeric"
              placeholder="Enter Your Phone Number"
              className="bg-gray-50 max-w-55 px-2 text-center"
              value={number}
              onChange={handleChange}
              maxLength={11}
            /> */}

            <InputOTP maxLength={11} pattern={REGEXP_ONLY_DIGITS} value={number} onChange={(value) => {
              setNumber(value);
              setNumberError("");

              if (number.length > 0 && !number.startsWith("01")) {
                setNumberError("Mobile number must start with 01");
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
          <p className="text-end mt-5 text-gray-500">{number.length}/11</p>
        </div>
        {numberError && (
          <p className="text-red-600 text-center">{numberError}</p>
        )}

        <div className="flex justify-center">
          <Button text="Proceed" disabled={!isNumberValid} className='text-lg px-8 py-4' />
        </div>
      </form>
    </div>
  );
};

export default MobileNumberForm;
