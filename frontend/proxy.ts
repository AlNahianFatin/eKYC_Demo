import { type NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
    const requestHeaders = new Headers(request.headers);

    requestHeaders.set("x-pathname", request.nextUrl.pathname);

    return NextResponse.next({
        request: {
            headers: requestHeaders,
        },
    });
}

export const config = {
    matcher: [
        "/create-account",
        "/verify-account",
        "/upload-nid",
        "/liveliness",
        "/product-selection",
        "/contact-information",
        "/personal-information",
        "/account-information",
        "/nominee-information",
        "/upload-signature",
        "/preview",
    ],
};
