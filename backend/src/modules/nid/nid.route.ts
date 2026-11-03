import { Router } from "express";
import { nidUpload } from "../../middlewares/nidUpload";
import { nidController } from "./nid.controller";

const router = Router();

router.post("/upload/:applicationId", nidUpload, nidController.uploadNidImages);

// router.get("/:id/image/:side", nidController.getNidImage);

router.get("/:id", nidController.getNidRecord);

export const nidRoutes = router;
