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
