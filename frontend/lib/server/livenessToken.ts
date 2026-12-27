import "server-only";
import config, { NodeEnvTypes } from "@/config";
import type { ChallengeType } from "@/lib/liveness";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

/**
 * Stateless, HMAC-signed liveness session token.
 *
 * The SERVER picks the challenges, so a pre-recorded video can't anticipate
 * them. The token carries the challenges + expiry and is verified on submit.
 *
 * NOTE: stateless means a token can be replayed until it expires. For
 * production, store `sid` in Redis/DB and mark it used on first submit.
 */

export interface LivenessTokenPayload {
    sid: string;
    challenges: ChallengeType[];
    iat: number;
    exp: number;
}

const TTL_MS = 5 * 60 * 1000;

function secret(): string {
    const s = config.liveness_secret;
    if (s)
        return s;

    if (config.next_public_node_env === NodeEnvTypes.PRODUCTION) {
        throw new Error("LIVENESS_SECRET is not set");
    }
    return "dev-only-liveness-secret-change-me";
}

function sign(data: string): string {
    return createHmac("sha256", secret()).update(data).digest("base64url");
}

export function issueToken(challenges: ChallengeType[]): {
    token: string;
    payload: LivenessTokenPayload;
} {
    const now = Date.now();
    const payload: LivenessTokenPayload = {
        sid: randomUUID(),
        challenges,
        iat: now,
        exp: now + TTL_MS,
    };
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    return { token: `${body}.${sign(body)}`, payload };
}

export function verifyToken(token: string): LivenessTokenPayload | null {
    const [body, sig, extra] = token.split(".");

    if (!body || !sig || extra !== undefined)
        return null;

    const expected = Buffer.from(sign(body));
    const actual = Buffer.from(sig);
    if (
        expected.length !== actual.length ||
        !timingSafeEqual(expected, actual)
    ) {
        return null;
    }

    try {
        const payload = JSON.parse(
            Buffer.from(body, "base64url").toString("utf8"),
        ) as LivenessTokenPayload;
        if (typeof payload.exp !== "number" || payload.exp < Date.now()) {
            return null;
        }
        return payload;
    } catch (error) {
        console.error(error)
        return null;
    }
}
