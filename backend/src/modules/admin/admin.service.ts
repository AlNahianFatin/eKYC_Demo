// import { prisma } from "../../lib/prisma";
// import { BloodGroup, Gender } from "../../../generated/prisma/client";
// import type {
//   NidRecordAddPayload,
//   NidRecordUpdatePayload,
// } from "./admin.interface";
// import type { UploadApiResponse } from "cloudinary";
// import { cloudinary } from "../../lib/cloudinary";

// const mapBloodGroup = (bg: string): BloodGroup => {
//   const mapping: Record<string, BloodGroup> = {
//     "A+": BloodGroup.APos,
//     "A-": BloodGroup.ANeg,
//     "B+": BloodGroup.BPos,
//     "B-": BloodGroup.BNeg,
//     "AB+": BloodGroup.ABPos,
//     "AB-": BloodGroup.ABNeg,
//     "O+": BloodGroup.OPos,
//     "O-": BloodGroup.ONeg,
//   };
//   return mapping[bg.trim()] || BloodGroup.ABPos;
// };

// const addNidRecord = async (
//   payload: NidRecordAddPayload,
//   photo: Express.Multer.File,
// ) => {
//   const prevUser = await prisma.nidRecord.findUnique({
//     where: {
//       nationalId: payload.nationalId,
//     },
//   });

//   if (prevUser)
//     throw new Error("A citizen with this NID number already exists");

//   if (payload.gender !== Gender.MALE && payload.gender !== Gender.FEMALE)
//     throw new Error("Please provide a valid gender");

//   const photoUploadResult = await new Promise<UploadApiResponse>(
//     (resolve, reject) => {
//       cloudinary.uploader
//         .upload_stream(
//           {
//             resource_type: "auto",
//           },

//           async (error, result) => {
//             if (error) {
//               return reject(error);
//             }

//             if (!result) {
//               return reject(new Error("No result returned from Cloudinary"));
//             }

//             resolve(result);
//           },
//         )
//         .end(photo?.buffer);
//     },
//   );

//   const { bloodGroup, dateOfBirth, ...cleanPayload } = payload;

//   const result = await prisma.nidRecord.create({
//     data: {
//       ...cleanPayload,
//       bloodGroup: mapBloodGroup(bloodGroup),
//       dateOfBirth: new Date(dateOfBirth),
//       photo: photoUploadResult.secure_url,
//       photoPublicId: photoUploadResult.public_id,
//     },
//   });

//   return result;
// };

// const updateNidRecord = async (
//   id: string,
//   payload: NidRecordUpdatePayload,
//   photo: Express.Multer.File | null | undefined,
// ) => {
//   if (!id) throw new Error("Please select a user record first!");

//   const prevUser = await prisma.nidRecord.findUnique({
//     where: { id },
//   });

//   if (!prevUser) throw new Error("User profile not found!");

//   if (
//     payload.gender &&
//     payload.gender !== Gender.MALE &&
//     payload.gender !== Gender.FEMALE
//   )
//     throw new Error("Please provide a valid gender");

//   let photoUpdateResult: UploadApiResponse | null = null;

//   if (photo) {
//     photoUpdateResult = await new Promise<UploadApiResponse>(
//       (resolve, reject) => {
//         cloudinary.uploader
//           .upload_stream({ resource_type: "image" }, (error, result) => {
//             if (error) return reject(error);

//             if (!result) {
//               return reject(new Error("No result returned from Cloudinary"));
//             }

//             resolve(result);
//           })
//           .end(photo.buffer);
//       },
//     );
//   }

//   const { bloodGroup, dateOfBirth, ...cleanPayload } = payload;

//   try {
//     const result = await prisma.nidRecord.update({
//       where: { id },
//       data: {
//         ...cleanPayload,
//         bloodGroup: bloodGroup
//           ? mapBloodGroup(bloodGroup)
//           : prevUser.bloodGroup,
//         dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : prevUser.dateOfBirth,

//         ...(photoUpdateResult
//           ? {
//               photo: photoUpdateResult.secure_url,
//               photoPublicId: photoUpdateResult.public_id,
//             }
//           : {}),
//       },
//     });

//     if (photoUpdateResult && prevUser.photoPublicId) {
//       try {
//         await cloudinary.uploader.destroy(prevUser.photoPublicId, {
//           resource_type: "image",
//         });
//       } catch (error) {
//         console.error("Failed to delete previous Cloudinary image:", error);
//       }
//     }

//     return result;
//   } catch (error) {
//     if (photoUpdateResult) {
//       try {
//         await cloudinary.uploader.destroy(photoUpdateResult.public_id, {
//           resource_type: "image",
//         });
//       } catch (cleanupError) {
//         console.error("Failed to clean up newly uploaded image:", cleanupError);
//       }
//     }

//     throw error;
//   }
// };

// const removeNidRecord = async (id: string) => {
//   if (!id) throw new Error("Please select a user record first!");

//   const prevUser = await prisma.nidRecord.findUnique({
//     where: { id },
//   });

//   if (!prevUser) throw new Error("User profile not found!");

//   try {
//     const result = await prisma.nidRecord.delete({
//       where: { id },
//     });

//     if (prevUser.photoPublicId) {
//       try {
//         await cloudinary.uploader.destroy(prevUser.photoPublicId, {
//           resource_type: "image",
//         });
//       } catch (error) {
//         console.error("Failed to delete previous Cloudinary image: ", error);
//         throw new Error("Failed to delete previous user photo!");
//       }
//     }

//     return result;
//   } catch (error) {
//     console.error("Failed to delete user NID record: ", error);
//     throw new Error("Failed to delete user NID record! Please try again.");
//   }
// };

// export const adminService = {
//   addNidRecord,
//   updateNidRecord,
//   removeNidRecord,
// };
