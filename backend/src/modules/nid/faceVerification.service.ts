import { createHmac, timingSafeEqual } from "node:crypto";
import { spawn } from "node:child_process";
import path from "node:path";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import httpStatus from "http-status";

const MAX_REFERENCE_BYTES = 5 * 1024 * 1024;
const MAX_SELFIE_BYTES = 3 * 1024 * 1024;
const MIN_STEP_MS = 300;
const ALLOWED_CHALLENGES = new Set(["blink", "turn_left", "turn_right"]);

interface LivenessTokenPayload {
  sid: string;
  challenges: string[];
  iat: number;
  exp: number;
}

interface LivenessEvidence {
  challenges: { type: string; passedAtMs: number }[];
  durationMs: number;
}

interface FaceSdkResult {
  ok: boolean;
  similarity?: number;
  reason?: string;
}

function rejectProof(message: string): never {
  throw new AppError(httpStatus.UNAUTHORIZED, message);
}

function verifyLivenessProof(token: string, rawEvidence: string): void {
  const secret = process.env.LIVENESS_SECRET;
  if (!secret) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Liveness verification is not configured on the backend.",
    );
  }

  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) {
    rejectProof("Invalid liveness session. Please try again.");
  }

  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);
  if (
    expectedBuffer.length !== actualBuffer.length ||
    !timingSafeEqual(expectedBuffer, actualBuffer)
  ) {
    rejectProof("Invalid liveness session. Please try again.");
  }

  let payload: LivenessTokenPayload;
  let evidence: LivenessEvidence;
  try {
    payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as LivenessTokenPayload;
    evidence = JSON.parse(rawEvidence) as LivenessEvidence;
  } catch {
    rejectProof("Invalid liveness evidence. Please try again.");
  }

  const now = Date.now();
  if (
    !payload ||
    typeof payload.sid !== "string" ||
    !payload.sid ||
    !Number.isFinite(payload.iat) ||
    !Number.isFinite(payload.exp) ||
    payload.exp <= now ||
    payload.iat > now + 30_000 ||
    payload.exp <= payload.iat ||
    payload.exp - payload.iat > 5 * 60 * 1000
  ) {
    rejectProof("Your liveness session has expired. Please try again.");
  }

  const expectedChallenges = payload.challenges;
  const reportedChallenges = evidence?.challenges;
  if (
    !Array.isArray(expectedChallenges) ||
    expectedChallenges.length !== 3 ||
    expectedChallenges.some((challenge) => !ALLOWED_CHALLENGES.has(challenge)) ||
    !Array.isArray(reportedChallenges) ||
    reportedChallenges.length !== expectedChallenges.length ||
    reportedChallenges.some(
      (challenge, index) =>
        challenge?.type !== expectedChallenges[index] ||
        typeof challenge.passedAtMs !== "number" ||
        !Number.isFinite(challenge.passedAtMs),
    )
  ) {
    rejectProof("Liveness challenge evidence does not match the issued session.");
  }

  if (
    typeof evidence.durationMs !== "number" ||
    !Number.isFinite(evidence.durationMs) ||
    evidence.durationMs <= 0 ||
    evidence.durationMs > 120_000
  ) {
    rejectProof("Invalid liveness session duration.");
  }

  let previous = 0;
  for (const challenge of reportedChallenges) {
    if (
      challenge.passedAtMs - previous < MIN_STEP_MS ||
      challenge.passedAtMs > evidence.durationMs + 2_000
    ) {
      rejectProof("Liveness challenge timing is invalid.");
    }
    previous = challenge.passedAtMs;
  }
}

async function downloadGovernmentPhoto(photoUrl: string): Promise<Buffer> {
  let url: URL;
  try {
    url = new URL(photoUrl);
  } catch {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "The government NID photograph URL is invalid.",
    );
  }

  const localDevelopmentHost =
    process.env.NODE_ENV !== "production" &&
    ["localhost", "127.0.0.1", "::1"].includes(url.hostname);

  if (
    url.username ||
    url.password ||
    (url.protocol !== "https:" && !(url.protocol === "http:" && localDevelopmentHost))
  ) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "The government NID photograph must be served over HTTPS.",
    );
  }

  const allowedHosts = (process.env.GOVERNMENT_PHOTO_ALLOWED_HOSTS ?? "")
    .split(",")
    .map((host: string) => host.trim().toLowerCase())
    .filter(Boolean);

  if (allowedHosts.length && !allowedHosts.includes(url.hostname.toLowerCase())) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "The government NID photograph host is not trusted.",
    );
  }

  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "Could not retrieve the government NID photograph.",
    );
  }

  if (!response.ok) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "Could not retrieve the government NID photograph.",
    );
  }

  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim();
  if (!contentType?.startsWith("image/")) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "The government service did not return a valid photograph.",
    );
  }

  const declaredLength = Number(response.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_REFERENCE_BYTES) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "The government NID photograph is too large to process.",
    );
  }

  if (!response.body) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "The government NID photograph response was empty.",
    );
  }

  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = Buffer.from(value);
      totalBytes += chunk.length;
      if (totalBytes > MAX_REFERENCE_BYTES) {
        await reader.cancel();
        throw new AppError(
          httpStatus.BAD_GATEWAY,
          "The government NID photograph is too large to process.",
        );
      }
      chunks.push(chunk);
    }
  } finally {
    reader.releaseLock();
  }

  if (!totalBytes) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      "The government NID photograph is empty.",
    );
  }

  return Buffer.concat(chunks, totalBytes);
}

function runFaceSdk(selfie: Buffer, reference: Buffer): Promise<FaceSdkResult> {
  const python = process.env.FACE_RECOGNITION_PYTHON ??
    (process.platform === "win32" ? "python" : "python3");
  const scriptPath = path.resolve(process.cwd(), "scripts", "face-match.py");
  const sdkPath = path.resolve(
    process.env.FACE_RECOGNITION_SDK_PATH ??
    path.join(process.cwd(), "Open-Source-Face-Recognition-SDK"),
  );

  return new Promise((resolve, reject) => {
    const child = spawn(python, [scriptPath], {
      cwd: sdkPath,
      env: {
        ...process.env,
        PYTHONPATH: [
          sdkPath,
          process.env.PYTHONPATH ?? "",
        ].filter(Boolean).join(path.delimiter),
      },
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";
    let settled = false;

    const finish = (error?: Error, result?: FaceSdkResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(result as FaceSdkResult);
    };

    const timeout = setTimeout(() => {
      child.kill();
      finish(new AppError(
        httpStatus.GATEWAY_TIMEOUT,
        "Face recognition took too long. Please try again.",
      ));
    }, 90_000);

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      stdout += chunk;
      if (stdout.length > 128 * 1024) {
        child.kill();
        finish(new Error("Face SDK returned too much output."));
      }
    });
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
      if (stderr.length > 128 * 1024) stderr = stderr.slice(-128 * 1024);
    });

    child.on("error", () => {
      finish(new AppError(
        httpStatus.SERVICE_UNAVAILABLE,
        "The local face recognition runtime is not installed or could not be started.",
      ));
    });

    child.on("close", (code: number | null) => {
      if (settled) return;
      const lines = stdout.trim().split(/\r?\n/).filter(Boolean);
      let result: FaceSdkResult | null = null;
      try {
        result = JSON.parse(lines[lines.length - 1] ?? "") as FaceSdkResult;
      } catch {
        console.error("Face SDK produced no valid JSON result:", stderr);
      }

      if (!result) {
        finish(new AppError(
          httpStatus.BAD_GATEWAY,
          "The face recognition service returned an invalid result.",
        ));
        return;
      }

      if (code !== 0) {
        console.error("Face recognition worker failed:", stderr);
        finish(new AppError(
          httpStatus.SERVICE_UNAVAILABLE,
          "The face recognition runtime failed. Check the Python SDK installation.",
        ));
        return;
      }

      finish(undefined, result);
    });

    child.stdin.on("error", (error) => {
      // Let the child close handler report the actual process failure.
      console.error("Face SDK stdin error:", error.message);
    });

    child.stdin.end(JSON.stringify({
      selfie: selfie.toString("base64"),
      reference: reference.toString("base64"),
    }));
  });
}

async function verifyFace(
  applicationId: string,
  selfie: Express.Multer.File,
  sessionToken: string,
  evidenceRaw: string,
) {
  verifyLivenessProof(sessionToken, evidenceRaw);

  if (!selfie?.buffer?.length || selfie.size > MAX_SELFIE_BYTES) {
    throw new AppError(httpStatus.BAD_REQUEST, "A valid selfie is required.");
  }

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: {
      photo: true,
      nationalId: true,
    },
  });

  if (!application?.nationalId || !application.photo) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Complete NID verification before submitting your selfie.",
    );
  }

  const governmentPhoto = await downloadGovernmentPhoto(application.photo);
  const comparison = await runFaceSdk(selfie.buffer, governmentPhoto);

  if (!comparison.ok || typeof comparison.similarity !== "number") {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      comparison.reason || "The face images could not be compared.",
    );
  }

  const threshold = Number(process.env.FACE_MATCH_THRESHOLD ?? 75);
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 100) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "FACE_MATCH_THRESHOLD must be a number between 0 and 100.",
    );
  }

  const matched = comparison.similarity >= threshold;
  if (!matched) {
    throw new AppError(
      httpStatus.NOT_ACCEPTABLE,
      "Your selfie does not sufficiently match the photograph on your NID.",
    );
  }

  // Selfie and downloaded reference image remain in memory/temp storage only;
  // neither image is persisted by this verification step.
  return {
    verified: true,
    matched: true,
    similarity: Math.round(comparison.similarity * 100) / 100,
    threshold,
    method: "open-source-face-recognition-sdk",
    reference: "government-nid-photo",
  };
}

export const faceVerificationService = { verifyFace };
