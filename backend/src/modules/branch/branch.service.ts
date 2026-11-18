import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import type { CreateBranchPayload } from "./branch.interface";
import httpStatus from "http-status";

const getAllBranches = async () => {
  const branches = await prisma.branch.findMany();

  return branches;
};

const createBranch = async (payload: CreateBranchPayload) => {
  if (!payload)
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Please enter all the necessary fields first!",
    );
    concole.log("------------")

  const branch = await prisma.branch.create({
    data: { ...payload },
  });

  return branch;
};

export const branchService = {
  getAllBranches,
  createBranch,
};
