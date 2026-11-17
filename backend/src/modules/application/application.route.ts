import { Router } from "express";
import { nidUpload, selfieUpload } from "../../middlewares/nidUpload";
import { applicationController } from "./application.controller";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  addContactInfoZodSchema,
  EnterOtpZodSchema,
  selectProductZodSchema,
  SubmitContactNumberZodSchema,
  submitPersonalInfoZodSchema,
} from "./application.validation";

const router = Router();

router.post(
  "/SubmitContactNumber",
  validateRequest(SubmitContactNumberZodSchema),
  applicationController.SubmitContactNumber,
);

router.post(
  "/verifyContactNumber",
  validateRequest(EnterOtpZodSchema),
  auth(),
  applicationController.VerifyContactNumber,
);

router.post(
  "/resendOtp",
  auth(),
  applicationController.resendOtp,
);

router.post(
  "/uploadNidImages",
  nidUpload,
  auth(),
  applicationController.uploadNidImages,
);

router.post(
  "/verifyFace",
  auth(),
  selfieUpload,
  applicationController.verifyFace,
);

router.post(
  "/selectProduct",
  auth(),
  validateRequest(selectProductZodSchema),
  applicationController.addProduct,
);

router.get("/getAddresses", auth(), applicationController.getAddresses);

router.post(
  "/addContactInformation",
  auth(),
  validateRequest(addContactInfoZodSchema),
  applicationController.addContactInformation,
);

router.get("/getNidPersonalInformation", auth(), applicationController.getNidPersonalInformation);

router.post(
  "/submitPersonalInformation",
  auth(),
  validateRequest(submitPersonalInfoZodSchema),
  applicationController.submitPersonalInformation,
);

export const applicationRoutes = router;
