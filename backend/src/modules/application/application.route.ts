import { Router } from "express";
import { nidUpload, selfieUpload } from "../../middlewares/nidUpload";
import { applicationController } from "./application.controller";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import {
  addContactInfoZodSchema,
  AddContactNumberZodSchema,
  selectProductZodSchema,
} from "./application.validation";

const router = Router();

router.post(
  "/AddContactNumber",
  validateRequest(AddContactNumberZodSchema),
  applicationController.AddContactNumber,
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

export const applicationRoutes = router;
