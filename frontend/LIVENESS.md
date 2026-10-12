# Liveness check (after NID upload)

Flow: `/upload-nid` -> `/liveness` -> (next step)

## Setup
1. `npm install` — the postinstall script copies the MediaPipe WASM runtime to
   `public/mediapipe/wasm` and downloads `face_landmarker.task` to `public/models/`.
   If the download fails (offline/proxy), save the model manually:
   https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
2. Set `LIVENESS_SECRET` (see `.env.example`). Required in production.
3. Camera needs HTTPS (or `localhost`).

## How it works
- Server issues 3 random challenges in an HMAC-signed, 5-minute token (`GET /api/liveness/challenge`).
- Browser runs MediaPipe Face Landmarker (blendshapes + landmarks) on the live video and drives
  the challenges: blink, turn left/right, smile, open mouth (`lib/liveness.ts`).
- Also enforced: exactly one face, framing/brightness gate, neutral face between challenges,
  8 s timeout per challenge, restart if the face disappears > 2 s, 3 attempts.
- Evidence (1 selfie + 1 frame per challenge + timings) is POSTed to `/api/liveness`.

## Before go-live (backend)
The browser can be tampered with, so client-side detection alone is NOT sufficient.
`app/api/liveness/route.ts` marks the TODOs: passive anti-spoof (PAD) model, face match against
the NID portrait, single-use session ids, attempt limits and audit storage.

Tune thresholds in `LIVENESS_CONFIG` (`lib/liveness.ts`) after testing on real devices.
