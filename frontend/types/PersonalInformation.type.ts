
export enum MaritalStatus {
    SINGLE = "SINGLE",
    MARRIED = "MARRIED",
    DIVORCED = "DIVORCED",
}

export enum Gender {
    MALE = "MALE",
    FEMALE = "FEMALE",
}

export enum Religion {
    ISLAM = "ISLAM",
    HINDUISM = "HINDUISM",
    CHRISTIANITY = "CHRISTIANITY",
    BUDDHISM = "BUDDHISM",
    OTHERS = "OTHERS",
}

export enum Profession {
    JOB = "JOB",
    BUSINESS = "BUSINESS",
}

export enum ProfessionType {
    GOVERNMENT_EMPLOYEE = "GOVERNMENT_EMPLOYEE",
    PRIVATE_EMPLOYEE = "PRIVATE_EMPLOYEE",
    SELF_EMPLOYED = "SELF_EMPLOYED",
    SOLE_PROPRIETOR = "SOLE_PROPRIETOR",
    PARTNERSHIP = "PARTNERSHIP",
    LIMITED_COMPANY = "LIMITED_COMPANY",
    FREELANCER = "FREELANCER",
}

export enum Nationality {
    BANGLADESHI = "BANGLADESHI",
    INDIAN = "INDIAN",
    PAKISTANI = "PAKISTANI",
    AMERICAN = "AMERICAN",
    BRITISH = "BRITISH",
    CANADIAN = "CANADIAN",
    AUSTRALIAN = "AUSTRALIAN",
    EUROPEAN = "EUROPEAN",
    OTHER = "OTHER",
}

export enum ResidentialStatus {
    RESIDENT = "RESIDENT",
    TEMPORARY = "TEMPORARY",
    STUDENT_PERMIT = "STUDENT_PERMIT",
    WORK_PERMIT = "WORK_PERMIT",
}

export interface SubmitPersonalInformationPayload {
    nameBn: string;
    fatherName: string;
    motherName: string;
    maritalStatus: MaritalStatus;
    spouseName?: string;
    gender: Gender;
    religion: Religion;
    email: string;
    profession: Profession;
    professionType: ProfessionType;
    organizationName: string;
    sourceOfFund: string;
    monthlyIncome: string;
    nationality: Nationality;
    residentialStatus: ResidentialStatus;
    eTin?: string;
}
