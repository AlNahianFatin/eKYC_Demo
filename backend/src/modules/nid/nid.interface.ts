// import type { Request } from "express";

// export type NidUploadRequest = Request & {
//   // files?: {
//   //   frontImage?: Express.Multer.File[];
//   //   backImage?: Express.Multer.File[];
//   //   [fieldname: string]: Express.Multer.File[] | undefined;
//   // };

//   applicationId?: string;
//   frontImage: Express.Multer.File;
//   backImage: Express.Multer.File;
// };

// export interface OcrFields {
//   nameBn?: string;
//   nameEn?: string;
//   fatherName?: string;
//   motherName?: string;
//   dateOfBirth?: string;
//   nidNumber: string;
//   address?: string;
// }

// interface address {
//   house: string;
//   road: string;
//   postOffice: string;
//   district: string;
//   country: string;
// }

// export interface BangladeshNidMockResponse {
//   success: boolean;
//   code: string;
//   message: string;
//   data: {
//     requestId: string;
//     status: "VERIFIED_DEMO";
//     source: "LOCAL_MOCK_DATABASE";
//     person: {
//       nameEn: string | null;
//       nameBn: string | null;
//       nationalId: string | null;
//       dateOfBirth: Date | null;
//       fatherName: string | null;
//       motherName: string | null;
//       presentAddress: address | null;
//       permanentAddress: address | null;
//       photo: Express.Multer.File[] | null;
//     };
//   };
// }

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
      dateOfBirth: Date | null;
      fatherName: string | null;
      motherName: string | null;
      presentAddress: address | null;
      permanentAddress: address | null;
      // photo: Express.Multer.File[] | null;
      photo: {
        userFrontImage: {
          frontImagePublicId: string | null;
          frontImage: string | null;
        };
        userBackImage: {
          backImagePublicId: string | null;
          backImage: string | null;
        };
      };
    };
  };
}
