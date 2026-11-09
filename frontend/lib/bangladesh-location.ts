
import postcodeData from "@/data/bangladesh-postcodes.json";

// ======================================================
// TYPES
// ======================================================

export interface BangladeshPostcodeEntry {
    bn: {
        division: string;
        district: string;
        thana: string;
        suboffice: string;
        postcode: string;
    };
    en: {
        division: string;
        district: string;
        thana: string;
        suboffice: string;
        postcode: number;
    };
}

export interface PostOfficeOption {
    id: string;
    name: string;
    thana: string;
    postalCode: string;
}

export type BangladeshDivision =
    | "Dhaka"
    | "Chittagong"
    | "Rajshahi"
    | "Khulna"
    | "Barisal"
    | "Sylhet"
    | "Rangpur"
    | "Mymensingh";

export type Country = "Bangladesh";

// ======================================================
// CONSTANTS
// ======================================================

export const COUNTRY: Country = "Bangladesh";

export const DIVISIONS: BangladeshDivision[] = [
    "Dhaka",
    "Chittagong",
    "Rajshahi",
    "Khulna",
    "Barisal",
    "Sylhet",
    "Rangpur",
    "Mymensingh",
];

// ======================================================
// POSTCODE DATA
// ======================================================

const POSTCODE_RECORDS = Object.values(
    postcodeData as Record<string, BangladeshPostcodeEntry>
);

// ======================================================
// HELPER FUNCTIONS
// ======================================================

const uniqueSorted = (values: string[]): string[] =>
    [...new Set(values.filter(Boolean))].sort((a, b) =>
        a.localeCompare(b)
    );

// Get all districts belonging to a division.
export const getDistricts = (
    division: BangladeshDivision | ""
): string[] => {
    if (!division) return [];

    return uniqueSorted(
        POSTCODE_RECORDS
            .filter(
                (item) =>
                    item.en.division.toLowerCase() ===
                    division.toLowerCase()
            )
            .map((item) => item.en.district)
    );
};

// Get all post offices belonging to a district.
export const getPostOffices = (
    division: BangladeshDivision | "",
    district: string
): PostOfficeOption[] => {
    if (!division || !district) return [];

    const records = POSTCODE_RECORDS.filter(
        (item) =>
            item.en.division.toLowerCase() ===
            division.toLowerCase() &&
            item.en.district.toLowerCase() ===
            district.toLowerCase()
    );

    const uniqueOffices = new Map<string, PostOfficeOption>();

    records.forEach((item) => {
        const postalCode = String(item.en.postcode).padStart(4, "0");

        const office: PostOfficeOption = {
            id: postalCode,
            name: item.en.suboffice,
            thana: item.en.thana,
            postalCode,
        };

        // Keep separate records when the postal code differs.
        const key = `${office.postalCode}-${office.name}-${office.thana}`;

        if (!uniqueOffices.has(key)) {
            uniqueOffices.set(key, office);
        }
    });

    return [...uniqueOffices.values()].sort((a, b) =>
        a.name.localeCompare(b.name)
    );
};

// Find a post office by its postal code.
export const getPostOfficeByPostalCode = (
    postalCode: string
): PostOfficeOption | undefined => {
    return POSTCODE_RECORDS
        .map((item) => ({
            id: String(item.en.postcode).padStart(4, "0"),
            name: item.en.suboffice,
            thana: item.en.thana,
            postalCode: String(item.en.postcode).padStart(4, "0"),
        }))
        .find((item) => item.postalCode === postalCode);
};
