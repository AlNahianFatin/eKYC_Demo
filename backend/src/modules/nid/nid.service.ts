import { randomUUID } from "node:crypto";
import Tesseract from "tesseract.js";
import { prisma } from "../../lib/prisma";
import type { BangladeshNidMockResponse, OcrFields } from "./nid.interface";
import { parseNidText } from "./nid.ocr-parser";

function extractFields(text: string): OcrFields {
  const parsed = parseNidText(text);
  return {
    nameEn: parsed.nameEn ?? undefined,
    nameBn: parsed.nameBn ?? undefined,
    nidNumber: parsed.nidNumber ?? undefined,
    dateOfBirth: parsed.dateOfBirth ?? undefined, // ISO YYYY-MM-DD
    fatherName: parsed.fatherName ?? undefined,
    motherName: parsed.motherName ?? undefined,
    address: parsed.address ?? undefined,
  };
}

async function runOcr(buffer: Buffer): Promise<string> {
  // Tesseract is a demo OCR engine, not an official Bangladesh Election Commission integration.
  const result = await Tesseract.recognize(buffer, "eng+ben");
  return result.data.text.trim();
}

async function createNidRecord(input: {
  applicationId?: string;
  frontImage: Express.Multer.File;
  backImage: Express.Multer.File;
}) {
  const applicationId = input.applicationId || randomUUID();
  const [frontText, backText] = await Promise.all([
    runOcr(input.frontImage.buffer),
    runOcr(input.backImage.buffer),
  ]);
  const ocrText = `--- FRONT ---\n${frontText}\n\n--- BACK ---\n${backText}`;
  const fields = extractFields(`${frontText}\n${backText}`);

  // Deliberately mock the shape of a verification-provider response. This is not official NID data.
  const mockResponse: BangladeshNidMockResponse = {
    success: true,
    code: "200",
    message: "Demo NID lookup completed",
    data: {
      requestId: applicationId,
      status: "VERIFIED_DEMO",
      source: "LOCAL_MOCK_DATABASE",
      person: {
        name: fields.nameEn ?? fields.nameBn ?? null,
        nameEn: fields.nameEn ?? null,
        nameBn: fields.nameBn ?? null,
        nationalId: fields.nidNumber ?? null,
        dateOfBirth: fields.dateOfBirth ?? null,
        father: fields.fatherName ?? null,
        mother: fields.motherName ?? null,
        presentAddress: fields.address ?? null,
        permanentAddress: fields.address ?? null,
        photo: null,
      },
    },
  };

  const record = await prisma.nidRecord.create({
    data: {
      applicationId,
      frontImage: new Uint8Array(input.frontImage.buffer), // Prisma Bytes needs a Uint8Array
      frontMimeType: input.frontImage.mimetype,
      frontFileName: input.frontImage.originalname.slice(0, 255),
      backImage: new Uint8Array(input.backImage.buffer),
      backMimeType: input.backImage.mimetype,
      backFileName: input.backImage.originalname.slice(0, 255),
      ocrText,
      mockApiResponse: JSON.stringify(mockResponse),
    },
    select: { id: true, applicationId: true, createdAt: true },
  });

  return { record, ocr: fields, rawText: ocrText, mockResponse };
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
  return prisma.nidRecord.findUnique({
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
