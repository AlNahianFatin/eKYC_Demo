import { NextResponse } from "next/server";
import { generateChallenges } from "@/lib/liveness";
import { issueToken } from "@/lib/server/livenessToken";

export async function GET(request: Request) {
    void request.headers;

    const { token, payload } = issueToken(generateChallenges());

    return NextResponse.json(
        {
            sessionToken: token,
            challenges: payload.challenges,
            expiresAt: payload.exp,
        },
        { headers: { "Cache-Control": "no-store" } },
    );
}
