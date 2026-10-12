"use client";

import { FaMobileAlt } from "react-icons/fa";
import { ChangeEvent, useState } from "react";
import { Button } from "./Button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const MobileNumberForm = () => {
    const router = useRouter();

    const [number, setNumber] = useState("");
    const [numberError, setNumberError] = useState("");

    const isNumberValid = /^01\d{9}$/.test(number);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        if (!/^\d*$/.test(value)) {
            return;
        }

        setNumber(value);
        setNumberError("");

        if (value.length > 0 && !value.startsWith("01")) {
            setNumberError("Mobile number must start with 01");
            return;
        }
    };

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
                    : "Mobile number must start with 01"
            );
            return;
        }

        setNumberError("");

        toast.success("OTP sent");
        
        router.push(`/verify-account?number=${encodeURIComponent(number)}`);
    };

    return (
        <div className="flex flex-col items-center m-35">
            <form
                className="w-fit flex flex-col"
                onSubmit={handleSubmit}
            >
                <div className="flex flex-row gap-5 items-center justify-center">
                    <div className="bg-green-700 flex flex-row items-center gap-3 rounded-2xl mt-5 p-3">
                        <span className="mt-0.7">
                            <FaMobileAlt color="white" />
                        </span>

                        <p className="text-gray-50">+88</p>

                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder="Enter Your Phone Number"
                            className="bg-gray-50 max-w-55 px-2 text-center"
                            value={number}
                            onChange={handleChange}
                            maxLength={11}
                        />
                    </div>
                    <p className="text-end mt-5 text-gray-500">
                        {number.length}/11
                    </p>
                </div>
                {
                    numberError && (
                        <p className="text-red-600 text-center">
                            {numberError}
                        </p>
                    )
                }

                <div className="flex justify-center">
                    <Button text="Proceed" disabled={!isNumberValid} />
                </div>
            </form>
        </div>
    );
};

export default MobileNumberForm;
