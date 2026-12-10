export enum NomineeRelations {
    FATHER = "FATHER",
    MOTHER = "MOTHER",
    HUSBAND = "HUSBAND",
    WIFE = "WIFE",
    SON = "SON",
    DAUGHTER = "DAUGHTER",
}

export enum NomineeDocuments {
    NID = "NID",
    PASSPORT = "PASSPORT",
    DRIVING_LICENSE = "DRIVING_LICENSE",
}

export interface NomineeInformationPayload {
    name: string;
    dateOfBirth: string;
    relation: NomineeRelations;
    documentType: NomineeDocuments;
    documentNumber: string;

    nomineeImage: File;
    frontDocumentImage: File;
    backDocumentImage: File;

    area: string;
    country: string;
    division: string;
    district: string;
    postOffice: string;
    postalCode: string;
}