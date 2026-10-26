import { Router } from "express";
import { adminController } from "./admin.controller";
import { upload } from "../../lib/multer";

const router = Router();

router.post("/add-nid-record",
    upload.fields([
		{
			name: "photo",
			maxCount: 1,
		},
	]), adminController.addNidRecord)

export const adminRoutes = router;
