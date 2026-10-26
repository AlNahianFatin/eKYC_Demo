// type NidType = "10" | "13" | "17";

// export interface ParsedNidFields {
//   nidNumber: string | null;
//   nidType: NidType | null;
//   nameEn: string | null;
//   nameBn: string | null;
//   fatherName: string | null;
//   motherName: string | null;
//   /** ISO date, YYYY-MM-DD */
//   dateOfBirth: string | null;
//   bloodGroup: string | null;
//   address: string | null;
//   birthPlace: string | null;
// }

// /**
//  * Pure text -> fields parsing for Bangladesh NID cards (old and smart card).
//  * No I/O, so it is easy to unit test and tune against real OCR output.
//  */

// const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

// export const toAsciiDigits = (value: string): string =>
//   value.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

// const MONTHS_EN: Record<string, number> = {
//   jan: 1,
//   feb: 2,
//   mar: 3,
//   apr: 4,
//   may: 5,
//   jun: 6,
//   jul: 7,
//   aug: 8,
//   sep: 9,
//   oct: 10,
//   nov: 11,
//   dec: 12,
// };

// const MONTHS_BN: Record<string, number> = {
//   জানুয়ারি: 1,
//   ফেব্রুয়ারি: 2,
//   মার্চ: 3,
//   এপ্রিল: 4,
//   মে: 5,
//   জুন: 6,
//   জুলাই: 7,
//   আগস্ট: 8,
//   সেপ্টেম্বর: 9,
//   অক্টোবর: 10,
//   নভেম্বর: 11,
//   ডিসেম্বর: 12,
// };

// const BN_LABELS = [
//   "নাম",
//   "পিতা",
//   "মাতা",
//   "স্বামী",
//   "স্ত্রী",
//   "ঠিকানা",
//   "জন্মস্থান",
//   "রক্তের গ্রুপ",
// ];

// /* ------------------------------------------------------------------ */
// /* helpers                                                             */
// /* ------------------------------------------------------------------ */

// const isValidDate = (y: number, m: number, d: number): boolean => {
//   const date = new Date(Date.UTC(y, m - 1, d));
//   return (
//     date.getUTCFullYear() === y &&
//     date.getUTCMonth() === m - 1 &&
//     date.getUTCDate() === d &&
//     y >= 1900 &&
//     y <= new Date().getUTCFullYear()
//   );
// };

// const toIso = (y: number, m: number, d: number): string | null =>
//   isValidDate(y, m, d)
//     ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
//     : null;

// const cleanSpaces = (value: string): string =>
//   value.replace(/\s+/g, " ").trim();

// /** Reads a run of Bengali text starting at `from` (stops at Latin letters, digits, newline). */
// // const readBengaliRun = (text: string, from: number): string => {
// //   let out = "";
// //   for (let i = from; i < text.length; i++) {
// //     const ch = text[i] as string;
// //     const code = ch.charCodeAt(0);
// //     const isBengali = code >= 0x0980 && code <= 0x09ff;
// //     if (
// //       isBengali ||
// //       code === 0x200c ||
// //       code === 0x200d ||
// //       ch === " " ||
// //       ch === "."
// //     )
// //       out += ch;
// //     else break;
// //   }
// //   // cut at the next label word if everything is on one line
// //   for (const label of BN_LABELS) {
// //     const idx = out.indexOf(label);
// //     if (idx > 0) out = out.slice(0, idx);
// //   }
// //   return cleanSpaces(out.replace(/^[\s.:：]+/, "")).replace(/[\s.]+$/, "");
// // };

// // const bengaliValueAfter = (text: string, label: string): string | null => {
// //   const idx = text.indexOf(label);

// //   if (idx === -1)
// //     return null;

// //   let start = idx + label.length;

// //   while (text[start] === " " || text[start] === ":" || text[start] === "：")
// //     start++;

// //   const value = readBengaliRun(text, start);

// //   return value.length >= 2 ? value : null;
// // };

// const readBengaliRun = (text: string, from: number): string => {
//   const rest = text.slice(from);
//   const line = rest.split(/\r?\n/, 1)[0] ?? "";

//   // Stop at the next field label, even if Tesseract puts
//   // multiple fields on the same line.
//   let end = line.length;

//   for (const label of BN_LABELS) {
//     const idx = line.indexOf(label);
//     if (idx >= 0) end = Math.min(end, idx);
//   }

//   const value = line.slice(0, end);

//   return cleanSpaces(
//     value
//       // biome-ignore lint/suspicious/noMisleadingCharacterClass: <explanation>
//       .replace(/[^\u0980-\u09FF\u200C\u200D\s.,:：/-]/gu, " ")
//       .replace(/^[\s.,:：/-]+/u, "")
//       .replace(/[\s.,:：/-]+$/u, ""),
//   );
// };

// const bengaliValueAfter = (text: string, label: string): string | null => {
//   const normalized = text.replace(/\r\n?/g, "\n");
//   const idx = normalized.indexOf(label);

//   if (idx === -1) return null;

//   let start = idx + label.length;

//   // Permit spaces, punctuation, and newlines between label and value.
//   while (start < normalized.length && /[\s:：-]/u.test(normalized[start]!)) {
//     start++;
//   }

//   const value = readBengaliRun(normalized, start);

//   return value.length >= 2 ? value : null;
// };

// /* ------------------------------------------------------------------ */
// /* field extractors                                                    */
// /* ------------------------------------------------------------------ */

// const nidTypeOf = (digits: string): NidType | null =>
//   digits.length === 10
//     ? "10"
//     : digits.length === 13
//       ? "13"
//       : digits.length === 17
//         ? "17"
//         : null;

// /** Tesseract often confuses these inside number fields. */
// const fixDigitLookalikes = (value: string): string =>
//   value.replace(/[Oo]/g, "0").replace(/[Il|]/g, "1").replace(/S/g, "5");

// export const extractNidNumber = (rawText: string): string | null => {
//   const text = toAsciiDigits(rawText);
//   const lines = text.split(/\r?\n/);

//   // const labelPattern =
//   //   /(?:\bNID\b|\b[1Il]D\b)\s*(?:NO\.?|N[O0]\.?|NUMBER)?\s*[:：#-]?\s*/i;

//   // for (const line of lines) {
//   //   const label = labelPattern.exec(line);

//   //   if (!label) continue;

//   //   // Only inspect text after the ID label on this line.
//   //   const value = line.slice(label.index + label[0].length);
//   //   const groups = value.match(/[0-9OoIl|S]+/g) ?? [];

//   //   let digits = "";

//   //   for (const group of groups) {
//   //     digits += fixDigitLookalikes(group).replace(/\D/g, "");

//   //     if (nidTypeOf(digits)) {
//   //       return digits;
//   //     }

//   //     if (digits.length > 17) {
//   //       break;
//   //     }
//   //   }

//   //   // A label exists but its value is invalid. Don't guess another number.
//   //   return null;
//   // }

//   const labelPattern =
//     /(?:\bNID\b|\b[1Il]D\b)\s*(?:NO\.?|N[O0]\.?|NUMBER)?\s*[:：#-]?\s*/i;

//   for (let i = 0; i < lines.length; i++) {
//     const line = lines[i]!;
//     const label = labelPattern.exec(line);

//     if (!label) continue;

//     // Include the next line when the label has no usable value.
//     let value = line.slice(label.index + label[0].length);

//     if (!/[0-9OoIl|S০-৯]/u.test(value) && i + 1 < lines.length) {
//       value += " " + lines[i + 1]!;
//     }

//     const groups = value.match(/[0-9OoIl|S০-৯]+/gu) ?? [];
//     let digits = "";

//     for (const group of groups) {
//       digits += fixDigitLookalikes(toAsciiDigits(group)).replace(/\D/g, "");

//       if (nidTypeOf(digits)) return digits;
//       if (digits.length > 17) break;
//     }

//     // A label exists but its value is invalid. Do not silently
//     // substitute an unrelated date or another number from the card.
//     return null;
//   }

//   // Fallback only when the OCR did not find an ID label at all.
//   const runs = text.match(/(?<!\d)\d(?:[ \t]?\d){9,16}(?!\d)/g) ?? [];

//   const candidates = runs
//     .map((run) => run.replace(/\D/g, ""))
//     .filter((digits) => nidTypeOf(digits) !== null);

//   return candidates.sort((a, b) => b.length - a.length)[0] ?? null;
// };

// export const extractDateOfBirth = (rawText: string): string | null => {
//   const text = toAsciiDigits(rawText);

//   // Prefer the text after the "Date of Birth" label, otherwise the whole text.
//   const label = text.match(/Date\s*of\s*B\w*|জন্ম\s*তারিখ|জন্ম/i);
//   const scopes =
//     label?.index !== undefined ? [text.slice(label.index), text] : [text];

//   const monthNames = Object.keys(MONTHS_BN).join("|");
//   const named = new RegExp(
//     `(\\d{1,2})\\s*[-/ ]?\\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?\\s*[,\\-]?\\s*(\\d{4})|(\\d{1,2})\\s*(${monthNames})\\s*(\\d{4})`,
//     "i",
//   );
//   const dmy = /(\d{1,2})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{4})/;
//   const ymd = /(\d{4})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{1,2})/;

//   for (const scope of scopes) {
//     const n = scope.match(named);
//     if (n) {
//       const day = Number(n[1] ?? n[4]);
//       const year = Number(n[3] ?? n[6]);
//       const month = n[2]
//         ? MONTHS_EN[n[2].toLowerCase().slice(0, 3)]
//         : MONTHS_BN[n[5] as string];
//       const iso = month ? toIso(year, month, day) : null;
//       if (iso) return iso;
//     }
//     const a = scope.match(dmy);
//     if (a) {
//       const iso = toIso(Number(a[3]), Number(a[2]), Number(a[1]));
//       if (iso) return iso;
//     }
//     const b = scope.match(ymd);
//     if (b) {
//       const iso = toIso(Number(b[1]), Number(b[2]), Number(b[3]));
//       if (iso) return iso;
//     }
//   }
//   return null;
// };

// export const extractNameEn = (text: string): string | null => {
//   // first "Name" that is not part of "Father's Name" / "Mother's Name" / "Husband's Name"
//   const re =
//     /(?<!Father'?s?\s)(?<!Mother'?s?\s)(?<!Husband'?s?\s)\bName\b\s*[:-]?\s*/gi;
//   for (const match of text.matchAll(re)) {
//     const rest = text.slice((match.index ?? 0) + match[0].length);
//     const line = rest.split(/\r?\n/)[0] ?? "";
//     // stop at Bengali text or the next English label
//     // cut at the first non-ASCII char (Bengali text), then at the next English label.
//     // NB: no `i` flag on the \P{ASCII} part: with /iu it also matches "K" (Kelvin sign case-folding).
//     const ascii = line.split(/\P{ASCII}/u)[0] ?? "";
//     const cut = ascii.split(/\b(?:Father|Mother|Date|NID|ID\s*NO)\b/i)[0] ?? "";
//     const name = cleanSpaces(cut.replace(/[^A-Za-z .'-]/g, " "));
//     if (name.replace(/[^A-Za-z]/g, "").length >= 3) return name.toUpperCase();
//   }
//   return null;
// };

// export const extractBloodGroup = (text: string): string | null => {
//   const m = text.match(
//     /Blood\s*Group\s*[:-]?\s*(AB|A|B|O)\s*(?:\(\s*)?(\+|-|–|positive|negative)?/i,
//   );

//   if (!m) return null;

//   const group = (m[1] as string).toUpperCase();
//   const sign = m[2]?.toLowerCase();

//   if (!sign) return group;

//   return group + (sign === "+" || sign === "positive" ? "+" : "-");
// };

// export const extractAddress = (text: string): string | null => {
//   const idx = text.indexOf("ঠিকানা");

//   if (idx === -1) return null;

//   let chunk = text.slice(idx + "ঠিকানা".length, idx + 260);

//   const stop = chunk.search(
//     /রক্তের|Blood|জন্মস্থান|Place of Birth|প্রদানের|Date of|মুদ্রণ/i,
//   );

//   if (stop > 0) chunk = chunk.slice(0, stop);

//   const value = cleanSpaces(chunk.replace(/^[\s:：]+/, ""));

//   return value.length >= 5 ? value : null;
// };

// /* ------------------------------------------------------------------ */
// /* public API                                                          */
// /* ------------------------------------------------------------------ */

// /** Parses the text of ONE or BOTH card sides (front + back joined). */
// export const parseNidText = (rawText: string): ParsedNidFields => {
//   const text = toAsciiDigits(rawText);
//   const nidNumber = extractNidNumber(text);

//   return {
//     nidNumber,
//     nidType: nidNumber ? nidTypeOf(nidNumber) : null,
//     nameEn: extractNameEn(text),
//     nameBn: bengaliValueAfter(text, "নাম"),
//     fatherName: bengaliValueAfter(text, "পিতা"),
//     motherName: bengaliValueAfter(text, "মাতা"),
//     dateOfBirth: extractDateOfBirth(text),
//     bloodGroup: extractBloodGroup(text),
//     address: extractAddress(text),
//     birthPlace: bengaliValueAfter(text, "জন্মস্থান"),
//   };
// };

type NidType = "10" | "13" | "17";

export interface ParsedNidFields {
  nidNumber: string | null;
  nidType: NidType | null;
  nameEn: string | null;
  nameBn: string | null;
  fatherName: string | null;
  motherName: string | null;
  /** ISO date, YYYY-MM-DD */
  dateOfBirth: string | null;
  bloodGroup: string | null;
  address: string | null;
  birthPlace: string | null;
}

/**
 * Pure text -> fields parsing for Bangladesh NID cards (old and smart card).
 * No I/O, so it is easy to unit test and tune against real OCR output.
 */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export const toAsciiDigits = (value: string): string =>
  value.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

const MONTHS_EN: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const MONTHS_BN: Record<string, number> = {
  জানুয়ারি: 1,
  ফেব্রুয়ারি: 2,
  মার্চ: 3,
  এপ্রিল: 4,
  মে: 5,
  জুন: 6,
  জুলাই: 7,
  আগস্ট: 8,
  সেপ্টেম্বর: 9,
  অক্টোবর: 10,
  নভেম্বর: 11,
  ডিসেম্বর: 12,
};

const BN_LABELS = [
  "নাম",
  "পিতা",
  "মাতা",
  "স্বামী",
  "স্ত্রী",
  "ঠিকানা",
  "জন্মস্থান",
  "রক্তের গ্রুপ",
];

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const isValidDate = (y: number, m: number, d: number): boolean => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d &&
    y >= 1900 &&
    y <= new Date().getUTCFullYear()
  );
};

const toIso = (y: number, m: number, d: number): string | null =>
  isValidDate(y, m, d)
    ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    : null;

const cleanSpaces = (value: string): string =>
  value.replace(/\s+/g, " ").trim();

/** Reads a run of Bengali text starting at `from` (stops at Latin letters, digits, newline). */
// const readBengaliRun = (text: string, from: number): string => {
//   let out = "";
//   for (let i = from; i < text.length; i++) {
//     const ch = text[i] as string;
//     const code = ch.charCodeAt(0);
//     const isBengali = code >= 0x0980 && code <= 0x09ff;
//     if (
//       isBengali ||
//       code === 0x200c ||
//       code === 0x200d ||
//       ch === " " ||
//       ch === "."
//     )
//       out += ch;
//     else break;
//   }
//   // cut at the next label word if everything is on one line
//   for (const label of BN_LABELS) {
//     const idx = out.indexOf(label);
//     if (idx > 0) out = out.slice(0, idx);
//   }
//   return cleanSpaces(out.replace(/^[\s.:：]+/, "")).replace(/[\s.]+$/, "");
// };

// const bengaliValueAfter = (text: string, label: string): string | null => {
//   const idx = text.indexOf(label);

//   if (idx === -1)
//     return null;

//   let start = idx + label.length;

//   while (text[start] === " " || text[start] === ":" || text[start] === "：")
//     start++;

//   const value = readBengaliRun(text, start);

//   return value.length >= 2 ? value : null;
// };

const readBengaliRun = (text: string, from: number): string => {
  const rest = text.slice(from);
  const line = rest.split(/\r?\n/, 1)[0] ?? "";

  // Stop at the next field label, even if Tesseract puts
  // multiple fields on the same line.
  let end = line.length;

  for (const label of BN_LABELS) {
    const idx = line.indexOf(label);
    if (idx >= 0) end = Math.min(end, idx);
  }

  const value = line.slice(0, end);

  return cleanSpaces(
    value
      // biome-ignore lint/suspicious/noMisleadingCharacterClass: <explanation>
      .replace(/[^\u0980-\u09FF\u200C\u200D\s.,:：/-]/gu, " ")
      .replace(/^[\s.,:：/-]+/u, "")
      .replace(/[\s.,:：/-]+$/u, ""),
  );
};

const bengaliValueAfter = (text: string, label: string): string | null => {
  const normalized = text.replace(/\r\n?/g, "\n");
  const idx = normalized.indexOf(label);

  if (idx === -1) return null;

  let start = idx + label.length;

  // Permit spaces, punctuation, and newlines between label and value.
  while (start < normalized.length && /[\s:：-]/u.test(normalized[start]!)) {
    start++;
  }

  const value = readBengaliRun(normalized, start);

  return value.length >= 2 ? value : null;
};

/* ------------------------------------------------------------------ */
/* field extractors                                                    */
/* ------------------------------------------------------------------ */

const nidTypeOf = (digits: string): NidType | null =>
  digits.length === 10
    ? "10"
    : digits.length === 13
      ? "13"
      : digits.length === 17
        ? "17"
        : null;

/** Tesseract often confuses these inside number fields. */
const fixDigitLookalikes = (value: string): string =>
  value.replace(/[Oo]/g, "0").replace(/[Il|]/g, "1").replace(/S/g, "5");

export const extractNidNumber = (rawText: string): string | null => {
  const text = toAsciiDigits(rawText);
  const lines = text.split(/\r?\n/);

  // const labelPattern =
  //   /(?:\bNID\b|\b[1Il]D\b)\s*(?:NO\.?|N[O0]\.?|NUMBER)?\s*[:：#-]?\s*/i;

  // for (const line of lines) {
  //   const label = labelPattern.exec(line);

  //   if (!label) continue;

  //   // Only inspect text after the ID label on this line.
  //   const value = line.slice(label.index + label[0].length);
  //   const groups = value.match(/[0-9OoIl|S]+/g) ?? [];

  //   let digits = "";

  //   for (const group of groups) {
  //     digits += fixDigitLookalikes(group).replace(/\D/g, "");

  //     if (nidTypeOf(digits)) {
  //       return digits;
  //     }

  //     if (digits.length > 17) {
  //       break;
  //     }
  //   }

  //   // A label exists but its value is invalid. Don't guess another number.
  //   return null;
  // }

  // Every NID card carries a "National ID Card" header, which also matches the
  // "ID" label. The old code stopped at that first header line and returned
  // null, so the real "NID No." / "ID NO:" line further down was never read.
  // Now every label occurrence is tried, and "ID Card" headers are skipped.
  const labelPattern =
    /(?:\bNID\b|\b[1Il]D\b)(?!\s*Card)\s*(?:NO\.?|N[O0]\.?|NUMBER)?\s*[:：#-]?\s*/gi;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;

    for (const label of line.matchAll(labelPattern)) {
      // Include the next line when the label has no usable value.
      let value = line.slice((label.index ?? 0) + label[0].length);

      if (!/[0-9০-৯]/u.test(value) && i + 1 < lines.length) {
        value += " " + lines[i + 1]!;
      }

      // Only tokens holding at least one real digit count, so words such as
      // "Of" or "Blood" are not read as 0/1 look-alikes.
      const groups = (value.match(/[0-9OoIl|S০-৯]+/gu) ?? []).filter((g) =>
        /[0-9০-৯]/u.test(g),
      );

      let digits = "";
      let best: string | null = null;

      for (const [index, group] of groups.entries()) {
        digits += fixDigitLookalikes(toAsciiDigits(group)).replace(/\D/g, "");

        if (digits.length > 17) break;

        if (nidTypeOf(digits)) {
          // A single unbroken run is the number; do not append stray digits.
          if (index === 0) return digits;
          // Number split by spaces: keep the longest valid length.
          best = digits;
        }
      }

      if (best) return best;
      // This label had no valid number; keep looking at the other labels.
    }
  }

  // Fallback when no label line yielded a valid number.
  const runs = text.match(/(?<!\d)\d(?:[ \t]?\d){9,16}(?!\d)/g) ?? [];

  const candidates = runs
    .map((run) => run.replace(/\D/g, ""))
    .filter((digits) => nidTypeOf(digits) !== null);

  return candidates.sort((a, b) => b.length - a.length)[0] ?? null;
};

export const extractDateOfBirth = (rawText: string): string | null => {
  const text = toAsciiDigits(rawText);

  // Prefer the text after the "Date of Birth" label, otherwise the whole text.
  const label = text.match(/Date\s*of\s*B\w*|জন্ম\s*তারিখ|জন্ম/i);
  const scopes =
    label?.index !== undefined ? [text.slice(label.index), text] : [text];

  const monthNames = Object.keys(MONTHS_BN).join("|");
  const named = new RegExp(
    `(\\d{1,2})\\s*[-/ ]?\\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?\\s*[,\\-]?\\s*(\\d{4})|(\\d{1,2})\\s*(${monthNames})\\s*(\\d{4})`,
    "i",
  );
  const dmy = /(\d{1,2})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{4})/;
  const ymd = /(\d{4})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{1,2})/;

  for (const scope of scopes) {
    const n = scope.match(named);
    if (n) {
      const day = Number(n[1] ?? n[4]);
      const year = Number(n[3] ?? n[6]);
      const month = n[2]
        ? MONTHS_EN[n[2].toLowerCase().slice(0, 3)]
        : MONTHS_BN[n[5] as string];
      const iso = month ? toIso(year, month, day) : null;
      if (iso) return iso;
    }
    const a = scope.match(dmy);
    if (a) {
      const iso = toIso(Number(a[3]), Number(a[2]), Number(a[1]));
      if (iso) return iso;
    }
    const b = scope.match(ymd);
    if (b) {
      const iso = toIso(Number(b[1]), Number(b[2]), Number(b[3]));
      if (iso) return iso;
    }
  }
  return null;
};

export const extractNameEn = (text: string): string | null => {
  // first "Name" that is not part of "Father's Name" / "Mother's Name" / "Husband's Name"
  const re =
    /(?<!Father'?s?\s)(?<!Mother'?s?\s)(?<!Husband'?s?\s)\bName\b\s*[:-]?\s*/gi;
  for (const match of text.matchAll(re)) {
    const rest = text.slice((match.index ?? 0) + match[0].length);
    const line = rest.split(/\r?\n/)[0] ?? "";
    // stop at Bengali text or the next English label
    // cut at the first non-ASCII char (Bengali text), then at the next English label.
    // NB: no `i` flag on the \P{ASCII} part: with /iu it also matches "K" (Kelvin sign case-folding).
    const ascii = line.split(/\P{ASCII}/u)[0] ?? "";
    const cut = ascii.split(/\b(?:Father|Mother|Date|NID|ID\s*NO)\b/i)[0] ?? "";
    const name = cleanSpaces(cut.replace(/[^A-Za-z .'-]/g, " "));
    if (name.replace(/[^A-Za-z]/g, "").length >= 3) return name.toUpperCase();
  }
  return null;
};

export const extractBloodGroup = (text: string): string | null => {
  const m = text.match(
    /Blood\s*Group\s*[:-]?\s*(AB|A|B|O)\s*(?:\(\s*)?(\+|-|–|positive|negative)?/i,
  );

  if (!m) return null;

  const group = (m[1] as string).toUpperCase();
  const sign = m[2]?.toLowerCase();

  if (!sign) return group;

  return group + (sign === "+" || sign === "positive" ? "+" : "-");
};

export const extractAddress = (text: string): string | null => {
  const idx = text.indexOf("ঠিকানা");

  if (idx === -1) return null;

  let chunk = text.slice(idx + "ঠিকানা".length, idx + 260);

  const stop = chunk.search(
    /রক্তের|Blood|জন্মস্থান|Place of Birth|প্রদানের|Date of|মুদ্রণ/i,
  );

  if (stop > 0) chunk = chunk.slice(0, stop);

  const value = cleanSpaces(chunk.replace(/^[\s:：]+/, ""));

  return value.length >= 5 ? value : null;
};

/* ------------------------------------------------------------------ */
/* public API                                                          */
/* ------------------------------------------------------------------ */

/** Parses the text of ONE or BOTH card sides (front + back joined). */
export const parseNidText = (rawText: string): ParsedNidFields => {
  const text = toAsciiDigits(rawText);
  const nidNumber = extractNidNumber(text);

  return {
    nidNumber,
    nidType: nidNumber ? nidTypeOf(nidNumber) : null,
    nameEn: extractNameEn(text),
    nameBn: bengaliValueAfter(text, "নাম"),
    fatherName: bengaliValueAfter(text, "পিতা"),
    motherName: bengaliValueAfter(text, "মাতা"),
    dateOfBirth: extractDateOfBirth(text),
    bloodGroup: extractBloodGroup(text),
    address: extractAddress(text),
    birthPlace: bengaliValueAfter(text, "জন্মস্থান"),
  };
};
