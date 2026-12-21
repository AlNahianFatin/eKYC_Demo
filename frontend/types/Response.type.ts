export type TMeta = {
    page: number;
    limit: number;
    total?: number;
};

export const CustomCode = {
    RESUME_EXISTING_APPLICATION: "RESUME_EXISTING_APPLICATION",
    MAX_APPLICATIONS_REACHED: "MAX_APPLICATIONS_REACHED",
    MAX_LIMIT_REACHED: "MAX_LIMIT_REACHED",
    SECOND_APPLICATION_REQUIRES_DIFFERENT_PRODUCT:
        "SECOND_APPLICATION_REQUIRES_DIFFERENT_PRODUCT",
    MAX_ACCOUNTS_REACHED: "MAX_ACCOUNTS_REACHED"
} as const;

export type CustomCode =
    (typeof CustomCode)[keyof typeof CustomCode];

export type TResponseData<T> = {
    success: boolean;
    statusCode: number;
    customCode?: CustomCode;
    message: string;
    data: T;
    meta?: TMeta;
};