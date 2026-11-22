export enum Services {
    SMS_BANKING = "SMS_BANKING",
    DEBIT_CARD = "DEBIT_CARD",
    CHEQUE_BOOK = "CHEQUE_BOOK",
    E_STATEMENT = "E_STATEMENT",
}

export interface AccountInformationPayload {
    services: Services[];
    debitCardName?: string;
    usaCitizen: boolean;
    beenInPublicFunctions: boolean;
    beenHighOfficial: boolean;
    relativeInPublicFunctions: boolean;
    relativeHighOfficial: boolean;
}