import type { Request } from "express";

export interface NidUploadRequest {
  applicationId?: string;
  frontImage: Express.Multer.File;
  backImage: Express.Multer.File;
}

export interface OcrFields {
  nameBn?: string;
  nameEn?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  nidNumber: string;
  address?: string;
}

interface address {
  house: string;
  road: string;
  postOffice: string;
  district: string;
  country: string;
}

export interface BangladeshNidMockResponse {
  success: boolean;
  code: number;
  message: string;
  data: {
    requestId: string;
    verified: boolean;
    status: string;
    source: string;
    person: {
      // nameEn: string | null;
      // nameBn: string | null;
      // nationalId: string | null;
      // dateOfBirth: Date | null;
      // fatherName: string | null;
      // motherName: string | null;
      // presentAddress: string | null;
      // permanentAddress: string | null;
      photo: string;
      presentAddress: address | null;
      permanentAddress: address | null;
      // nidPhoto: {
      //   userNidFrontImage: {
      //     frontNidImagePublicId: string | null;
      //     frontNidImage: string | null;
      //   };
      //   userNidBackImage: {
      //     backNidImagePublicId: string | null;
      //     backNidImage: string | null;
      //   };
      // };
    };
  };
}
