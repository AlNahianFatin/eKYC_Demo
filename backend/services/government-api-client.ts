import httpStatus from "http-status";
import { AppError } from "../src/utils/AppError";
import config from "../src/config";

interface GovernmentAddress {
    house: string | null;
    road: string | null;
    postOffice: string | null;
    district: string | null;
}

export interface GovernmentVerificationResponse {
    verified: boolean;
    status: string;
    source: string;
    nameEn: string | null;
    dateOfBirth: Date | null;
    photo: string | null;
    presentAddress: GovernmentAddress | null;
    permanentAddress: GovernmentAddress | null;
    country: string | "Bangladesh";
}

const GOVERNMENT_API_URL =
    config.government_api_url ??
    "http://127.0.0.1:5000/api/v1/government";

const GOVERNMENT_API_KEY =
    config.government_mock_api_key;

export async function verifyNidWithGovernment(
    nationalId: string,
): Promise<GovernmentVerificationResponse> {
    if (!GOVERNMENT_API_KEY) {
        throw new AppError(
            httpStatus.INTERNAL_SERVER_ERROR,
            "Government API authentication is not configured.",
        );
    }

    let response: Response;

    try {
        response = await fetch(`${GOVERNMENT_API_URL}/${nationalId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "x-government-api-key": GOVERNMENT_API_KEY,
            },
            // body: JSON.stringify({ nationalId }),
            cache: "no-store",
            signal: AbortSignal.timeout(15000),
        });
    } catch {
        throw new AppError(
            httpStatus.BAD_GATEWAY,
            "Government verification service is currently unavailable.",
        );
    }

    const result: unknown = await response.json().catch(() => null);

    if (!response.ok) {
        if (response.status === httpStatus.NOT_FOUND) {
            throw new AppError(
                httpStatus.NOT_ACCEPTABLE,
                "NID record not found! You cannot open an account with us.",
            );
        }

        throw new AppError(
            httpStatus.BAD_GATEWAY,
            "Government verification request failed.",
        );
    }

    if (
        !result ||
        typeof result !== "object" ||
        !("verified" in result) ||
        result.verified !== true
    ) {
        throw new AppError(
            httpStatus.NOT_ACCEPTABLE,
            "Your NID could not be verified.",
        );
    }

    return result as GovernmentVerificationResponse;
}