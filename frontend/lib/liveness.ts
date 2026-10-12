/**
 * Liveness detection core (framework-free, unit-testable).
 *
 * The AI part (MediaPipe Face Landmarker) turns each video frame into
 * landmarks + blendshape scores. This module turns those into FrameSignals and
 * drives an active challenge-response check:
 *
 *   align -> (challenge -> neutral) x N -> done
 *
 * All thresholds live in LIVENESS_CONFIG so they can be tuned against real
 * devices without touching the logic.
 */

export type ChallengeType =
    | "blink"
    | "turn_left"
    | "turn_right"
    | "smile"
    | "open_mouth";

export const ALL_CHALLENGES: readonly ChallengeType[] = [
    "blink",
    "turn_left",
    "turn_right",
    "smile",
    "open_mouth",
];

export const CHALLENGE_PROMPTS: Record<ChallengeType, string> = {
    blink: "Blink your eyes",
    turn_left: "Turn your head to the left",
    turn_right: "Turn your head to the right",
    smile: "Smile",
    open_mouth: "Open your mouth",
};

export const LIVENESS_CONFIG = {
    challengeCount: 3,
    maxAttempts: 3,
    challengeTimeoutMs: 8000,
    /** Hold a neutral, well-framed face this long before the first challenge. */
    alignHoldMs: 800,
    /** Return to neutral for this long between challenges. */
    neutralHoldMs: 300,
    /** Face missing this long => restart the whole session (stops subject swaps). */
    faceLostResetMs: 2000,
    /** More than one face for this long => fail. */
    multiFaceFailMs: 1000,
    /** Face size relative to the shorter side of the frame. */
    faceSize: { min: 0.35, max: 0.85 },
    /** Allowed offset of the face centre from the frame centre (0..1). */
    centerTolerance: { x: 0.14, y: 0.16 },
    /** Mean luma (0..255) below which the frame is considered too dark. */
    minBrightness: 50,
    blink: { closed: 0.55, open: 0.25 },
    smile: { on: 0.55, off: 0.3, holdMs: 300 },
    jawOpen: { on: 0.5, off: 0.2, holdMs: 300 },
    /** yaw = noseRatio - 0.5. |yaw| above `on` counts as a turn. */
    turn: { on: 0.16, neutral: 0.07, holdMs: 250 },
} as const;

/* ------------------------------------------------------------------ */
/* Challenge generation                                                */
/* ------------------------------------------------------------------ */

function randomInt(max: number): number {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] % max;
}

/** Random challenge list: no immediate repeats, never turn-only. */
export function generateChallenges(
    count: number = LIVENESS_CONFIG.challengeCount,
): ChallengeType[] {
    for (let attempt = 0; attempt < 50; attempt++) {
        const out: ChallengeType[] = [];
        while (out.length < count) {
            const next = ALL_CHALLENGES[randomInt(ALL_CHALLENGES.length)];
            if (out[out.length - 1] !== next && !out.includes(next)) {
                out.push(next);
            }
        }
        const hasNonTurn = out.some((c) => !c.startsWith("turn_"));
        if (hasNonTurn) return out;
    }
    return ["blink", "turn_left", "smile"].slice(0, count) as ChallengeType[];
}

export function isChallengeList(value: unknown): value is ChallengeType[] {
    return (
        Array.isArray(value) &&
        value.length > 0 &&
        value.every((v) => ALL_CHALLENGES.includes(v as ChallengeType))
    );
}

/* ------------------------------------------------------------------ */
/* Per-frame signals                                                   */
/* ------------------------------------------------------------------ */

export interface Point {
    x: number;
    y: number;
}

export interface BlendshapeCategory {
    categoryName: string;
    score: number;
}

export interface FrameSignals {
    faceCount: number;
    /** Face centre, normalised 0..1 in the raw (un-mirrored) frame. */
    cx: number;
    cy: number;
    /** Face size relative to the shorter frame side. */
    size: number;
    /**
     * Horizontal head rotation proxy, noseRatio - 0.5.
     * Positive = nose moved toward the LEFT of the mirrored preview.
     */
    yaw: number;
    blink: number;
    smile: number;
    jawOpen: number;
    brightness: number;
}

export const EMPTY_SIGNALS: FrameSignals = {
    faceCount: 0,
    cx: 0.5,
    cy: 0.5,
    size: 0,
    yaw: 0,
    blink: 0,
    smile: 0,
    jawOpen: 0,
    brightness: 255,
};

// MediaPipe Face Mesh landmark indices.
const NOSE_TIP = 1;
const FACE_EDGE_A = 234;
const FACE_EDGE_B = 454;

function score(cats: BlendshapeCategory[] | undefined, name: string): number {
    return cats?.find((c) => c.categoryName === name)?.score ?? 0;
}

export function extractSignals(
    faces: Point[][],
    blendshapes: { categories: BlendshapeCategory[] }[] | undefined,
    frameWidth: number,
    frameHeight: number,
    brightness: number,
): FrameSignals {
    if (faces.length === 0) {
        return { ...EMPTY_SIGNALS, brightness };
    }

    const lm = faces[0];
    let minX = 1;
    let maxX = 0;
    let minY = 1;
    let maxY = 0;
    for (const p of lm) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
    }

    const shortSide = Math.min(frameWidth, frameHeight);
    const size =
        Math.max((maxX - minX) * frameWidth, (maxY - minY) * frameHeight) /
        shortSide;

    const a = lm[FACE_EDGE_A];
    const b = lm[FACE_EDGE_B];
    const lo = Math.min(a.x, b.x);
    const hi = Math.max(a.x, b.x);
    const yaw = hi - lo > 1e-6 ? (lm[NOSE_TIP].x - lo) / (hi - lo) - 0.5 : 0;

    const cats = blendshapes?.[0]?.categories;
    return {
        faceCount: faces.length,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
        size,
        yaw,
        blink:
            (score(cats, "eyeBlinkLeft") + score(cats, "eyeBlinkRight")) / 2,
        smile:
            (score(cats, "mouthSmileLeft") + score(cats, "mouthSmileRight")) /
            2,
        jawOpen: score(cats, "jawOpen"),
        brightness,
    };
}

/* ------------------------------------------------------------------ */
/* Session state machine                                               */
/* ------------------------------------------------------------------ */

export type Phase = "align" | "challenge" | "neutral" | "done" | "failed";

export type FailReason = "timeout" | "multiple_faces";

export type SessionEvent =
    | { type: "aligned" }
    | {
          type: "challenge_passed";
          challenge: ChallengeType;
          index: number;
          /** ms since the session started (first aligned frame). */
          atMs: number;
      }
    | { type: "restart" }
    | { type: "completed"; durationMs: number }
    | { type: "failed"; reason: FailReason };

export interface Snapshot {
    phase: Phase;
    /** Index of the active (or next) challenge. */
    index: number;
    challenge: ChallengeType | null;
    /** Main instruction shown to the user. */
    message: string;
    /** Something wrong with the frame (dark, no face, ...). */
    warning: string | null;
    /** 0..1 progress of the current hold. */
    progress: number;
    failReason: FailReason | null;
    events: SessionEvent[];
}

export class LivenessSession {
    private phase: Phase = "align";
    private index = 0;
    private phaseStart = 0;
    private sessionStart = 0;
    private holdSince: number | null = null;
    private lostSince: number | null = null;
    private multiSince: number | null = null;
    private blinkClosedSeen = false;
    private failReason: FailReason | null = null;

    constructor(
        readonly challenges: ChallengeType[],
        private readonly cfg = LIVENESS_CONFIG,
    ) {}

    update(s: FrameSignals, now: number): Snapshot {
        const events: SessionEvent[] = [];

        if (this.phase === "done" || this.phase === "failed") {
            return this.snap(events, null, 1);
        }

        // Wall-clock timeout for challenge / neutral phases.
        if (
            (this.phase === "challenge" || this.phase === "neutral") &&
            now - this.phaseStart > this.cfg.challengeTimeoutMs
        ) {
            return this.fail("timeout", events);
        }

        // Exactly one face, throughout.
        if (s.faceCount > 1) {
            this.multiSince ??= now;
            if (now - this.multiSince > this.cfg.multiFaceFailMs) {
                return this.fail("multiple_faces", events);
            }
            this.holdSince = null;
            return this.snap(events, "Only one face should be visible", 0);
        }
        this.multiSince = null;

        if (s.faceCount === 0) {
            this.lostSince ??= now;
            this.holdSince = null;
            if (now - this.lostSince > this.cfg.faceLostResetMs) {
                this.restart();
                events.push({ type: "restart" });
            }
            return this.snap(events, "We can't see your face", 0);
        }
        this.lostSince = null;

        switch (this.phase) {
            case "align":
                return this.updateAlign(s, now, events);
            case "neutral":
                return this.updateNeutral(s, now, events);
            default:
                return this.updateChallenge(s, now, events);
        }
    }

    /* ----- phases ------------------------------------------------- */

    private updateAlign(
        s: FrameSignals,
        now: number,
        events: SessionEvent[],
    ): Snapshot {
        const hint = this.framingHint(s) ?? this.neutralHint(s);
        if (hint) {
            this.holdSince = null;
            return this.snap(events, hint, 0);
        }

        this.holdSince ??= now;
        const progress = (now - this.holdSince) / this.cfg.alignHoldMs;
        if (progress >= 1) {
            this.sessionStart = now;
            events.push({ type: "aligned" });
            this.startChallenge(0, now);
            return this.snap(events, null, 0);
        }
        return this.snap(events, null, progress);
    }

    private updateNeutral(
        s: FrameSignals,
        now: number,
        events: SessionEvent[],
    ): Snapshot {
        if (this.neutralHint(s)) {
            this.holdSince = null;
            return this.snap(events, null, 0);
        }
        this.holdSince ??= now;
        const progress = (now - this.holdSince) / this.cfg.neutralHoldMs;
        if (progress >= 1) {
            this.startChallenge(this.index, now);
            return this.snap(events, null, 0);
        }
        return this.snap(events, null, progress);
    }

    private updateChallenge(
        s: FrameSignals,
        now: number,
        events: SessionEvent[],
    ): Snapshot {
        const challenge = this.challenges[this.index];
        const { done, progress } = this.evaluate(challenge, s, now);

        if (!done) return this.snap(events, null, progress);

        events.push({
            type: "challenge_passed",
            challenge,
            index: this.index,
            atMs: now - this.sessionStart,
        });

        this.index += 1;
        this.holdSince = null;

        if (this.index >= this.challenges.length) {
            this.phase = "done";
            events.push({
                type: "completed",
                durationMs: now - this.sessionStart,
            });
            return this.snap(events, null, 1);
        }

        this.phase = "neutral";
        this.phaseStart = now;
        return this.snap(events, null, 0);
    }

    /* ----- challenge detectors ------------------------------------ */

    private evaluate(
        challenge: ChallengeType,
        s: FrameSignals,
        now: number,
    ): { done: boolean; progress: number } {
        const { cfg } = this;

        if (challenge === "blink") {
            if (s.blink >= cfg.blink.closed) this.blinkClosedSeen = true;
            const done = this.blinkClosedSeen && s.blink <= cfg.blink.open;
            return { done, progress: this.blinkClosedSeen ? 0.6 : 0 };
        }

        let active = false;
        let holdMs: number = cfg.smile.holdMs;
        if (challenge === "turn_left") {
            active = s.yaw >= cfg.turn.on;
            holdMs = cfg.turn.holdMs;
        } else if (challenge === "turn_right") {
            active = s.yaw <= -cfg.turn.on;
            holdMs = cfg.turn.holdMs;
        } else if (challenge === "smile") {
            active = s.smile >= cfg.smile.on;
            holdMs = cfg.smile.holdMs;
        } else {
            active = s.jawOpen >= cfg.jawOpen.on;
            holdMs = cfg.jawOpen.holdMs;
        }

        if (!active) {
            this.holdSince = null;
            return { done: false, progress: 0 };
        }
        this.holdSince ??= now;
        const progress = Math.min((now - this.holdSince) / holdMs, 1);
        return { done: progress >= 1, progress };
    }

    /* ----- gates --------------------------------------------------- */

    private framingHint(s: FrameSignals): string | null {
        const { cfg } = this;
        if (s.brightness < cfg.minBrightness) {
            return "Too dark. Move to a brighter place";
        }
        if (s.size < cfg.faceSize.min) return "Move closer";
        if (s.size > cfg.faceSize.max) return "Move back a little";
        if (
            Math.abs(s.cx - 0.5) > cfg.centerTolerance.x ||
            Math.abs(s.cy - 0.5) > cfg.centerTolerance.y
        ) {
            return "Center your face in the oval";
        }
        return null;
    }

    private neutralHint(s: FrameSignals): string | null {
        const { cfg } = this;
        if (Math.abs(s.yaw) > cfg.turn.neutral) return "Look straight ahead";
        if (s.blink > cfg.blink.open) return "Keep your eyes open";
        if (s.smile > cfg.smile.off || s.jawOpen > cfg.jawOpen.off) {
            return "Relax your face";
        }
        return null;
    }

    /* ----- helpers ------------------------------------------------- */

    private startChallenge(index: number, now: number) {
        this.phase = "challenge";
        this.index = index;
        this.phaseStart = now;
        this.holdSince = null;
        this.blinkClosedSeen = false;
    }

    private restart() {
        this.phase = "align";
        this.index = 0;
        this.holdSince = null;
        this.blinkClosedSeen = false;
        this.lostSince = null;
    }

    private fail(reason: FailReason, events: SessionEvent[]): Snapshot {
        this.phase = "failed";
        this.failReason = reason;
        events.push({ type: "failed", reason });
        return this.snap(events, null, 0);
    }

    private snap(
        events: SessionEvent[],
        warning: string | null,
        progress: number,
    ): Snapshot {
        const challenge =
            this.phase === "done" || this.phase === "failed"
                ? null
                : (this.challenges[this.index] ?? null);

        let message: string;
        switch (this.phase) {
            case "align":
                message = "Look straight at the camera";
                break;
            case "challenge":
                message = CHALLENGE_PROMPTS[challenge as ChallengeType];
                break;
            case "neutral":
                message = "Good. Now relax and look straight ahead";
                break;
            case "done":
                message = "Verification complete";
                break;
            default:
                message = "Verification failed";
        }

        return {
            phase: this.phase,
            index: this.index,
            challenge,
            message,
            warning,
            progress: Math.max(0, Math.min(progress, 1)),
            failReason: this.failReason,
            events,
        };
    }
}
