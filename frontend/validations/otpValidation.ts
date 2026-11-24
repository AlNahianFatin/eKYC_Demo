import { z } from "zod";

export const EnterOtpZodSchema = z.object({
  otp: z
    .string()
    .length(6, "Please provide the valid 6-digits OTP sent to your provided mobile number")
    .refine((val) => val === "" || /\d{6}$/.test(val), {
      message: "Please provide the valid 6-digits OTP sent to your provided mobile number",
    }),
});