"use server";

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
    nidNumber: string;
    nomineeImage: string;
    frontNidImage: string;
    backNidImage: string;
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
    createdAt: string;
    updatedAt: string;
    nationalId: string;
    nominee: NomineeData | null;
    branch: BranchData | null;
}

interface ApplicationPreviewResponse {
    success: boolean;
    statusCode: number;
    message: string;
    data?: ApplicationPreviewData;
}

export interface ApplicationActionResult {
    success: boolean;
    message: string;
    data?: ApplicationPreviewData;
}

export async function getMyApplicationDataAction(): Promise<ApplicationActionResult> {
    try {
        const cookieStore = await cookies();
        const accessToken = cookieStore.get("accessToken")?.value;

        if (!accessToken) {
            return {
                success: false,
                message: "Your session has expired. Please log in again.",
            };
        }

        const response = await fetch(
            `${BACKEND_URL}/application/getMyApplicationData`,
            {
                method: "GET",
                headers: {
                    Cookie: `accessToken=${accessToken}`,
                },
                cache: "no-store",
            }
        );

        const result: ApplicationPreviewResponse | null = await response
            .json()
            .catch(() => null);

        if (!response.ok || !result?.success || !result.data) {
            return {
                success: false,
                message:
                    result?.message || "Failed to retrieve your application details.",
            };
        }

        return {
            success: true,
            message: result.message,
            data: result.data,
        };
    } catch (error) {
        console.error("getMyApplicationDataAction error:", error);

        return {
            success: false,
            message: "Something went wrong while retrieving your application.",
        };
    }
}


export async function confirmMyApplicationAction(payload: {
    termsAccepted: boolean;
}): Promise<{ success: boolean; message: string }> {
    try {
        const cookieStore = await cookies();
        const accessToken = cookieStore.get("accessToken")?.value;

        if (!accessToken) {
            return {
                success: false,
                message: "Your session has expired. Please log in again.",
            };
        }

        const response = await fetch(
            `${BACKEND_URL}/application/confirmMyApplication`,
            {
                method: "POST",
                headers: {
                    Cookie: `accessToken=${accessToken}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
                cache: "no-store",
            }
        );

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
            return {
                success: false,
                message: result?.message || "Failed to confirm your application.",
            };
        }

        return {
            success: true,
            message: result.message || "Application confirmed successfully.",
        };
    } catch (error) {
        console.error("confirmMyApplicationAction error:", error);

        return {
            success: false,
            message: "Something went wrong while confirming your application.",
        };
    }
}
