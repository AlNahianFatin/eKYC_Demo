import { randomUUID } from "node:crypto";
import path from "node:path";
import Tesseract, { PSM } from "tesseract.js";
import { prisma } from "../../lib/prisma";
import type {
  BangladeshNidMockResponse,
  NidUploadRequest,
  OcrFields,
} from "./nid.interface";
import { parseNidText } from "../../lib/nid.ocr-parser";
import config, { NodeEnvTypes } from "../../config";
import sharp from "sharp";

function extractFields(text: string): OcrFields {
  const parsed = parseNidText(text);

  if (!parsed.nidNumber) {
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

async function preprocessForOcr(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({
      width: 2600,
      height: 2600,
      fit: "inside",
      withoutEnlargement: false,
    })
    .grayscale()
    .normalize()
    .sharpen()
    .png()
    .toBuffer();
}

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

async function runOcr(worker: OcrWorker, buffer: Buffer): Promise<string> {
  const image = await preprocessForOcr(buffer);

  // PSM 6: a uniform block of text.
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
  });

  const first = await worker.recognize(image);
  const firstText = first.data.text.trim();
  const firstScore = scoreOcr(firstText, first.data.confidence);

  const hasCoreFields =
    /\b(?:NID|ID\s*NO)\b/i.test(firstText) &&
    /(?:নাম|পিতা|মাতা|ঠিকানা)/u.test(firstText);

  if (hasCoreFields && firstScore >= 55) {
    return firstText;
  }

  // PSM 11: sparse text, useful when text is scattered on the card.
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.SPARSE_TEXT,
  });

  const second = await worker.recognize(image);
  const secondText = second.data.text.trim();
  const secondScore = scoreOcr(secondText, second.data.confidence);

  return secondScore > firstScore ? secondText : firstText;
}

async function createNidRecord(payload: NidUploadRequest) {
  const applicationId = payload.applicationId || randomUUID();

  const worker = await Tesseract.createWorker("eng+ben", 1, {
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
  });

  let frontText: string;
  let backText: string;

  try {
    frontText = await runOcr(worker, payload.frontImage.buffer);
    backText = await runOcr(worker, payload.backImage.buffer);
  } finally {
    await worker.terminate();
  }

  const ocrText = `--- FRONT ---\n${frontText}\n\n--- BACK ---\n${backText}`;

  const fields = extractFields(`${frontText}\n${backText}`);

  const user = await prisma.nidRecord.findUnique({
    where: {
      nationalId: fields.nidNumber,
    },
  });

  if (!user) {
    throw new Error(
      "Your profile not found. Please try uploading your NID again",
    );
  }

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
    code: "200",
    message: "Demo NID lookup completed",
    data: {
      requestId: applicationId,
      status: "VERIFIED_DEMO",
      source: "LOCAL_MOCK_DATABASE",
      person: {
        nameEn: user.nameEn ?? null,
        nameBn: user.nameBn ?? null,
        nationalId: user.nationalId ?? null,
        dateOfBirth: new Date(user.dateOfBirth) ?? null,
        fatherName: user.fatherName ?? null,
        motherName: user.motherName ?? null,
        presentAddress: userPresentAddress ?? null,
        permanentAddress: userPermanentAddress ?? null,
        photo: null,
      },
    },
  };

  const application = await prisma.application.create({
    data: {
      id: applicationId,
      frontImage: new Uint8Array(payload.frontImage.buffer), // Prisma Bytes needs a Uint8Array
      frontMimeType: payload.frontImage.mimetype,
      frontFileName: payload.frontImage.originalname.slice(0, 255),
      backImage: new Uint8Array(payload.backImage.buffer),
      backMimeType: payload.backImage.mimetype,
      backFileName: payload.backImage.originalname.slice(0, 255),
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
      "\nrawText:",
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
        ? { frontImage: true, frontMimeType: true, frontFileName: true }
        : { backImage: true, backMimeType: true, backFileName: true },
  });
}

export const nidService = {
  createNidRecord,
  getNidRecord,
  getNidImage,
};
