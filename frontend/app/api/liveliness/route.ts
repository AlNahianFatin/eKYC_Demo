import httpStatus from "http-status";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isChallengeList } from "@/lib/liveliness";
import { verifyToken } from "@/lib/server/livenessToken";
import config from "@/config";

const MAX_SELFIE_BYTES = 3 * 1024 * 1024;
const MAX_FRAME_BYTES = 1 * 1024 * 1024;
const MIN_STEP_MS = 300;
const BACKEND_URL = (
  config.backend_url ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "");

function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

async function isJpeg(file: File, maxBytes: number): Promise<boolean> {
  if (file.size === 0 || file.size > maxBytes) return false;
  const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
}

/*
 * The browser performs randomized MediaPipe landmark challenges. The signed
 * challenge token is revalidated by the backend before face matching.
 * Production still requires server-side PAD, single-use session storage,
 * rate limiting, and an auditable evidence-retention policy.
 */

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch (error) {
    console.error(error);
    return fail("Invalid form data", httpStatus.BAD_REQUEST);
  }

  const token = form.get("sessionToken");
  const evidenceRaw = form.get("evidence");
  const selfie = form.get("selfie");

  if (
    typeof token !== "string" ||
    typeof evidenceRaw !== "string" ||
    !(selfie instanceof File)
  ) {
    return fail("Missing fields", httpStatus.BAD_REQUEST);
  }

  const session = verifyToken(token);
  if (!session)
    return fail("Session expired. Please try again", httpStatus.UNAUTHORIZED);

  let evidence: {
    challenges: { type: string; passedAtMs: number }[];
    durationMs: number;
  };
  try {
    const parsed: unknown = JSON.parse(evidenceRaw);
    if (!parsed || typeof parsed !== "object") {
      return fail("Invalid evidence", httpStatus.UNAUTHORIZED);
    }
    evidence = parsed as {
      challenges: { type: string; passedAtMs: number }[];
      durationMs: number;
    };
  } catch (error) {
    console.error(error);
    return fail("Invalid evidence", httpStatus.UNAUTHORIZED);
  }

  if (!Array.isArray(evidence.challenges)) {
    return fail("Invalid evidence", httpStatus.BAD_REQUEST);
  }

  const reported = evidence.challenges.map((c) => c?.type);
  if (
    !isChallengeList(reported) ||
    reported.length !== session.challenges.length ||
    reported.some((t, i) => t !== session.challenges[i])
  ) {
    return fail("Challenge mismatch", httpStatus.BAD_REQUEST);
  }

  let prev = 0;
  for (const c of evidence.challenges) {
    if (typeof c.passedAtMs !== "number" || c.passedAtMs - prev < MIN_STEP_MS) {
      return fail("Implausible timing", httpStatus.BAD_REQUEST);
    }
    prev = c.passedAtMs;
  }

  if (!(await isJpeg(selfie, MAX_SELFIE_BYTES))) {
    return fail("Invalid selfie image", httpStatus.BAD_REQUEST);
  }
  for (let i = 0; i < session.challenges.length; i++) {
    const frame = form.get(`frame_${i}`);
    if (!(frame instanceof File) || !(await isJpeg(frame, MAX_FRAME_BYTES))) {
      return fail("Invalid evidence frame", httpStatus.BAD_REQUEST);
    }
  }

  // The backend repeats the signed-session/evidence checks before accepting
  // the selfie, then compares it with the government-returned NID portrait.
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    return fail(
      "Your session has expired. Please start again.",
      httpStatus.UNAUTHORIZED,
    );
  }

  const backendForm = new FormData();
  backendForm.append("selfie", selfie, "selfie.jpg");
  backendForm.append("sessionToken", token);
  backendForm.append("evidence", evidenceRaw);

  let backendResponse: Response;
  try {
    backendResponse = await fetch(`${BACKEND_URL}/application/verifyFace`, {
      method: "POST",
      headers: {
        Cookie: `accessToken=${accessToken}`,
      },
      body: backendForm,
      cache: "no-store",
      signal: AbortSignal.timeout(90000),
    });
  } catch (error) {
    console.error("Face verification backend request failed:", error);
    return fail(
      "Face verification service is currently unavailable. Please try again.",
      httpStatus.BAD_GATEWAY,
    );
  }

  const backendResult = (await backendResponse.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: unknown;
  } | null;

  if (!backendResponse.ok || !backendResult?.success) {
    return fail(
      backendResult?.message || "Face verification could not be completed.",
      backendResponse.status || httpStatus.BAD_GATEWAY,
    );
  }

  return NextResponse.json({
    ok: true,
    sessionId: session.sid,
    status: "face_match_passed",
    faceMatch: backendResult.data,
  });
}
