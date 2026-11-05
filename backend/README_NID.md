# NID upload + OCR demo module

## What it does
- `POST /api/nid/upload`: accepts `multipart/form-data` with `frontImage`, `backImage`, and optional `applicationId`.
- Multer keeps files in memory; validated image bytes are stored as SQLite BLOBs through Prisma.
- Tesseract.js OCR runs against both sides using English and Bengali language data.
- A mock Bangladesh NID-provider-shaped response is returned. It is explicitly demo data, not an official API response or proof of identity.
- `GET /api/nid/:id` returns OCR and mock response; `GET /api/nid/:id/image/front|back` streams the stored image.

## Setup
See `README.md` (copy `.env.example` to `.env`, `npm install`, `npm run db:migrate:dev -- --name init`, `npm run dev`).
The server listens on `PORT` (default 5000). Set `APP_URL` to a comma-separated list of frontend origins.
The Next.js frontend reaches it through its `BACKEND_URL` env var (`http://localhost:5000`).

## Example request
```bash
curl -X POST http://localhost:5000/api/nid/upload \\
  -F 'frontImage=@nid-front.jpg' \\
  -F 'backImage=@nid-back.jpg' \\
  -F 'applicationId=demo-application-001'
```

## Security/demo limitations
This module checks MIME declarations and file signatures and limits each image to 5 MiB. Those checks are not a substitute for malware scanning or robust image decoding. For production, authenticate and authorize requests, rate-limit uploads, restrict image dimensions, avoid logging OCR/identity data, encrypt database/backups, define retention/deletion policies, and use a genuine verification provider. OCR can be wrong; do not use the mock `VERIFIED_DEMO` status for real decisions.


## Post-liveness selfie and NID portrait matching

After all browser liveness challenges pass, the frontend captures a fresh JPEG
still from the live camera and submits it to `POST /api/v1/nid/verifyFace`
through the Next.js `/api/liveliness` route. The backend authenticates the
application, validates the signed liveness session and challenge sequence,
receives the selfie with Multer memory storage, downloads the portrait URL
returned by the mock Government NID API (stored on the application as `photo`),
and compares the two faces. The selfie and downloaded portrait are not persisted
by this matching step.

### Install the free FacePlugin Python SDK

The backend uses the Python SDK from
https://github.com/Faceplugin-ltd/Open-Source-Face-Recognition-SDK. It is a
separate runtime (not an npm package) and supports Windows and Linux with
Python 3.9+.

From the backend project root:

```bash
git clone https://github.com/Faceplugin-ltd/Open-Source-Face-Recognition-SDK
conda create -n ekyc-face python=3.9
conda activate ekyc-face
pip install -r Open-Source-Face-Recognition-SDK/requirements.txt
```

Set `FACE_RECOGNITION_PYTHON` to the Python executable for that environment
(e.g. `python` after activating it), and set `FACE_RECOGNITION_SDK_PATH` to the
cloned repository directory. The backend starts the worker with Python for each
comparison. For local Windows development, activate the Conda environment
before starting the Node backend.

Set the same long random `LIVENESS_SECRET` in both frontend and backend
`.env` files. The frontend signs the challenge session; the backend verifies
that signature again before accepting the selfie. Set `FACE_MATCH_THRESHOLD`
to tune the match cutoff (the SDK README documents 75 as its example default).
If `GOVERNMENT_PHOTO_ALLOWED_HOSTS` is set, only those comma-separated hostnames
are accepted for the government portrait URL. Use the actual host serving the
mock NID portrait.

### Important demo limitations

- The current browser liveness implementation uses MediaPipe face landmarks
  and randomized blink/head-turn challenges. It is not a certified passive
  presentation-attack detection (PAD) system. The backend validates the signed
  challenge evidence, but browser-generated evidence is not equivalent to
  server-side PAD.
- Liveness session tokens expire after five minutes but are not yet stored as
  single-use records. Add persistent replay prevention, rate limiting, and
  audit logging before any production use.
- A similarity threshold is model- and image-quality-dependent. The documented
  75 value is a starting example, not a Bangladesh NID-validated threshold.
  Calibrate it with consented representative test images and measure false
  acceptance and false rejection before relying on it.
- Face matching is not proof of identity by itself. Do not use this demo flow
  for real financial onboarding without a security, privacy, and biometric
  compliance review.
