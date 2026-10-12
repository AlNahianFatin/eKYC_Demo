"use client"

import React, { ChangeEvent, useState } from 'react'
import { Button } from './Button';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const OTPForm = () => {
    const router = useRouter();

    const [otp, setOtp] = useState("");
    const [otpError, setOtpError] = useState("");

    const isOtpValid = /^\d{6}$/.test(otp);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        if (!/^\d*$/.test(value)) {
            return;
        }

        setOtp(value);
        setOtpError("");

        // if (otp.length === 6)
        //     setIsOtpValid(true);
    };


    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!otp) {
            setOtpError("Please enter OTP to proceed");
            return;
        }

        if (otp.length !== 6) {
            setOtpError("Please enter the valid 6 digit OTP");
            return;
        }

        setOtpError("");

        toast.success("OTP verified");

        router.push(`./upload-nid`);
    };

    return (
        <div className="flex flex-col items-center justify-center m-23">
            <form
                className="w-fit flex flex-col"
                onSubmit={handleSubmit}
            >
                <div className="flex flex-row gap-5 items-center justify-center">
                    <div className="bg-green-700 flex flex-row items-center gap-3 rounded-2xl mt-5 p-3">
                        <span className="mt-0.7">

                        </span>

                        <p className="text-gray-50">OTP</p>

                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder="Enter Your OTP"
                            className="bg-gray-50 max-w-35 px-2 text-center"
                            value={otp}
                            onChange={handleChange}
                            maxLength={6}
                        />
                    </div>
                    <p className="text-end mt-5 text-gray-500">
                        {otp.length}/6
                    </p>
                </div>
                {
                    otpError && (
                        <p className="text-red-600 text-center">
                            {otpError}
                        </p>
                    )
                }

                <div className="flex justify-center">
                    <Button text="Proceed" disabled={!isOtpValid} />
                </div>
            </form>
        </div>
    );
}

export default OTPForm