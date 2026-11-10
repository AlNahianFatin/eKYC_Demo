"use server";

import config from "@/config";
import { ClearCookies } from "@/service/clearCookies";
import { isAccessTokenExist } from "@/service/refreshToken";
import { verifyToken } from "@/utils/jwt";
import { redirect } from "next/navigation";

type NidAddressesResponse = {
    success: boolean;
    statusCode?: number;
    message: string;
    data: {
        nidPermanentAddress: string,
        nidPresentAddress: string,
        nidCountry: string,
    } | null;
};

export type MailingAddress = "PERMANENT" | "PRESENT" | "";

export interface ContactAddressPayload {
    permanentAddress: string;
    permanentCountry: string;
    permanentDivision: string;
    permanentDistrict: string;
    permanentSubDistrict: string;
    permanentPostOffice: string;
    permanentPostalCode: number;

    presentAddress: string;
    presentCountry: string;
    presentDivision: string;
    presentDistrict: string;
    presentSubDistrict: string;
    presentPostOffice: string;
    presentPostalCode: number;

    preferredMailingAddress: MailingAddress;
}

type ContactInformationResponse = {
    success: boolean;
    statusCode?: number;
    message: string;
    data: {
        accessToken: string;
        refreshToken: string;
    } | null;
};

const BACKEND_URL = (
    config.backend_url ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export const getNidAddressesAction = async (): Promise<NidAddressesResponse> => {
    const accessToken = await isAccessTokenExist();

    if (!accessToken || typeof accessToken !== "string") {
        await ClearCookies();

        redirect(
            "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
        );
    }

    const tokenResult = verifyToken(accessToken);

    if (!tokenResult.success) {
        console.error("Contact information addition authentication failed:", tokenResult.error);

        await ClearCookies();

        redirect(
            "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
        );
    }

    // const res = await fetch(`${BACKEND_URL}/application/get`, {
    //     method: "POST",
    //     headers: {
    //         Cookie: `accessToken=${accessToken}`,
    //         "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify(payload),
    //     cache: "no-store",
    // });

    // const result = (await res
    //     .json()
    //     .catch(() => null)) as ProductSelectionResponse;

    const res = await fetch(`${BACKEND_URL.replace(/\/$/, "")}/application/getAddresses`, {
        headers: {
            Cookie: `accessToken=${accessToken}`,
        },
        next: {
            revalidate: 60 * 60 * 24,
            tags: ["user-nid-addresses"],
        },
    });

    if (res.status !== 200) {
        throw new Error(`Failed to fetch NID addresses. Status: ${res.status}`);
    }

    const result = (await res
        .json()
        .catch(() => null)) as NidAddressesResponse;

    if (!res.ok || !result.success || !result.data) {
        throw new Error(result?.message || "Failed to add selected product");
    }

    return result;
};

export const submitContactInformationAction = async (
    payload: ContactAddressPayload,
): Promise<ContactInformationResponse> => {
    const accessToken = await isAccessTokenExist();

    if (!accessToken || typeof accessToken !== "string") {
        await ClearCookies();

        redirect(
            "/create-account?notice=Your%20session%20has%20expired.%20Please%20start%20again.",
        );
    }

    const tokenResult = verifyToken(accessToken);

    if (!tokenResult.success) {
        console.error("Contact information addition authentication failed:", tokenResult.error);

        await ClearCookies();

        redirect(
            "/create-account?notice=Your%20session%20is%20invalid.%20Please%20start%20again.",
        );
    }

    const res = await fetch(`${BACKEND_URL}/application/addContactInformation`, {
        method: "POST",
        headers: {
            Cookie: `accessToken=${accessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
    });

    const result = (await res
        .json()
        .catch(() => null)) as ContactInformationResponse;

    if (!res.ok || !result.success || !result.data) {
        throw new Error(result?.message || "Failed to submit contact information");
    }

    return result;
};
