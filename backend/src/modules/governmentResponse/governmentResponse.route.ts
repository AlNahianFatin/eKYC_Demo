import { Router } from "express";
import { upload } from "../../lib/multer";
import { governmentResponseController } from "./governmentResponse.controller";
import { governmentApiAuth } from "../../middlewares/governmentApiAuth";

const router = Router();

router.post("/addNidRecord",
    upload.fields([
        {
            name: "photo",
            maxCount: 1,
        },
    ]), governmentResponseController.addNidRecord);

router.get("/getNidRecord/:nationalId", governmentApiAuth, governmentResponseController.getNidRecord);

router.put("/updateNidRecord/:id",
    upload.fields([
        {
            name: "photo",
            maxCount: 1,
        },
    ]), governmentResponseController.updateNidRecord);

router.delete("/deleteNidRecord/:id", governmentResponseController.deleteNidRecord);

export const governmentResponseRoutes = router;
