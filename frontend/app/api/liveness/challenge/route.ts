import { NextResponse } from "next/server";
import { generateChallenges } from "@/lib/liveness";
import { issueToken } from "@/lib/server/livenessToken";

/** Issues a fresh, server-chosen set of liveness challenges. */
export async function GET(request: Request) {
    // Reading the request keeps this handler dynamic (never prerendered).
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
