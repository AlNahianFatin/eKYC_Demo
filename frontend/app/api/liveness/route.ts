import { NextResponse } from "next/server";
import { isChallengeList } from "@/lib/liveness";
import { verifyToken } from "@/lib/server/livenessToken";
import status  from "http-status";

const MAX_SELFIE_BYTES = 3 * 1024 * 1024;
const MAX_FRAME_BYTES = 1 * 1024 * 1024;
const MIN_STEP_MS = 300; 

function fail(message: string, status = 400) {
    return NextResponse.json({ ok: false, message }, { status });
}

async function isJpeg(file: File, maxBytes: number): Promise<boolean> {
    if (file.size === 0 || file.size > maxBytes) return false;
    const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
    return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
}

/*
 * TODO(backend) before go-live — the browser can be tampered with, so the
 * real decision MUST be made here:
 *   1. Passive anti-spoofing (PAD) on `selfie` + `frame_*`
 *      (screen/print/mask/deepfake detection).
 *   2. Face match: `selfie` vs the portrait on the NID front image.
 *   3. Single-use session ids (store `sid`, reject replays).
 *   4. Persist the evidence + verdict for audit.
 */

export async function POST(request: Request) {
    let form: FormData;
    try {
        form = await request.formData();
    } catch(error: any) {
        console.error(error);
        return fail("Invalid form data", status.BAD_REQUEST);
    }

    const token = form.get("sessionToken");
    const evidenceRaw = form.get("evidence");
    const selfie = form.get("selfie");

    if (
        typeof token !== "string" ||
        typeof evidenceRaw !== "string" ||
        !(selfie instanceof File)
    ) {
        return fail("Missing fields", status.BAD_REQUEST);
    }

    const session = verifyToken(token);
    if (!session) 
        return fail("Session expired. Please try again", status.UNAUTHORIZED);

    let evidence: {
        challenges: { type: string; passedAtMs: number }[];
        durationMs: number;
    };
    try {
        evidence = JSON.parse(evidenceRaw);
    } catch(error: any) {
        console.error(error);
        return fail("Invalid evidence", status.UNAUTHORIZED);
    }

    const reported = evidence.challenges?.map((c) => c.type);
    if (
        !isChallengeList(reported) ||
        reported.length !== session.challenges.length ||
        reported.some((t, i) => t !== session.challenges[i])
    ) {
        return fail("Challenge mismatch", status.BAD_REQUEST);
    }

    let prev = 0;
    for (const c of evidence.challenges) {
        if (
            typeof c.passedAtMs !== "number" ||
            c.passedAtMs - prev < MIN_STEP_MS
        ) {
            return fail("Implausible timing", status.BAD_REQUEST);
        }
        prev = c.passedAtMs;
    }

    if (!(await isJpeg(selfie, MAX_SELFIE_BYTES))) {
        return fail("Invalid selfie image", status.BAD_REQUEST);
    }
    for (let i = 0; i < session.challenges.length; i++) {
        const frame = form.get(`frame_${i}`);
        if (!(frame instanceof File) || !(await isJpeg(frame, MAX_FRAME_BYTES))) {
            return fail("Invalid evidence frame", status.BAD_REQUEST);
        }
    }

    // TODO(backend): call PAD + face-match services here (see above).

    return NextResponse.json({
        ok: true,
        sessionId: session.sid,
        status: "evidence_accepted",
    });
}
