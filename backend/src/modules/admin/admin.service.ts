import { prisma } from "../../lib/prisma";
import { BloodGroup, Gender } from "../../../generated/prisma/client";
import type { NidRecordPayload } from "./admin.interface";
import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../../lib/cloudinary";

const mapBloodGroup = (bg: string): BloodGroup => {
  const mapping: Record<string, BloodGroup> = {
    "A+": BloodGroup.APos,
    "A-": BloodGroup.ANeg,
    "B+": BloodGroup.BPos,
    "B-": BloodGroup.BNeg,
    "AB+": BloodGroup.ABPos,
    "AB-": BloodGroup.ABNeg,
    "O+": BloodGroup.OPos,
    "O-": BloodGroup.ONeg,
  };
  return mapping[bg.trim()] || BloodGroup.ABPos;
};

const addNidRecord = async (
  payload: NidRecordPayload,
  photo: Express.Multer.File,
) => {
  const prevUser = await prisma.nidRecord.findUnique({
    where: {
      nationalId: payload.nationalId,
    },
  });

  if (prevUser)
    throw new Error("A citizen with this NID number already exists");

  if (payload.gender !== Gender.MALE && payload.gender !== Gender.FEMALE)
    throw new Error("Please provide a valid gender");

  const photoUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(new Error("No result returned from Cloudinary"));
            }

            resolve(result);
          },
        )
        .end(photo?.buffer);
    },
  );

  const { bloodGroup, dateOfBirth, ...cleanPayload } = payload;

  const result = await prisma.nidRecord.create({
    data: {
      ...cleanPayload,
      bloodGroup: mapBloodGroup(bloodGroup),
      dateOfBirth: new Date(dateOfBirth),
      photo: photoUploadResult.secure_url,
      photoPublicId: photoUploadResult.public_id,
    },
  });

  return result;
};

export const adminService = {
  addNidRecord,
};
