import { z } from "zod";

export const EnterOtpZodSchema = z.object({
  otp: z
    .string()
    .length(6, "Please enter the correct 6-digits OTP sent to your mobile number")
});