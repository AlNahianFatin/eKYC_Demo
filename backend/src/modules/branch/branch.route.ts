import { Router } from "express";
import { branchController } from "./branch.controller";

const router = Router();

router.get("/", branchController.getAllBranches);

router.post("/", branchController.createBranch);

export const branchRoutes = router;
