import { Router } from "express";
import { adminController } from "./admin.controller";
import { validateRequest } from "../../middlewares/validateRequest";
import { AdminValidation } from "./admin.validation";
import { auth } from "../../middlewares/auth";

const router = Router();

router.post(
  "/admin-login",
  validateRequest(AdminValidation.LoginZodSchema),
  adminController.adminLogin,
);

router.post("/admin-logout", adminController.adminLogout);

router.patch(
  "/approve-application/:applicationId",
  auth(),
  adminController.approveApplication,
);

export const adminRoutes = router;
