"use server";

import { cookies } from "next/headers";
import type { Application } from "@/types/Application.type";
import type { TResponseData } from "@/types/Response.type";

const BACKEND_URL = (
    process.env.BACKEND_URL ?? "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

export interface ApplicationActionResult {
    success: boolean;
    message: string;
    statusCode?: number;
    data?: Partial<Application> | null;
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

        const result: TResponseData<Partial<Application>> | null =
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
