import { Router } from "express";
import { nidUpload, selfieUpload } from "../../middlewares/nidUpload";
import { applicationController } from "./application.controller";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  addContactInfoZodSchema,
  EnterOtpZodSchema,
  selectProductZodSchema,
  submitAccountInfoZodSchema,
  SubmitContactNumberZodSchema,
  submitPersonalInfoZodSchema,
} from "./application.validation";
import { upload } from "../../lib/multer";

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

router.post("/resendOtp", auth(), applicationController.resendOtp);

router.post(
  "/uploadNidImages",
  auth(),
  nidUpload,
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
  "/submitContactInformation",
  auth(),
  validateRequest(addContactInfoZodSchema),
  applicationController.addContactInformation,
);

router.get(
  "/getNidPersonalInformation",
  auth(),
  applicationController.getNidPersonalInformation,
);

router.post(
  "/submitPersonalInformation",
  auth(),
  validateRequest(submitPersonalInfoZodSchema),
  applicationController.submitPersonalInformation,
);

router.post(
  "/submitAccountInformation",
  auth(),
  validateRequest(submitAccountInfoZodSchema),
  applicationController.submitAccountInformation,
);

router.post(
  "/submitNomineeInformation",
  upload.fields([
    {
      name: "nomineeImage",
      maxCount: 1,
    },

    {
      name: "frontDocumentImage",
      maxCount: 1,
    },
    {
      name: "backDocumentImage",
      maxCount: 1,
    },
  ]),
  auth(),
  applicationController.submitNomineeInformation,
);

router.post(
  "/submitSignature",
  upload.fields([
    {
      name: "signatureImage",
      maxCount: 1,
    },
  ]),
  auth(),
  applicationController.submitSignature,
);

router.get(
  "/getMyApplicationData",
  auth(),
  applicationController.myApplicationData,
);

router.post(
  "/confirmMyApplication",
  auth(),
  applicationController.confirmMyApplication,
);

router.post("/continuePreviousApplication",
  auth(),
  applicationController.continuePreviousApplication
);

router.get(
  "/getNidImages",
  auth(),
  applicationController.getNidImages
);

router.get(
  "/getMyData",
  auth(),
  applicationController.myData,
);

export const applicationRoutes = router;
