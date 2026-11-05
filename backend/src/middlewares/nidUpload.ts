// import type { Request } from "express";
// import multer from "multer";

// const MAX_FILE_SIZE = 5 * 1024 * 1024;
// const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

// function fileFilter(
//   _req: Request,
//   file: Express.Multer.File,
//   cb: multer.FileFilterCallback,
// ) {
//   if (!allowedMimeTypes.has(file.mimetype)) {
//     // 415 Unsupported Media Type (a plain Error would be reported as 500)
//     cb(
//       Object.assign(new Error("Only JPG, PNG, and WebP images are allowed."), {
//         statusCode: 415,
//       }),
//     );
//     return;
//   }
//   cb(null, true);
// }

// export const nidUpload = multer({
//   storage: multer.memoryStorage(),
//   limits: {
//     fileSize: MAX_FILE_SIZE,
//     files: 2,
//     fields: 2,
//     fieldSize: 16 * 1024,
//   },
//   fileFilter,
// }).fields([
//   { name: "frontImage", maxCount: 1 },
//   { name: "backImage", maxCount: 1 },
// ]);

// export function hasValidImageSignature(
//   buffer: Buffer,
//   mimeType: string,
// ): boolean {
//   if (mimeType === "image/jpeg") {
//     return (
//       buffer.length >= 3 &&
//       buffer[0] === 0xff &&
//       buffer[1] === 0xd8 &&
//       buffer[2] === 0xff
//     );
//   }
//   if (mimeType === "image/png") {
//     return (
//       buffer.length >= 8 &&
//       buffer
//         .subarray(0, 8)
//         .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
//     );
//   }
//   if (mimeType === "image/webp") {
//     return (
//       buffer.length >= 12 &&
//       buffer.toString("ascii", 0, 4) === "RIFF" &&
//       buffer.toString("ascii", 8, 12) === "WEBP"
//     );
//   }
//   return false;
// }

import type { Request } from "express";
import multer from "multer";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) {
  if (!allowedMimeTypes.has(file.mimetype)) {
    cb(
      Object.assign(new Error("Only JPG, PNG, and WebP images are allowed."), {
        statusCode: 415,
      }),
    );
    return;
  }

  cb(null, true);
}

export const nidUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 2,
    fields: 4,
    fieldSize: 16 * 1024,
    parts: 6,
  },
  fileFilter,
}).fields([
  { name: "frontImage", maxCount: 1 },
  { name: "backImage", maxCount: 1 },
]);

export function hasValidImageSignature(
  buffer: Buffer,
  mimeType: string,
): boolean {
  if (mimeType === "image/jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    );
  }

  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }

  return false;
}


// A separate, tightly limited upload for the post-liveness selfie.
export const selfieUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 3 * 1024 * 1024,
    files: 1,
    fields: 2,
    fieldSize: 32 * 1024,
    parts: 3,
  },
  fileFilter,
}).single("selfie");
