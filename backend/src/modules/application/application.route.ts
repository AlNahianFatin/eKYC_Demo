import { Router } from "express";
import { nidUpload, selfieUpload } from "../../middlewares/nidUpload";
import { applicationController } from "./application.controller";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import {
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

export const applicationRoutes = router;
