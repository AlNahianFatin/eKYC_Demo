"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Field,
    FieldError,
    FieldLabel,
    FieldLegend,
} from "@/components/ui/field";
import {
    RadioGroup,
    RadioGroupItem,
} from "@/components/ui/radio-group";
import { CustomButton } from "../CustomButton";
import {
    type PersonalInformationFormValues,
    type PersonalInformationErrors,
    SubmitPersonalInformationValidationSchema,
} from "@/validations/personalInformationValidation"
import { type Gender, MaritalStatus, type Nationality, type Profession, type ProfessionType, type Religion, type ResidentialStatus, type SubmitPersonalInformationPayload } from "@/types/PersonalInformation.type";
import { submitPersonalInformationAction } from "@/app/_actions/PersonalInformationAction";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { FaChevronDown } from "react-icons/fa";
import { getMyDataAction } from "@/app/_actions/MyData";

type FormData = {
    [K in keyof PersonalInformationFormValues]: string;
};

type DropdownOption<T extends string = string> = {
    label: string;
    value: T;
};

const MARITAL_STATUS_OPTIONS: DropdownOption[] = [
    { label: "SINGLE", value: "SINGLE" },
    { label: "MARRIED", value: "MARRIED" },
    { label: "DIVORCED", value: "DIVORCED" },
];

const GENDER_OPTIONS: DropdownOption[] = [
    { label: "MALE", value: "MALE" },
    { label: "FEMALE", value: "FEMALE" },
];

const RELIGION_OPTIONS: DropdownOption[] = [
    { label: "ISLAM", value: "ISLAM" },
    { label: "HINDUISM", value: "HINDUISM" },
    { label: "CHRISTIANITY", value: "CHRISTIANITY" },
    { label: "BUDDHISM", value: "BUDDHISM" },
    { label: "OTHERS", value: "OTHERS" },
];

const NATIONALITY_OPTIONS: DropdownOption[] = [
    { label: "BANGLADESHI", value: "BANGLADESHI" },
    { label: "INDIAN", value: "INDIAN" },
    { label: "PAKISTANI", value: "PAKISTANI" },
    { label: "AMERICAN", value: "AMERICAN" },
    { label: "BRITISH", value: "BRITISH" },
    { label: "CANADIAN", value: "CANADIAN" },
    { label: "AUSTRALIAN", value: "AUSTRALIAN" },
    { label: "EUROPEAN", value: "EUROPEAN" },
    { label: "OTHER", value: "OTHER" },
];

const RESIDENTIAL_STATUS_OPTIONS: DropdownOption[] = [
    { label: "RESIDENT", value: "RESIDENT" },
    { label: "WORK PERMIT", value: "WORK_PERMIT" },
    { label: "TEMPORARY", value: "TEMPORARY" },
    { label: "STUDENT PERMIT", value: "STUDENT_PERMIT" },
];

const PROFESSION_TYPE_OPTIONS: Record<
    "JOB" | "BUSINESS",
    DropdownOption[]
> = {
    JOB: [
        { label: "GOVERNMENT EMPLOYEE", value: "GOVERNMENT_EMPLOYEE" },
        { label: "PRIVATE EMPLOYEE", value: "PRIVATE_EMPLOYEE" },
        { label: "SELF EMPLOYED", value: "SELF_EMPLOYED" },
    ],

    BUSINESS: [
        { label: "SOLE PROPRIETORSHIP", value: "SOLE_PROPRIETOR" },
        { label: "PARTNERSHIP", value: "PARTNERSHIP" },
        { label: "LIMITED COMPANY", value: "LIMITED_COMPANY" },
        { label: "FREELANCER", value: "FREELANCER" },
    ],
};

const INITIAL_ERRORS: PersonalInformationErrors = {};

const dropdownButtonClass = (
    isSelected: boolean,
    isError: boolean
) =>
    `w-full cursor-pointer justify-between border ${isSelected
        ? "border-emerald-700"
        : isError
            ? "border-red-700"
            : "border-input"
    } focus:border-gray-500
        focus:ring-2 focus:ring-gray-500/20
        data-[popup-open]:border-gray-500`;

interface DropdownFieldProps {
    id: string;
    label: string;
    value: string;
    options: DropdownOption[];
    placeholder?: string;
    disabled?: boolean;
    error?: string;
    onChange: (value: string) => void;
}

function DropdownField({
    id,
    label,
    value,
    options,
    placeholder = `Choose ${label.toLowerCase()}`,
    disabled = false,
    error,
    onChange,
}: DropdownFieldProps) {
    const selectedOption = options.find(
        (option) => option.value === value
    );

    return (
        <Field>
            <FieldLabel htmlFor={id}>
                {label}
            </FieldLabel>

            <DropdownMenu>
                <DropdownMenuTrigger
                    disabled={disabled}
                    render={
                        <Button
                            id={id}
                            type="button"
                            variant="outline"
                            disabled={disabled}
                            aria-invalid={Boolean(error)}
                            className={dropdownButtonClass(
                                Boolean(selectedOption),
                                Boolean(error)
                            )}
                        >
                            <span className="truncate">
                                {selectedOption?.label ?? placeholder}
                            </span>

                            <FaChevronDown className="ml-2 size-3 shrink-0" />
                        </Button>
                    }
                />

                <DropdownMenuContent
                    align="start"
                    className="max-h-60 w-64 overflow-y-auto"
                >
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            {
                                label.endsWith("s") ?
                                    `Available ${label.toLowerCase()}es` :
                                    label.endsWith("y") ?
                                        `Available ${label.replace("y", "ies")}` :
                                        `Available ${label.toLowerCase()}s`
                            }
                        </DropdownMenuLabel>

                        {options.length > 0 ? (
                            options.map((option) => (
                                <DropdownMenuItem
                                    key={option.value}
                                    onClick={() => onChange(option.value)}
                                    className={
                                        value === option.value
                                            ? "bg-accent font-medium"
                                            : ""
                                    }
                                >
                                    {option.label}
                                </DropdownMenuItem>
                            ))
                        ) : (
                            <DropdownMenuItem disabled>
                                No options available
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {error && <FieldError>{error}</FieldError>}
        </Field>
    );
}


interface RowWiseComponentProps {
    firstId: string;
    firstLabel: string;
    firstPlaceholder: string;
    firstValue: string;
    firstDisabled?: boolean;
    firstError?: string;
    firstOnChange?: (value: string) => void;

    secondId: string;
    secondLabel: string;
    secondPlaceholder: string;
    secondValue: string;
    secondDisabled?: boolean;
    secondError?: string;
    secondOnChange?: (value: string) => void;
}

function RowWiseComponent({
    firstId,
    firstLabel,
    firstPlaceholder,
    firstValue,
    firstDisabled = false,
    firstError,
    firstOnChange,

    secondId,
    secondLabel,
    secondPlaceholder,
    secondValue,
    secondDisabled = false,
    secondError,
    secondOnChange,
}: RowWiseComponentProps) {
    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field>
                <FieldLabel htmlFor={firstId}>
                    {firstLabel}
                </FieldLabel>

                <Input
                    id={firstId}
                    placeholder={firstPlaceholder}
                    value={firstValue}
                    disabled={firstDisabled}
                    aria-invalid={Boolean(firstError)}
                    onChange={(event) =>
                        firstOnChange?.(event.target.value)
                    }
                />

                {firstError && (
                    <FieldError>{firstError}</FieldError>
                )}
            </Field>

            <Field>
                <FieldLabel htmlFor={secondId}>
                    {secondLabel}
                </FieldLabel>

                {/* <Input
                    id={secondId}
                    placeholder={secondPlaceholder}
                    value={secondValue}
                    disabled={secondDisabled}
                    aria-invalid={Boolean(secondError)}
                    onChange={(event) =>
                        secondOnChange?.(event.target.value)
                    }
                /> */}

                {
                    secondId === "monthlyIncome" &&
                    <Input
                        type="number"
                        id={secondId}
                        placeholder={secondPlaceholder}
                        value={secondValue}
                        disabled={secondDisabled}
                        aria-invalid={Boolean(secondError)}
                        onChange={(event) =>
                            secondOnChange?.(event.target.value)
                        }
                    />
                }

                {
                    secondId !== "monthlyIncome" &&
                    <Input
                        id={secondId}
                        placeholder={secondPlaceholder}
                        value={secondValue}
                        disabled={secondDisabled}
                        aria-invalid={Boolean(secondError)}
                        onChange={(event) =>
                            secondOnChange?.(event.target.value)
                        }
                    />
                }

                {secondError && (
                    <FieldError>{secondError}</FieldError>
                )}
            </Field>
        </div>
    );
}

interface PersonalInformationFormProps {
    nidNameEn: string;
    nidDateOfBirth: string;
    nidNumber: string;
    contactNumber: string;
}

export function PersonalInformationForm({
    nidNameEn = "",
    nidDateOfBirth = "",
    nidNumber = "",
    contactNumber = "",
}: PersonalInformationFormProps) {
    const INITIAL_DATA: FormData = {
        nameBn: "",
        fatherName: "",
        motherName: "",

        maritalStatus: "",
        spouseName: "",

        gender: "",
        religion: "",
        email: "",

        profession: "",
        professionType: "",

        organizationName: "",
        sourceOfFund: "",
        monthlyIncome: "",

        nationality: "BANGLADESHI",
        residentialStatus: "",
        eTin: "",
    };

    const router = useRouter();

    const [formData, setFormData] =
        useState<FormData>(INITIAL_DATA);

    const [errors, setErrors] =
        useState<PersonalInformationErrors>(INITIAL_ERRORS);

    const [hasSubmitted, setHasSubmitted] = useState(false);

    const [isInitializing, setIsInitializing] = useState(true);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const result = await getMyDataAction();

                if (!isMounted || !result.success)
                    return;

                const data = result.success ? result.data : null;

                // No existing nominee record: keep all fields at their defaults.
                if (!data) {
                    setFormData({
                        nameBn: "",
                        fatherName: "",
                        motherName: "",
                        maritalStatus: "",
                        spouseName: "",
                        gender: "",
                        religion: "",
                        email: "",
                        profession: "",
                        professionType: "",
                        organizationName: "",
                        sourceOfFund: "",
                        monthlyIncome: "",
                        nationality: "",
                        residentialStatus: "",
                        eTin: "",
                    });

                    return;
                }

                setFormData({
                    nameBn: data.nameBn || "",
                    fatherName: data.fatherName || "",
                    motherName: data.motherName || "",
                    maritalStatus: data.maritalStatus || "",
                    spouseName: data.spouseName || "",
                    gender: data.gender || "",
                    religion: data.religion || "",
                    email: data.email || "",
                    profession: data.profession || "",
                    professionType: data.professionType || "",
                    organizationName: data.organizationName || "",
                    sourceOfFund: data.sourceOfFund || "",
                    monthlyIncome: data.monthlyIncome || "",
                    nationality: data.nationality || "",
                    residentialStatus: data.residentialStatus || "",
                    eTin: data.eTin?.toString() || "",
                });
            } catch (error) {
                console.error(
                    "Failed to retrieve existing personal information:",
                    error,
                );
            } finally {
                if (isMounted) {
                    setIsInitializing(false);
                }
            }
        };

        fetchData();

        return () => {
            isMounted = false;
        };
    }, []);

    const validateForm = (formData: FormData): boolean => {
        const result = SubmitPersonalInformationValidationSchema.safeParse(formData);

        if (result.success) {
            setErrors({});
            return true;
        }

        const nextErrors: PersonalInformationErrors = {};

        result.error.issues.forEach((issue) => {
            const field = issue.path[0] as keyof PersonalInformationFormValues;

            if (field && !nextErrors[field]) {
                nextErrors[field] = issue.message;
            }
        });

        setErrors(nextErrors);
        return false;
    };

    const handleChange = <K extends keyof FormData>(
        field: K,
        value: FormData[K]
    ) => {
        const nextData = {
            ...formData,
            [field]: value,
        };

        setFormData(nextData);

        if (hasSubmitted) {
            validateForm(nextData);
        }
    };

    const handleProfessionChange = (value: string) => {
        const nextData: FormData = {
            ...formData,
            profession: value,
            professionType: "",
        };

        setFormData(nextData);

        if (hasSubmitted) {
            validateForm(nextData);
        }
    };

    const professionTypeOptions = useMemo(() => {
        if (
            formData.profession !== "JOB" &&
            formData.profession !== "BUSINESS"
        ) {
            return [];
        }

        return PROFESSION_TYPE_OPTIONS[formData.profession];
    }, [formData.profession]);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        // if (initializing) return;

        setHasSubmitted(true);

        if (!validateForm(formData)) {
            toast.error("Please correct the highlighted fields.");
            return;
        }

        setLoading(true);

        try {
            const payload: SubmitPersonalInformationPayload = {
                nameBn: formData.nameBn.trim(),
                fatherName: formData.fatherName.trim(),
                motherName: formData.motherName.trim(),

                maritalStatus: formData.maritalStatus as MaritalStatus,

                ...(formData.maritalStatus === MaritalStatus.MARRIED && {
                    spouseName: formData.spouseName.trim(),
                }),

                gender: formData.gender as Gender,
                religion: formData.religion as Religion,
                email: formData.email.trim(),

                profession: formData.profession as Profession,
                professionType: formData.professionType as ProfessionType,

                organizationName: formData.organizationName.trim(),
                sourceOfFund: formData.sourceOfFund.trim(),
                monthlyIncome: formData.monthlyIncome,

                nationality: formData.nationality as Nationality,
                residentialStatus: formData.residentialStatus as ResidentialStatus,
                eTin: formData.eTin
            };

            const result = await submitPersonalInformationAction(payload);

            if (!result.success) {
                toast.error(
                    result.message ||
                    "Failed to submit personal information."
                );
                return;
            }

            toast.success(
                result.message ||
                "Personal information submitted successfully."
            );

            router.push("/account-information");
        }
        catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again later.";

            toast.error(message);
        }
        finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
        >
            {/* APPLICANT NAME */}

            <RowWiseComponent
                firstId="nidNameEn"
                firstLabel="Applicant's Name (English)"
                firstPlaceholder="Applicant's English name not found"
                firstValue={nidNameEn}
                firstDisabled
                secondId="nameBn"
                secondLabel="Applicant's Name (Bangla)"
                secondPlaceholder="Enter your name in Bangla"
                secondValue={formData.nameBn}
                secondOnChange={(value) =>
                    handleChange("nameBn", value)
                }
                secondError={errors.nameBn}
            />

            {/* NID INFORMATION */}

            <RowWiseComponent
                firstId="nidDateOfBirth"
                firstLabel="Date of Birth"
                firstPlaceholder="Date of birth not found"
                firstValue={new Date(nidDateOfBirth).toLocaleDateString()}
                firstDisabled
                secondId="nidNumber"
                secondLabel="NID Card Number"
                secondPlaceholder="NID number not found"
                secondValue={nidNumber}
                secondDisabled
            />

            {/* FATHER AND MOTHER */}

            <RowWiseComponent
                firstId="fatherName"
                firstLabel="Father's Name"
                firstPlaceholder="Enter father's name"
                firstValue={formData.fatherName}
                firstOnChange={(value) =>
                    handleChange("fatherName", value)
                }
                firstError={errors.fatherName}
                secondId="motherName"
                secondLabel="Mother's Name"
                secondPlaceholder="Enter mother's name"
                secondValue={formData.motherName}
                secondOnChange={(value) =>
                    handleChange("motherName", value)
                }
                secondError={errors.motherName}
            />

            {/* MARITAL STATUS AND SPOUSE */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DropdownField
                    id="maritalStatus"
                    label="Marital Status"
                    value={formData.maritalStatus}
                    options={MARITAL_STATUS_OPTIONS}
                    error={errors.maritalStatus}
                    onChange={(value) => {
                        const nextData: FormData = {
                            ...formData,
                            maritalStatus: value,
                            spouseName:
                                value === "MARRIED"
                                    ? formData.spouseName
                                    : "",
                        };

                        setFormData(nextData);

                        if (hasSubmitted) {
                            validateForm(nextData);
                        }
                    }}
                />

                {formData.maritalStatus === "MARRIED" && (
                    <Field data-invalid={Boolean(errors.spouseName)}>
                        <FieldLabel htmlFor="spouseName">
                            Spouse Name
                        </FieldLabel>

                        <Input
                            id="spouseName"
                            placeholder="Enter spouse name"
                            value={formData.spouseName}
                            aria-invalid={Boolean(errors.spouseName)}
                            onChange={(event) =>
                                handleChange(
                                    "spouseName",
                                    event.target.value
                                )
                            }
                        />

                        {errors.spouseName && (
                            <FieldError>
                                {errors.spouseName}
                            </FieldError>
                        )}
                    </Field>
                )}
            </div>

            {/* GENDER AND RELIGION */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DropdownField
                    id="gender"
                    label="Gender"
                    value={formData.gender}
                    options={GENDER_OPTIONS}
                    error={errors.gender}
                    onChange={(value) =>
                        handleChange("gender", value)
                    }
                />

                <DropdownField
                    id="religion"
                    label="Religion"
                    value={formData.religion}
                    options={RELIGION_OPTIONS}
                    error={errors.religion}
                    onChange={(value) =>
                        handleChange("religion", value)
                    }
                />
            </div>

            <RowWiseComponent
                firstId="contactNumber"
                firstLabel="Contact Number"
                firstPlaceholder="Applicant's contact number"
                firstValue={contactNumber}
                firstDisabled
                secondId="email"
                secondLabel="Email Address"
                secondPlaceholder="Enter your email address"
                secondValue={formData.email}
                secondOnChange={(value) =>
                    handleChange("email", value)
                }
                secondError={errors.email}
            />

            {/* PROFESSION */}

            <Field className={`rounded-lg ${errors.profession
                ? "p-5 border-2 border-dashed border-red-500"
                : ""
                }`}>
                <FieldLegend variant="legend">Profession</FieldLegend>

                <RadioGroup
                    value={formData.profession}
                    onValueChange={handleProfessionChange}
                    className="flex flex-wrap gap-6 justify-around"
                >
                    <div className="flex justify-center items-center gap-2">
                        <RadioGroupItem
                            value="JOB"
                            id="profession-job"
                        />
                        <Label htmlFor="profession-job">
                            Job
                        </Label>
                    </div>

                    <div className="flex items-center gap-2">
                        <RadioGroupItem
                            value="BUSINESS"
                            id="profession-business"
                        />
                        <Label htmlFor="profession-business">
                            Business
                        </Label>
                    </div>
                </RadioGroup>

                {errors.profession && (
                    <FieldError>{errors.profession}</FieldError>
                )}
            </Field>

            {/* PROFESSION TYPE */}

            <DropdownField
                id="professionType"
                label="Profession Type"
                value={formData.professionType}
                options={professionTypeOptions}
                placeholder={
                    formData.profession
                        ? "Select profession type"
                        : "Select profession first"
                }
                disabled={!formData.profession}
                error={errors.professionType}
                onChange={(value) =>
                    handleChange("professionType", value)
                }
            />

            {/* ORGANIZATION AND MONTHLY INCOME */}

            <RowWiseComponent
                firstId="organizationName"
                firstLabel="Organization / Business Name"
                firstPlaceholder="Enter organization name"
                firstValue={formData.organizationName}
                firstOnChange={(value) =>
                    handleChange("organizationName", value)
                }
                firstError={errors.organizationName}
                secondId="monthlyIncome"
                secondLabel="Monthly Income"
                secondPlaceholder="Enter monthly income"
                secondValue={formData.monthlyIncome}
                secondOnChange={(value) =>
                    handleChange("monthlyIncome", value)
                }
                secondError={errors.monthlyIncome}
            />

            {/* SOURCE OF FUND */}

            <Field>
                <FieldLabel htmlFor="sourceOfFund">
                    Source of Fund{" "}
                    <span className="text-muted-foreground">(if any)</span>
                </FieldLabel>

                <Input
                    id="sourceOfFund"
                    placeholder="Enter source of fund"
                    value={formData.sourceOfFund}
                    aria-invalid={Boolean(errors.sourceOfFund)}
                    onChange={(event) =>
                        handleChange("sourceOfFund", event.target.value)
                    }
                />

                {errors.sourceOfFund && (
                    <FieldError>{errors.sourceOfFund}</FieldError>
                )}
            </Field>

            {/* NATIONALITY AND RESIDENTIAL STATUS */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DropdownField
                    id="nationality"
                    label="Nationality"
                    value={formData.nationality}
                    options={NATIONALITY_OPTIONS}
                    error={errors.nationality}
                    onChange={(value) =>
                        handleChange("nationality", value)
                    }
                />

                <DropdownField
                    id="residentialStatus"
                    label="Residential Status"
                    value={formData.residentialStatus}
                    options={RESIDENTIAL_STATUS_OPTIONS}
                    error={errors.residentialStatus}
                    onChange={(value) =>
                        handleChange("residentialStatus", value)
                    }
                />
            </div>

            {/* E-TIN */}

            <Field data-invalid={Boolean(errors.eTin)}>
                <FieldLabel htmlFor="eTin">
                    e-TIN Number{" "}
                    <span className="text-muted-foreground">(if any)</span>
                </FieldLabel>

                <Input
                    id="eTin"
                    placeholder="Enter e-TIN number"
                    value={formData.eTin}
                    aria-invalid={Boolean(errors.eTin)}
                    onChange={(event) =>
                        handleChange("eTin", event.target.value)
                    }
                />

                {errors.eTin && (
                    <FieldError>{errors.eTin}</FieldError>
                )}
            </Field>

            {/* SUBMIT */}

            <div className="mt-5 flex justify-center">
                <CustomButton
                    disabled={isInitializing || loading}
                    className="px-8 py-4 text-lg"
                    preChildren={
                        (isInitializing || loading) && (
                            <AiOutlineLoading3Quarters className="mr-3 size-5 animate-spin" />
                        )
                    }
                    text={
                        isInitializing
                            ? "Loading..."
                            : loading
                                ? "Proceeding..."
                                : "Proceed"}
                />
            </div>
        </form>
    );
}
