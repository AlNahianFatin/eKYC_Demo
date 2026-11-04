import { Router } from "express";
import { nidUpload } from "../../middlewares/nidUpload";
import { nidController } from "./nid.controller";
import { auth } from "../../middlewares/auth";

const router = Router();

router.post("/upload", nidUpload, auth(), nidController.uploadNidImages);
// router.post("/upload/:applicationId", nidUpload, nidController.uploadNidImages);

// router.get("/:id/image/:side", nidController.getNidImage);

router.get("/:id", nidController.getNidRecord);

export const nidRoutes = router;
