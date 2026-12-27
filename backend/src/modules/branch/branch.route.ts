import { Router } from "express";
import { branchController } from "./branch.controller";
import { auth } from "../../middlewares/auth";

const router = Router();

router.get("/", branchController.getAllBranches);

router.post("/", auth(), branchController.createBranch);

export const branchRoutes = router;
