import { z } from "zod";

export const AddContactNumberZodSchema = z.object({
  contactNumber: z
    .string()
    .length(11, "Please provide a valid 11-digits mobile number")
    .refine((val) => val === "" || /^(?:\+?880|0)1[3-9]\d{8}$/.test(val), {
      message: "Please provide a valid Bangladeshi mobile number",
    }),
});

//* GP - 017, 013
//* BL - 019, 014
//* Airtel - 016
//* Robi - 018
//* TeleTalk - 01512345678
//! City Cell - 011 (Already dead)
//! there is no 012
//todo we need to confirm from [3-9]

//? Either +880, 880, 0