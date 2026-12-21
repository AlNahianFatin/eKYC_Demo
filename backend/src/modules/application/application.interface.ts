import type {
  AccountServices,
  AccountType,
  BangladeshDivision,
  Gender,
  MailingAddress,
  MaritalStatus,
  Nationality,
  NomineeDocuments,
  NomineeRelations,
  OwnershipType,
  Product,
  Profession,
  ProfessionType,
  Religion,
  ResidentialStatus,
  TransactionPlan,
} from "../../../generated/prisma/enums";

export interface NidUploadRequest {
  applicationId?: string;
  frontImage?: Express.Multer.File;
  backImage?: Express.Multer.File;
  frontImageUnchanged: boolean;
  backImageUnchanged: boolean;
}

export interface OcrFields {
  nameBn?: string;
  nameEn?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  nidNumber?: string;
  address?: string;
}

interface Address {
  house: string | null;
  road: string | null;
  postOffice: string | null;
  district: string | null;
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
  nameEn: string | null;
  // nameBn: string | null;
  // nationalId: string | null;
  dateOfBirth: Date | null;
  // fatherName: string | null;
  // motherName: string | null;
  // presentAddress: string | null;
  // permanentAddress: string | null;
  photo: string | null;
  presentAddress: Address | null;
  permanentAddress: Address | null;
  country: string | "Bangladesh";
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

export interface ContactInformation {
  permanentAddress: string;
  permanentCountry: string;
  permanentDivision: BangladeshDivision;
  permanentDistrict: string;
  permanentSubDistrict: string;
  permanentPostOffice: string;
  permanentPostalCode: number;

  presentAddress: string;
  presentCountry: string;
  presentDivision: BangladeshDivision;
  presentDistrict: string;
  presentSubDistrict: string;
  presentPostOffice: string;
  presentPostalCode: number;

  preferredMailingAddress: MailingAddress;
}

export interface PersonalInformationPayload {
  nameBn: string;
  fatherName: string;
  motherName: string;
  maritalStatus: MaritalStatus;
  spouseName?: string;
  gender: Gender;
  religion: Religion;
  email: string;
  profession: Profession;
  professionType: ProfessionType;
  organizationName: string;
  sourceOfFund: string;
  monthlyIncome: string;
  nationality: Nationality;
  residentialStatus: ResidentialStatus;
  eTin: number;
}

export interface AccountInformationPayload {
  services: AccountServices[];
  debitCardName?: string;
  usaCitizen: boolean;
  beenInPublicFunctions: boolean;
  beenHighOfficial: boolean;
  relativeInPublicFunctions: boolean;
  relativeHighOfficial: boolean;
}

export interface NomineeInformationPayload {
  name: string;
  dateOfBirth: string;
  relation: NomineeRelations;
  documentType: NomineeDocuments;
  documentNumber: string;

  // nomineeImage: File | null | undefined;
  // frontDocumentImage: File | null | undefined;
  // backDocumentImage: File | null | undefined;

  area: string;
  country: string;
  division: string;
  district: string;
  postOffice: string;
  postalCode: string;

  nomineeImageUnchanged: boolean;
  frontDocumentImageUnchanged: boolean;
  backDocumentImageUnchanged: boolean;
}
export interface UploadSignaturePayload {
  signatureImageUnchanged: boolean;
}
