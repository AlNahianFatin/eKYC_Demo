import type { Request } from "express";

export type NidUploadRequest = Request & {
  files?: {
    frontImage?: Express.Multer.File[];
    backImage?: Express.Multer.File[];
    [fieldname: string]: Express.Multer.File[] | undefined;
  };
};

export interface OcrFields {
  nameEn?: string;
  nameBn?: string;
  nidNumber?: string;
  dateOfBirth?: string;
  fatherName?: string;
  motherName?: string;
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
      name: string | null;
      nameEn: string | null;
      nameBn: string | null;
      nationalId: string | null;
      dateOfBirth: string | null;
      father: string | null;
      mother: string | null;
      presentAddress: string | null;
      permanentAddress: string | null;
      photo: null;
    };
  };
}
