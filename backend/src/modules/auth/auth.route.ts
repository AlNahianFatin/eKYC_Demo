import { Router } from "express";
import { authController } from "./auth.controller";
import { auth } from "../../middlewares/auth";

const router = Router();

// router.post("/register", authController.registerUser);

// router.post("/login", authController.loginUser);

router.post("/refresh-token", authController.refreshToken);

// router.get("/me", auth(), authController.myApplication);

// router.patch("/me", auth(Role.ADMIN, Role.LANDLORD, Role.TENANT), authController.updateProfile);

// router.patch("/updatePassword", auth(Role.ADMIN, Role.LANDLORD, Role.TENANT), authController.updatePassword);

router.delete("/clearRecords", auth(), authController.clearRecords);

export const authRoutes = router;
