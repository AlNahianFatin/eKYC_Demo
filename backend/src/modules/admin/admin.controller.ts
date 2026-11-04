// import { adminService } from "./admin.service";
// import { catchAsync } from "../../utils/catchAsync";
// import type { Request, Response } from "express";
// import httpStatus from "http-status";
// import { sendResponse } from "../../utils/sendResponse";

// const addNidRecord = catchAsync(async (req: Request, res: Response) => {
//   const files = req.files as { [fieldname: string]: Express.Multer.File[] };
//   const photo = files?.["photo"] ? files["photo"][0] : null;

//   if (!photo)
//     throw new Error("Please upload images of both sides of NID first");

//   const payload = req.body;

//   const result = await adminService.addNidRecord(payload, photo);

//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.CREATED,
//     message: `NID record created successfully`,
//     data: result,
//   });
// });

// const updateNidRecord = catchAsync(async (req: Request, res: Response) => {
//   const id = req.params.id as string;
//   const files = req.files as { [fieldname: string]: Express.Multer.File[] };
//   const photo = files?.["photo"] ? files["photo"][0] : null;

//   if (!id) throw new Error("Please select a user record first!");

//   const payload = req.body;

//   const result = await adminService.updateNidRecord(id, payload, photo);

//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.OK,
//     message: `NID record updated successfully`,
//     data: result,
//   });
// });

// const removeNidRecord = catchAsync(async (req: Request, res: Response) => {
//   const id = req.params.id as string;

//   if (!id) throw new Error("Please select an user record first!");

//   const result = await adminService.removeNidRecord(id);

//   sendResponse(res, {
//     success: true,
//     statusCode: httpStatus.OK,
//     message: `NID record deleted successfully`,
//     data: result,
//   });
// });

// export const adminController = {
//   addNidRecord,
//   updateNidRecord,
//   removeNidRecord,
// };
