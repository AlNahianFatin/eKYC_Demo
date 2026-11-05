import { Router } from "express";
import { nidUpload, selfieUpload } from "../../middlewares/nidUpload";
import { nidController } from "./nid.controller";
import { auth } from "../../middlewares/auth";

const router = Router();

router.post("/uploadNidImages", nidUpload, auth(), nidController.uploadNidImages);
router.post("/verifyFace", auth(), selfieUpload, nidController.verifyFace);

// router.get("/:id/image/:side", nidController.getNidImage);

// router.get("/:id", nidController.getNidRecord);

export const nidRoutes = router;
