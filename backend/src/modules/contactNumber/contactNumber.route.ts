import { Router } from "express";
import { contactNumberController } from "./contactNumber.controller";
import { AddContactNumberZodSchema } from "./contactNumber.validation";
import { validateRequest } from "../../middlewares/validateRequest";

const router = Router();

router.post(
  "/",
  validateRequest(AddContactNumberZodSchema),
  contactNumberController.AddContactNumber,
);

// router.get("/:id/image/:side", nidController.getNidImage);

// router.get("/:id", nidController.getNidRecord);

export const contactNumberRoutes = router;
