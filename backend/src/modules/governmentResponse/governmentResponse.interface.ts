import type { BloodGroup, Gender } from "../../../generated/prisma/enums";

export interface AddNidRecordPayload {
  nationalId: string;
  nameEn: string;
  nameBn: string;
  fatherName: string;
  motherName: string;
  dateOfBirth: Date;

  presentHouse: string;
  presentRoad: string;
  presentPostOffice: string;
  presentDistrict: string;

  permanentHouse: string;
  permanentRoad: string;
  permanentPostOffice: string;
  permanentDistrict: string;

  country?: string;
  bloodGroup: BloodGroup;
  gender: Gender;
  birthplace: string;
}

export interface UpdateNidRecordPayload {
  nationalId?: string;
  nameEn?: string;
  nameBn?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: Date;

  presentHouse?: string;
  presentRoad?: string;
  presentPostOffice?: string;
  presentDistrict?: string;

  permanentHouse?: string;
  permanentRoad?: string;
  permanentPostOffice?: string;
  permanentDistrict?: string;

  country?: string;
  bloodGroup?: BloodGroup;
  gender?: Gender;
  birthplace?: string;
}

export interface Address {
  house: string | null;
  road: string | null;
  postOffice: string | null;
  district: string | null;
}

export interface BangladeshNidMockResponse {
  verified: boolean;
  status: string;
  source: string;
  nameEn: string | null;
  dateOfBirth: Date | null;
  photo: string | null;
  presentAddress: Address | null;
  permanentAddress: Address | null;
  country: string | "Bangladesh";
}
