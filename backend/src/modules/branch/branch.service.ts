import { prisma } from "../../lib/prisma";
import { CreateBranchPayload } from "./branch.interface";

const getAllBranches = async () => {
  const branches = await prisma.branch.findMany();

  return branches;
};

const createBranch = async (payload: CreateBranchPayload) => {
  if (!payload) throw new Error("Please enter all the necessary fields first!");

  const branch = await prisma.branch.create({
    data: { ...payload },
  });

  return branch;
};

export const branchService = {
  getAllBranches,
  createBranch,
};
