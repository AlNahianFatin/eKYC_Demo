// import { randomUUID } from "node:crypto";
// import path from "node:path";
// import Tesseract, { PSM } from "tesseract.js";
// import { prisma } from "../../lib/prisma";
// import type {
//   BangladeshNidMockResponse,
//   NidUploadRequest,
//   OcrFields,
// } from "./nid.interface";
// import { parseNidText } from "../../lib/nid.ocr-parser";
// import config, { NodeEnvTypes } from "../../config";
// import sharp from "sharp";

// function extractFields(text: string): OcrFields {
//   const parsed = parseNidText(text);

//   if (!parsed.nidNumber) {
//     throw new Error(
//       "Could not scan your NID card. Please clean your camera and NID card and try again",
//     );
//   }

//   return {
//     nameEn: parsed.nameEn ?? undefined,
//     nameBn: parsed.nameBn ?? undefined,
//     nidNumber: parsed.nidNumber,
//     dateOfBirth: parsed.dateOfBirth ?? undefined, // ISO YYYY-MM-DD
//     fatherName: parsed.fatherName ?? undefined,
//     motherName: parsed.motherName ?? undefined,
//     address: parsed.address ?? undefined,
//   };
// }

// const OCR_DATA_PATH = path.resolve(process.cwd(), "OCRTraineeData");

// type OcrWorker = Awaited<ReturnType<typeof Tesseract.createWorker>>;

// async function preprocessForOcr(buffer: Buffer): Promise<Buffer> {
//   return sharp(buffer, { limitInputPixels: 40_000_000 })
//     .rotate()
//     .resize({
//       width: 2600,
//       height: 2600,
//       fit: "inside",
//       withoutEnlargement: false,
//     })
//     .grayscale()
//     .normalize()
//     .sharpen()
//     .png()
//     .toBuffer();
// }

// function scoreOcr(text: string, confidence: number): number {
//   const bengaliCount = (text.match(/[\u0980-\u09FF]/g) ?? []).length;

//   const labels = [
//     /\b(?:NID|ID\s*NO)\b/i,
//     /নাম/u,
//     /পিতা/u,
//     /মাতা/u,
//     /ঠিকানা/u,
//     /Blood\s*Group|রক্তের/i,
//     /Date\s*of\s*Birth|জন্ম\s*তারিখ/i,
//   ];

//   const labelCount = labels.filter((label) => label.test(text)).length;

//   return (
//     Math.min(bengaliCount, 250) * 0.35 + labelCount * 18 + confidence * 0.2
//   );
// }

// async function runOcr(worker: OcrWorker, buffer: Buffer): Promise<string> {
//   const image = await preprocessForOcr(buffer);

//   // PSM 6: a uniform block of text.
//   await worker.setParameters({
//     tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
//   });

//   const first = await worker.recognize(image);
//   const firstText = first.data.text.trim();
//   const firstScore = scoreOcr(firstText, first.data.confidence);

//   const hasCoreFields =
//     /\b(?:NID|ID\s*NO)\b/i.test(firstText) &&
//     /(?:নাম|পিতা|মাতা|ঠিকানা)/u.test(firstText);

//   if (hasCoreFields && firstScore >= 55) {
//     return firstText;
//   }

//   // PSM 11: sparse text, useful when text is scattered on the card.
//   await worker.setParameters({
//     tessedit_pageseg_mode: PSM.SPARSE_TEXT,
//   });

//   const second = await worker.recognize(image);
//   const secondText = second.data.text.trim();
//   const secondScore = scoreOcr(secondText, second.data.confidence);

//   return secondScore > firstScore ? secondText : firstText;
// }

// async function createNidRecord(payload: NidUploadRequest) {
//   const applicationId = payload.applicationId || randomUUID();

//   const worker = await Tesseract.createWorker("eng+ben", 1, {
//     langPath: OCR_DATA_PATH,
//     cachePath: OCR_DATA_PATH,
//     cacheMethod: "write",

//     // Your .traineddata files are uncompressed.
//     gzip: false,

//     logger: (message) => {
//       if (config.node_env === NodeEnvTypes.DEVELOPMENT) {
//         console.log("[Tesseract OCR]", message);
//       }
//     },
//   });

//   let frontText: string;
//   let backText: string;

//   try {
//     frontText = await runOcr(worker, payload.frontImage.buffer);
//     backText = await runOcr(worker, payload.backImage.buffer);
//   } finally {
//     await worker.terminate();
//   }

//   const ocrText = `--- FRONT ---\n${frontText}\n\n--- BACK ---\n${backText}`;

//   const fields = extractFields(`${frontText}\n${backText}`);

//   const user = await prisma.nidRecord.findUnique({
//     where: {
//       nationalId: fields.nidNumber,
//     },
//   });

//   if (!user) {
//     throw new Error(
//       "Your profile not found. Please try uploading your NID again",
//     );
//   }

//   const userPresentAddress = {
//     house: user.presentHouse,
//     road: user.presentRoad,
//     postOffice: user.presentPostOffice,
//     district: user.presentDistrict,
//     country: user.country,
//   };

//   const userPermanentAddress = {
//     house: user.permanentHouse,
//     road: user.permanentRoad,
//     postOffice: user.permanentPostOffice,
//     district: user.permanentDistrict,
//     country: user.country,
//   };

//   const response: BangladeshNidMockResponse = {
//     success: true,
//     code: "200",
//     message: "Demo NID lookup completed",
//     data: {
//       requestId: applicationId,
//       status: "VERIFIED_DEMO",
//       source: "LOCAL_MOCK_DATABASE",
//       person: {
//         nameEn: user.nameEn ?? null,
//         nameBn: user.nameBn ?? null,
//         nationalId: user.nationalId ?? null,
//         dateOfBirth: new Date(user.dateOfBirth) ?? null,
//         fatherName: user.fatherName ?? null,
//         motherName: user.motherName ?? null,
//         presentAddress: userPresentAddress ?? null,
//         permanentAddress: userPermanentAddress ?? null,
//         photo: null,
//       },
//     },
//   };

//   const application = await prisma.application.create({
//     data: {
//       id: applicationId,
//       frontImage: new Uint8Array(payload.frontImage.buffer), // Prisma Bytes needs a Uint8Array
//       frontMimeType: payload.frontImage.mimetype,
//       frontFileName: payload.frontImage.originalname.slice(0, 255),
//       backImage: new Uint8Array(payload.backImage.buffer),
//       backMimeType: payload.backImage.mimetype,
//       backFileName: payload.backImage.originalname.slice(0, 255),
//       ocrText,
//       mockApiResponse: JSON.stringify(response),
//       nationalId: user.nationalId,
//     },
//     select: { id: true, createdAt: true },
//   });

//   if (config.node_env === NodeEnvTypes.DEVELOPMENT)
//     console.log(
//       "\nRecord: ",
//       application,
//       "\nocr: ",
//       fields,
//       "\nrawText:",
//       ocrText,
//       "\nMock response: ",
//       response,
//     );

//   // return { application, ocr: fields, rawText: ocrText, response };
//   return response;
// }

// async function getNidRecord(id: string) {
//   const record = await prisma.nidRecord.findUnique({
//     where: { id },
//     select: {
//       id: true,
//       applicationId: true,
//       frontMimeType: true,
//       frontFileName: true,
//       backMimeType: true,
//       backFileName: true,
//       ocrText: true,
//       mockApiResponse: true,
//       createdAt: true,
//     },
//   });
//   return record;
// }

// async function getNidImage(id: string, side: "front" | "back") {
//   return prisma.application.findUnique({
//     where: { id },
//     select:
//       side === "front"
//         ? { frontImage: true, frontMimeType: true, frontFileName: true }
//         : { backImage: true, backMimeType: true, backFileName: true },
//   });
// }

// export const nidService = {
//   createNidRecord,
//   getNidRecord,
//   getNidImage,
// };

import { randomUUID } from "node:crypto";
import path from "node:path";
import Tesseract, { PSM } from "tesseract.js";
import { prisma } from "../../lib/prisma";
import type {
  BangladeshNidMockResponse,
  NidUploadRequest,
  OcrFields,
} from "./nid.interface";
import { extractNidNumber, parseNidText } from "../../lib/nid.ocr-parser";
import config, { NodeEnvTypes } from "../../config";
import sharp from "sharp";
import { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../../lib/cloudinary";

function extractFields(text: string): OcrFields {
  const parsed = parseNidText(text);

  if (!parsed.nidNumber) {
    // Dev only: shows what Tesseract actually read, so a failed scan can be debugged.
    if (config.node_env === NodeEnvTypes.DEVELOPMENT) {
      console.log("[NID OCR] No valid NID number found in OCR text:\n", text);
    }

    throw new Error(
      "Could not scan your NID card. Please clean your camera and NID card and try again",
    );
  }

  return {
    nameEn: parsed.nameEn ?? undefined,
    nameBn: parsed.nameBn ?? undefined,
    nidNumber: parsed.nidNumber,
    dateOfBirth: parsed.dateOfBirth ?? undefined, // ISO YYYY-MM-DD
    fatherName: parsed.fatherName ?? undefined,
    motherName: parsed.motherName ?? undefined,
    address: parsed.address ?? undefined,
  };
}

const OCR_DATA_PATH = path.resolve(process.cwd(), "OCRTraineeData");

type OcrWorker = Awaited<ReturnType<typeof Tesseract.createWorker>>;

/* ------------------------------------------------------------------ */
/* Worker lifecycle                                                    */
/* ------------------------------------------------------------------ */

// Loading eng+ben (~16 MB of language data) takes seconds, so ONE worker is
// created lazily and shared by all requests instead of one per upload.
// Jobs run one at a time (a worker is not safe for interleaved
// setParameters/recognize calls), a worker that errors is discarded and
// rebuilt, and an idle worker is released after OCR_IDLE_MS to free memory.
const OCR_IDLE_MS = 5 * 60 * 1000;

let sharedWorker: Promise<OcrWorker> | null = null;
let idleTimer: NodeJS.Timeout | undefined;
let ocrQueue: Promise<unknown> = Promise.resolve();

function getWorker(): Promise<OcrWorker> {
  sharedWorker ??= Tesseract.createWorker("eng+ben", 1, {
    langPath: OCR_DATA_PATH,
    cachePath: OCR_DATA_PATH,
    cacheMethod: "write",

    // Your .traineddata files are uncompressed.
    gzip: false,

    logger: (message) => {
      if (config.node_env === NodeEnvTypes.DEVELOPMENT) {
        console.log("[Tesseract OCR]", message);
      }
    },
  }).catch((error) => {
    sharedWorker = null;
    throw error;
  });

  return sharedWorker;
}

async function discardWorker(): Promise<void> {
  const current = sharedWorker;
  sharedWorker = null;

  if (!current) return;

  try {
    await (await current).terminate();
  } catch {
    // Already dead or never started; nothing left to release.
  }
}

function scheduleIdleShutdown(): void {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => void discardWorker(), OCR_IDLE_MS);
  idleTimer.unref(); // never keep the process alive just for this timer
}

function withOcrWorker<T>(task: (worker: OcrWorker) => Promise<T>): Promise<T> {
  const job = ocrQueue.then(async () => {
    clearTimeout(idleTimer);

    try {
      return await task(await getWorker());
    } catch (error) {
      await discardWorker(); // do not let a broken worker poison later requests
      throw error;
    } finally {
      scheduleIdleShutdown();
    }
  });

  ocrQueue = job.catch(() => undefined);

  return job;
}

/* ------------------------------------------------------------------ */
/* Image preparation                                                   */
/* ------------------------------------------------------------------ */

type PageSegMode = (typeof PSM)[keyof typeof PSM];

interface OcrAttempt {
  name: string;
  psm: PageSegMode;
  prepare: (buffer: Buffer) => Promise<Buffer>;
}

function baseImage(buffer: Buffer, width: number) {
  return sharp(buffer, { limitInputPixels: 40_000_000 })
    .rotate() // honour EXIF orientation (phone photos)
    .resize({ width, height: width, fit: "inside", withoutEnlargement: false })
    .flatten({ background: "#ffffff" }); // transparent PNG/WebP -> white
}

/**
 * Green channel instead of plain grayscale. NID backgrounds are pale tints and
 * the printed number is often red; red ink is almost as bright as the paper in
 * the red channel (so it vanishes in a grayscale mix) but dark in green.
 */
function greenChannel(
  buffer: Buffer,
  width: number,
  options: { sharpen?: boolean; denoise?: boolean } = {},
): Promise<Buffer> {
  let image = baseImage(buffer, width)
    .toColourspace("srgb")
    .extractChannel("green");

  // Median filter removes phone-camera speckle without smearing strokes.
  if (options.denoise) image = image.median(3);

  image = image.normalise();

  if (options.sharpen) image = image.sharpen();

  return image.png().toBuffer();
}

function grayscale(buffer: Buffer, width: number): Promise<Buffer> {
  return baseImage(buffer, width).grayscale().normalize().png().toBuffer();
}

// Tried in order until a NID number is read. Different treatments fail on
// different photos (glare, noise, low light), so the next attempt is a
// genuinely different view of the card rather than the same pass again.
// Widths of ~2000px were as accurate as 2600px and noticeably faster.
const NUMBER_ATTEMPTS: OcrAttempt[] = [
  {
    name: "green-2000/sparse",
    psm: PSM.SPARSE_TEXT,
    prepare: (buffer) => greenChannel(buffer, 2000),
  },
  {
    name: "gray-2000/block",
    psm: PSM.SINGLE_BLOCK,
    prepare: (buffer) => grayscale(buffer, 2000),
  },
  {
    name: "green-2600-sharp/sparse",
    psm: PSM.SPARSE_TEXT,
    prepare: (buffer) => greenChannel(buffer, 2600, { sharpen: true }),
  },
  {
    name: "green-2000-denoised/block",
    psm: PSM.SINGLE_BLOCK,
    prepare: (buffer) => greenChannel(buffer, 2000, { denoise: true }),
  },
];

// The back side normally carries no NID number (address, blood group, ...), so
// it gets a single pass, or just the two best attempts when the front gave no
// number and the back is searched for it.
const BACK_SIDE_ATTEMPTS: OcrAttempt[] = [NUMBER_ATTEMPTS[1] as OcrAttempt];
const BACK_SEARCH_ATTEMPTS: OcrAttempt[] = NUMBER_ATTEMPTS.slice(0, 2);

function scoreOcr(text: string, confidence: number): number {
  const bengaliCount = (text.match(/[\u0980-\u09FF]/g) ?? []).length;

  const labels = [
    /\b(?:NID|ID\s*NO)\b/i,
    /নাম/u,
    /পিতা/u,
    /মাতা/u,
    /ঠিকানা/u,
    /Blood\s*Group|রক্তের/i,
    /Date\s*of\s*Birth|জন্ম\s*তারিখ/i,
  ];

  const labelCount = labels.filter((label) => label.test(text)).length;

  return (
    Math.min(bengaliCount, 250) * 0.35 + labelCount * 18 + confidence * 0.2
  );
}

interface CardSideResult {
  /** Text of the best attempt (the one that produced `nidNumber`, if any). */
  text: string;
  nidNumber: string | null;
}

async function recognizeAttempt(
  worker: OcrWorker,
  buffer: Buffer,
  attempt: OcrAttempt,
) {
  const image = await attempt.prepare(buffer);

  await worker.setParameters({ tessedit_pageseg_mode: attempt.psm });

  const { data } = await worker.recognize(image);
  const text = data.text.trim();

  return { text, score: scoreOcr(text, data.confidence) };
}

/**
 * Reads one card side. With `findNumber`, runs the attempts in order and stops
 * as soon as a number is "good enough":
 *   1. it belongs to a known record (`isKnownNid`), or
 *   2. two different attempts read the same number.
 * A single misread digit still looks like a valid number, so checking the
 * candidate against the records (or a second reading) is what tells a real
 * scan from a near-miss. If nothing qualifies, the most-read number wins.
 */
async function readCardSide(
  worker: OcrWorker,
  buffer: Buffer,
  options: {
    attempts: OcrAttempt[];
    findNumber: boolean;
    isKnownNid?: (nidNumber: string) => Promise<boolean>;
  },
): Promise<CardSideResult> {
  const { attempts } = options;

  let bestText = "";
  let bestScore = Number.NEGATIVE_INFINITY;

  const votes = new Map<string, number>();
  const textByNid = new Map<string, string>();

  for (const attempt of attempts) {
    const { text, score } = await recognizeAttempt(worker, buffer, attempt);

    if (score > bestScore) {
      bestText = text;
      bestScore = score;
    }

    if (!options.findNumber) break;

    const nidNumber = extractNidNumber(text);

    if (!nidNumber) continue;

    const count = (votes.get(nidNumber) ?? 0) + 1;
    votes.set(nidNumber, count);
    if (!textByNid.has(nidNumber)) textByNid.set(nidNumber, text);

    if (count >= 2 || (await options.isKnownNid?.(nidNumber))) {
      return { text, nidNumber };
    }
  }

  // No attempt was conclusive: fall back to the number read most often
  // (ties go to the earliest attempt, as Map keeps insertion order).
  let chosen: string | null = null;

  for (const [nidNumber, count] of votes) {
    if (chosen === null || count > (votes.get(chosen) ?? 0)) chosen = nidNumber;
  }

  return chosen
    ? { text: textByNid.get(chosen) ?? bestText, nidNumber: chosen }
    : { text: bestText, nidNumber: null };
}

async function isKnownNid(nidNumber: string): Promise<boolean> {
  const record = await prisma.nidRecord.findUnique({
    where: { nationalId: nidNumber },
    select: { id: true },
  });

  return record !== null;
}

async function createNidRecord(number: string, payload: NidUploadRequest) {
  number = number.trim();
  const applicationId = payload.applicationId || randomUUID();

  const { front, back } = await withOcrWorker(async (worker) => {
    const frontSide = await readCardSide(worker, payload.frontImage.buffer, {
      attempts: NUMBER_ATTEMPTS,
      findNumber: true,
      isKnownNid,
    });

    // The number is normally on the front. Only search the back for it when
    // the front did not give one.
    const searchBack = frontSide.nidNumber === null;

    const backSide = await readCardSide(worker, payload.backImage.buffer, {
      attempts: searchBack ? BACK_SEARCH_ATTEMPTS : BACK_SIDE_ATTEMPTS,
      findNumber: searchBack,
      isKnownNid,
    });

    return { front: frontSide, back: backSide };
  });

  const frontText = front.text;
  const backText = back.text;

  const ocrText = `--- FRONT ---\n${frontText}\n\n--- BACK ---\n${backText}`;

  const fields = extractFields(`${frontText}\n${backText}`);

  // Prefer the number that was verified while scanning over a re-parse.
  const nidNumber = front.nidNumber ?? back.nidNumber ?? fields.nidNumber;

  if (!nidNumber)
    throw new Error(
      "Could not scan your NID card. Please clean your camera and NID card and try again",
    );

  const user = await prisma.nidRecord.findUnique({
    where: {
      nationalId: nidNumber,
    },
  });

  if (!user) {
    throw new Error(
      "Your profile not found. Please try uploading your NID again",
    );
  }

  const customer = await prisma.application.findUnique({
    where: {
      contactNumber: number,
    },
  });

  if (customer)
    throw new Error(
      "You have already applied for an account with us. Please wait for the application to be processed",
    );

  const nidFrontImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              throw new Error("No result returned from Cloudinary");
            }

            resolve(result);
          },
        )
        .end(payload.frontImage.buffer);
    },
  );

  const nidBackImageUploadResult = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            resource_type: "auto",
          },

          async (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              throw new Error("No result returned from Cloudinary");
            }

            resolve(result);
          },
        )
        .end(payload.backImage.buffer);
    },
  );

  const userPresentAddress = {
    house: user.presentHouse,
    road: user.presentRoad,
    postOffice: user.presentPostOffice,
    district: user.presentDistrict,
    country: user.country,
  };

  const userPermanentAddress = {
    house: user.permanentHouse,
    road: user.permanentRoad,
    postOffice: user.permanentPostOffice,
    district: user.permanentDistrict,
    country: user.country,
  };

  const response: BangladeshNidMockResponse = {
    success: true,
    code: 200,
    message: "Demo NID lookup completed",
    data: {
      requestId: applicationId,
      verified: true,
      status: "VERIFIED_DEMO",
      source: "LOCAL_MOCK_DATABASE",
      person: {
        // nameEn: fields.nameEn ?? null,
        // nameBn: fields.nameBn ?? null,
        // nationalId: nidNumber,
        // dateOfBirth: fields.dateOfBirth ? new Date(fields.dateOfBirth) : null,
        // fatherName: fields.fatherName ?? null,
        // motherName: fields.motherName ?? null,
        photo: user.photo,
        presentAddress: userPresentAddress ?? null,
        permanentAddress: userPermanentAddress ?? null,
        // nidPhoto: {
        //   userNidFrontImage: {
        //     frontNidImagePublicId: nidFrontImageUploadResult.public_id,
        //     frontNidImage: nidFrontImageUploadResult.secure_url,
        //   },
        //   userNidBackImage: {
        //     backNidImagePublicId: nidBackImageUploadResult.public_id,
        //     backNidImage: nidBackImageUploadResult.secure_url,
        //   },
        // },
      },
    },
  };

  const application = await prisma.application.create({
    data: {
      id: applicationId,
      nameEn: fields.nameEn ?? null,
      nameBn: fields.nameBn ?? null,
      dateOfBirth: fields.dateOfBirth ? new Date(fields.dateOfBirth) : null,
      contactNumber: number,

      fatherName: fields.fatherName ?? null,
      motherName: fields.motherName ?? null,
      photo: user.photo,

      presentHouse: user.presentHouse ?? null,
      presentRoad: user.presentRoad ?? null,
      presentPostOffice: user.presentPostOffice ?? null,
      presentDistrict: user.presentDistrict ?? null,

      permanentHouse: user.presentHouse ?? null,
      permanentRoad: user.presentRoad ?? null,
      permanentPostOffice: user.presentPostOffice ?? null,
      permanentDistrict: user.presentDistrict ?? null,

      country: user.country ?? null,

      frontNidImagePublicId: nidFrontImageUploadResult.public_id ?? null,
      frontNidImage: nidFrontImageUploadResult.secure_url ?? null,
      backNidImagePublicId: nidBackImageUploadResult.public_id ?? null,
      backNidImage: nidBackImageUploadResult.secure_url ?? null,
      ocrText,
      mockApiResponse: JSON.stringify(response),
      nationalId: user.nationalId,
    },
    select: { id: true, createdAt: true },
  });

  if (config.node_env === NodeEnvTypes.DEVELOPMENT)
    console.log(
      "\nRecord: ",
      application,
      "\nocr: ",
      fields,
      "\nrawText:\n",
      ocrText,
      "\nMock response: ",
      response,
    );

  // return { application, ocr: fields, rawText: ocrText, response };
  return response;
}

async function getNidRecord(id: string) {
  const record = await prisma.nidRecord.findUnique({
    where: { id },
    select: {
      id: true,
      applicationId: true,
      frontMimeType: true,
      frontFileName: true,
      backMimeType: true,
      backFileName: true,
      ocrText: true,
      mockApiResponse: true,
      createdAt: true,
    },
  });
  return record;
}

async function getNidImage(id: string, side: "front" | "back") {
  return prisma.application.findUnique({
    where: { id },
    select:
      side === "front"
        ? { frontNidImage: true, frontMimeType: true, frontFileName: true }
        : { backNidImage: true, backMimeType: true, backFileName: true },
  });
}

export const nidService = {
  createNidRecord,
  getNidRecord,
  getNidImage,
};
