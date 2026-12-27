import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { validateRequest } from "../../middlewares/validateRequest";
import { adminController } from "./admin.controller";
import { AdminValidation } from "./admin.validation";

const router = Router();

router.post(
  "/admin-login",
  validateRequest(AdminValidation.LoginZodSchema),
  adminController.adminLogin,
);

router.post("/admin-logout", auth(), adminController.adminLogout);

router.patch(
  "/approve-application/:applicationId",
  auth(),
  adminController.approveApplication,
);

export const adminRoutes = router;
