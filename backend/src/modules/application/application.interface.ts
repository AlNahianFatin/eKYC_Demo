import type {
  AccountType,
  OwnershipType,
  Product,
  TransactionPlan,
} from "../../../generated/prisma/enums";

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

interface Address {
  house: string;
  road: string;
  postOffice: string;
  district: string;
  country: string;
}

export interface BangladeshNidMockResponse {
  // success: boolean;
  // code: number;
  // message: string;
  // data: {
  verified: boolean;
  status: string;
  source: string;
  // applicationId: string;
  person: {
    nameEn: string | null;
    // nameBn: string | null;
    // nationalId: string | null;
    dateOfBirth: Date | null;
    // fatherName: string | null;
    // motherName: string | null;
    // presentAddress: string | null;
    // permanentAddress: string | null;
    photo: string;
    presentAddress: Address | null;
    permanentAddress: Address | null;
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
  // };
}

export interface SelectProduct {
  accountType: AccountType;
  transactionPlan: TransactionPlan;
  ownershipType: OwnershipType;
  branchId: number;
  currency: string;
  product: Product;
}
