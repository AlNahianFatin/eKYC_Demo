"use server";

import type { TResponseData } from "@/types/Response.type";
import { cookies } from "next/headers";

const BACKEND_URL = (
    process.env.BACKEND_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export interface NomineeData {
    id: number;
    name: string;
    dateOfBirth: string;
    relation: string;
    documentType: string;
    documentNumber: string;
    nomineeImage: string;
    frontDocumentImage: string;
    backDocumentImage: string;
    area: string;
    country: string;
    division: string;
    district: string;
    postOffice: string;
    postalCode: string;
}

export interface BranchData {
    id: number;
    name: string;
    contactNumber: string;
    house: string;
    road: string;
    postOffice: string;
    district: string;
}

export interface ApplicationPreviewData {
    id: string;
    nameEn: string;
    nameBn: string;
    dateOfBirth: string;
    fatherName: string;
    motherName: string;
    photo: string;
    contactNumber: string;
    nidPresentAddress: string;
    nidPermanentAddress: string;
    nidCountry: string;
    frontNidImage: string;
    backNidImage: string;
    maritalStatus: string;
    spouseName: string;
    gender: string;
    religion: string;
    email: string;
    profession: string;
    professionType: string;
    organizationName: string;
    sourceOfFund: string;
    monthlyIncome: string;
    nationality: string;
    residentialStatus: string;
    eTin: number;
    accountType: string;
    transactionPlan: string;
    ownershipType: string;
    branchId: number;
    currency: string;
    product: string;
    presentAddress: string;
    presentCountry: string;
    presentDivision: string;
    presentDistrict: string;
    presentSubDistrict: string;
    presentPostOffice: string;
    presentPostalCode: number;
    permanentAddress: string;
    permanentCountry: string;
    permanentDivision: string;
    permanentDistrict: string;
    permanentSubDistrict: string;
    permanentPostOffice: string;
    permanentPostalCode: number;
    mailingAddress: string;
    services: string[];
    debitCardName: string;
    usaCitizen: boolean;
    beenInPublicFunctions: boolean;
    beenHighOfficial: boolean;
    relativeInPublicFunctions: boolean;
    relativeHighOfficial: boolean;
    signatureImage: string;
    stepsCompleted: number;
    parentId: string;
    createdAt: string;
    updatedAt: string;
    nationalId: string;
    nominee: NomineeData | null;
    branch: BranchData | null;
}

export interface ApplicationActionResult {
    success: boolean;
    message: string;
    statusCode?: number;
    data?: Partial<ApplicationPreviewData> | null;
}

export async function getMyDataAction(): Promise<ApplicationActionResult> {
    try {
        const cookieStore = await cookies();
        const accessToken = cookieStore.get("accessToken")?.value;

        if (!accessToken) {
            return {
                success: false,
                statusCode: 401,
                message: "Your session has expired. Please log in again.",
                data: null,
            };
        }

        const response = await fetch(
            `${BACKEND_URL}/application/getMyData`,
            {
                method: "GET",
                headers: {
                    Cookie: `accessToken=${accessToken}`,
                },
                cache: "no-store",
            },
        );

        const result: TResponseData<Partial<ApplicationPreviewData>> | null =
            await response.json().catch(() => null);

        return {
            success: response.ok && Boolean(result?.success),
            statusCode: response.status,
            message:
                result?.message ||
                (response.ok
                    ? "Failed to retrieve your application details."
                    : "Unable to retrieve your application."),
            // Do not discard data on HTTP 409 or other errors.
            data: result?.data ?? null,
        };
    } catch (error) {
        console.error("getMyDataAction error:", error);

        return {
            success: false,
            statusCode: 500,
            message: "Something went wrong while retrieving your application.",
            data: null,
        };
    }
}
