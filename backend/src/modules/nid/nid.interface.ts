import type { Request } from "express";

export type NidUploadRequest = Request & {
  files?: {
    frontImage?: Express.Multer.File[];
    backImage?: Express.Multer.File[];
    [fieldname: string]: Express.Multer.File[] | undefined;
  };
};

export interface OcrFields {
  nameBn?: string;
  nameEn?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  nidNumber: string;
  address?: string;
}

export interface BangladeshNidMockResponse {
  success: boolean;
  code: string;
  message: string;
  data: {
    requestId: string;
    status: "VERIFIED_DEMO";
    source: "LOCAL_MOCK_DATABASE";
    person: {
      nameEn: string | null;
      nameBn: string | null;
      nationalId: string | null;
      dateOfBirth: string | null;
      fatherName: string | null;
      motherName: string | null;
      presentAddress: string | null;
      permanentAddress: string | null;
      photo: Express.Multer.File[] | null;
    };
  };
}
