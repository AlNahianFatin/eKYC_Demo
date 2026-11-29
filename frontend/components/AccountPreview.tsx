"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
    RadioGroup,
    RadioGroupItem,
} from "@/components/ui/radio-group";
import { type ApplicationPreviewData, confirmMyApplicationAction, getMyApplicationDataAction } from "@/app/_actions/AccountPreviewAction";
import { FaFileImage } from "react-icons/fa";
import Loading from "@/app/loading";
import { FiAlertCircle } from "react-icons/fi";
import { LuUserRound } from "react-icons/lu";
import { CustomButton } from "./CustomButton";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "sonner";
import { useRouter } from "next/navigation";


interface ApplicationPreviewProps {
    initialData?: ApplicationPreviewData;
}

const services = [
    { value: "SMS_BANKING", label: "SMS Banking" },
    { value: "DEBIT_CARD", label: "Debit Card" },
    { value: "CHEQUE_BOOK", label: "Cheque Book" },
    { value: "E_STATEMENT", label: "E-Statement" },
];

const assessmentQuestions = [
    {
        key: "beenInPublicFunctions",
        label:
            "Are you currently or have you ever been involved in prominent public functions (for example Head of State or of government, senior politician, senior government, judicial or military official, senior executive of state owned corporations, important political party officials) in a foreign country?",
    },
    {
        key: "beenHighOfficial",
        label:
            "Are you currently or have you ever been Chief or High Official of any international organization (for example member of senior management, i.e. director, deputy director and member of the boards or equivalent functions)?",
    },
    {
        key: "relativeInPublicFunctions",
        label:
            "Are any of your close family members or close associate currently or have ever been involved in prominent public functions (for example Head of State or of government / senior politician / senior government / judicial or military official / senior executive of state owned corporations / important political party officials) in a foreign country?",
    },
    {
        key: "relativeHighOfficial",
        label:
            "Are any of your family members or close associate currently or have ever been Chief or High Official of any international organization (for example member of senior management, i.e. director, deputy director and member of the boards or equivalent functions)?",
    },
] as const;

type AssessmentKey = (typeof assessmentQuestions)[number]["key"];

function formatValue(value: unknown): string {
    if (value === null || value === undefined || value === "") {
        return "Not provided";
    }

    return String(value);
}

function formatLabel(value: string | undefined): string {
    if (!value) return "Not provided";

    return value
        .toLowerCase()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function formatDate(value?: string): string {
    if (!value) return "Not provided";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(date);
}

function PreviewSection({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="space-y-3">
            <h2 className="text-base font-bold text-black">
                {title}
            </h2>

            <div className="rounded-xl bg-white p-4 sm:p-5 md:p-6 outline-2 outline-dashed outline-emerald-600">
                {children}
            </div>
        </section>
    );
}

function PreviewField({
    label,
    value,
    type = "text",
}: {
    label: string;
    value: unknown;
    type?: "text" | "date";
}) {
    const displayedValue =
        type === "date"
            ? formatDate(value ? String(value) : undefined)
            : formatValue(value);

    return (
        <div className="min-w-0 space-y-1.5">
            <Label className="text-xs font-medium text-gray-600">
                {label}
            </Label>

            <Input
                value={displayedValue}
                disabled
                readOnly
                className="h-9 border-gray-300 bg-white text-xs font-semibold text-gray-800 disabled:cursor-default disabled:opacity-100"
            />
        </div>
    );
}

function PreviewText({
    label,
    value,
}: {
    label: string;
    value: unknown;
}) {
    return (
        <div className="min-w-0 space-y-1.5">
            <Label className="text-xs font-medium text-gray-600">
                {label}
            </Label>

            <div className="min-h-9 wrap-break-word rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-800">
                {formatValue(value)}
            </div>
        </div>
    );
}

function PreviewImage({
    title,
    src,
    aspect = "aspect-[4/3]",
}: {
    title: string;
    src?: string | null;
    aspect?: string;
}) {
    return (
        <div className="flex min-w-0 flex-col items-center gap-2">
            <p className="text-center text-xs font-medium text-gray-600">
                {title}
            </p>

            <div
                className={`relative ${aspect} w-full max-w-65 overflow-hidden rounded-md border border-emerald-700/50 bg-white`}
            >
                {src ? (
                    <Image
                        src={src}
                        alt={title}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, 260px"
                        className="object-contain p-1"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">
                        <FaFileImage className="size-8" />
                        <span className="text-xs">Image not available</span>
                    </div>
                )}
            </div>
        </div>
    );
}

function PreviewCheckbox({
    label,
    checked,
}: {
    label: string;
    checked: boolean;
}) {
    return (
        <div className="flex items-center gap-2">
            <Checkbox
                checked={checked}
                disabled
                className="data-[state=checked]:border-emerald-700 data-[state=checked]:bg-emerald-700 disabled:cursor-default disabled:opacity-100"
            />

            <span className="text-xs font-medium text-gray-700">
                {label}
            </span>
        </div>
    );
}

function YesNoPreview({
    value,
}: {
    value: boolean;
}) {
    return (
        <RadioGroup
            value={value ? "yes" : "no"}
            disabled
            className="flex items-center gap-5"
        >
            <div className="flex items-center gap-1.5">
                <RadioGroupItem
                    value="yes"
                    id={`yes-${String(value)}`}
                    className="size-3.5"
                />
                <Label className="text-xs text-gray-700">Yes</Label>
            </div>

            <div className="flex items-center gap-1.5">
                <RadioGroupItem
                    value="no"
                    id={`no-${String(value)}`}
                    className="size-3.5"
                />
                <Label className="text-xs text-gray-700">No</Label>
            </div>
        </RadioGroup>
    );
}

export default function AccountPreview({
    initialData,
}: ApplicationPreviewProps) {
    const router = useRouter();
    const [application, setApplication] =
        useState<ApplicationPreviewData | null>(initialData ?? null);

    const [loading, setLoading] = useState(!initialData);
    const [error, setError] = useState("");

    const [termsAccepted, setTermsAccepted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    // const [confirmationMessage, setConfirmationMessage] = useState("");
    // const [confirmationError, setConfirmationError] = useState(false);

    useEffect(() => {
        if (initialData) return;

        let active = true;

        const fetchApplication = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await getMyApplicationDataAction();

                if (!active) return;

                if (!result.success || !result.data) {
                    setError(
                        result.message || "Unable to load application information."
                    );
                    return;
                }

                setApplication(result.data);
            } catch {
                if (active) {
                    setError("Something went wrong. Please try again.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchApplication();

        return () => {
            active = false;
        };
    }, [initialData]);

    if (loading) {
        return (
            <Loading />
        );
    }

    if (error || !application) {
        return (
            <div className="mx-auto flex min-h-[40vh] max-w-xl flex-col items-center justify-center gap-3 rounded-2xl border bg-white p-8 text-center shadow-sm">
                <FiAlertCircle className="size-10 text-red-500" />

                <h2 className="font-semibold text-gray-900">
                    Unable to load application
                </h2>

                <p className="text-sm text-muted-foreground">
                    {error || "Application information was not found."}
                </p>
            </div>
        );
    }

    const nominee = application.nominee;
    const selectedServices = application.services ?? [];

    const assessmentValues: Record<AssessmentKey, boolean> = {
        beenInPublicFunctions: application.beenInPublicFunctions,
        beenHighOfficial: application.beenHighOfficial,
        relativeInPublicFunctions: application.relativeInPublicFunctions,
        relativeHighOfficial: application.relativeHighOfficial,
    };

    const handleConfirmApplication = async () => {
        if (!termsAccepted || submitting)
            return;

        try {
            setSubmitting(true);
            // setConfirmationMessage("");
            // setConfirmationError(false);

            const result = await confirmMyApplicationAction({ termsAccepted });

            if (!result.success) {
                // setConfirmationError(true);
                toast.error(result.message);
                return;
            }

            toast.success(result.message);
            router.push("/account-complete");
        }
        // biome-ignore lint/suspicious/noExplicitAny: <s>
        catch (err: any) {
            // setConfirmationError(true);
            toast.error(err?.message || "Something went wrong while confirming your application.");
        }
    };

    return (
        <div className="mx-auto w-full max-w-5xl space-y-5 rounded-2xl bg-white sm:p-2 md:p-4">
            <div className="border-b pb-4 text-center">
                <h1 className="text-2xl font-bold text-gray-900 sm:text-xl">
                    Customer Application Details Preview
                </h1>

                <p className="mt-1 text-xs text-muted-foreground">
                    Review your submitted account opening information
                </p>
            </div>

            {/* Applicant basic information */}
            <PreviewSection title="Customer Application Details">
                <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[150px_1fr] md:gap-8">
                    <div className="flex justify-center">
                        <div className="relative size-32 overflow-hidden border-2 border-emerald-700/50 bg-white p-1">
                            {application.photo ? (
                                <Image
                                    src={application.photo}
                                    alt="Applicant photo"
                                    fill
                                    unoptimized
                                    sizes="128px"
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center">
                                    <LuUserRound className="size-10 text-gray-400" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <PreviewField
                            label="Applicant's Name"
                            value={application.nameEn}
                        />

                        <PreviewField
                            label="Name (Bangla)"
                            value={application.nameBn}
                        />

                        <PreviewField
                            label="Date of Birth"
                            value={application.dateOfBirth}
                            type="date"
                        />

                        <PreviewField
                            label="NID Number"
                            value={application.nationalId}
                        />

                        <PreviewField
                            label="Contact Number"
                            value={application.contactNumber}
                        />
                    </div>
                </div>
            </PreviewSection>

            {/* Account information */}
            <PreviewSection title="Account Related Information">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <PreviewField
                        label="Account Title"
                        value={application.debitCardName || application.nameEn}
                    />

                    <PreviewField
                        label="Type of Account"
                        value={formatLabel(application.accountType)}
                    />

                    <PreviewField
                        label="Select Ownership Type"
                        value={formatLabel(application.ownershipType)}
                    />

                    <PreviewField
                        label="Select Preferred Branch"
                        value={application.branch?.name}
                    />

                    <PreviewField
                        label="Currency"
                        value={application.currency}
                    />

                    <PreviewField
                        label="Product"
                        value={formatLabel(application.product)}
                    />

                    <PreviewField
                        label="Transaction Plan"
                        value={formatLabel(application.transactionPlan)}
                    />

                    <PreviewField
                        label="Debit Card Preferred Name"
                        value={application.debitCardName}
                    />
                </div>

                <div className="mt-5 space-y-3">
                    <Label className="text-xs font-medium text-gray-600">
                        Selected Services
                    </Label>

                    <div className="flex flex-wrap gap-x-5 gap-y-3">
                        {services.map((service) => (
                            <PreviewCheckbox
                                key={service.value}
                                label={service.label}
                                checked={selectedServices.includes(service.value)}
                            />
                        ))}
                    </div>
                </div>
            </PreviewSection>

            {/* Personal information */}
            <PreviewSection title="Personal Information">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <PreviewField
                        label="Name (English)"
                        value={application.nameEn}
                    />

                    <PreviewField
                        label="Date of Birth"
                        value={application.dateOfBirth}
                        type="date"
                    />

                    <PreviewField
                        label="Monthly Income"
                        value={application.monthlyIncome}
                    />

                    <PreviewField
                        label="Father's Name"
                        value={application.fatherName}
                    />

                    <PreviewField
                        label="Mother's Name"
                        value={application.motherName}
                    />

                    <PreviewField
                        label="Religion"
                        value={formatLabel(application.religion)}
                    />

                    <PreviewField
                        label="Profession"
                        value={formatLabel(application.profession)}
                    />

                    <PreviewField
                        label="Profession Type"
                        value={formatLabel(application.professionType)}
                    />

                    <PreviewField
                        label="Organization Name"
                        value={application.organizationName}
                    />

                    <PreviewField
                        label="Gender"
                        value={formatLabel(application.gender)}
                    />

                    <PreviewField
                        label="Nationality"
                        value={formatLabel(application.nationality)}
                    />

                    <PreviewField
                        label="Marital Status"
                        value={formatLabel(application.maritalStatus)}
                    />

                    {application.spouseName && (
                        <PreviewField
                            label="Spouse Name"
                            value={application.spouseName}
                        />
                    )}

                    <PreviewField
                        label="Residential Status"
                        value={formatLabel(application.residentialStatus)}
                    />

                    <PreviewField
                        label="Source of Fund"
                        value={application.sourceOfFund}
                    />

                    <PreviewField
                        label="Email Address"
                        value={application.email}
                    />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <PreviewText
                        label="NID Present Address"
                        value={application.nidPresentAddress}
                    />

                    <PreviewText
                        label="NID Permanent Address"
                        value={application.nidPermanentAddress}
                    />

                    <PreviewText
                        label="Present Address"
                        value={[
                            application.presentAddress,
                            application.presentSubDistrict,
                            application.presentDistrict,
                            application.presentDivision,
                            application.presentCountry,
                            application.presentPostalCode,
                        ]
                            .filter(Boolean)
                            .join(", ")}
                    />

                    <PreviewText
                        label="Permanent Address"
                        value={[
                            application.permanentAddress,
                            application.permanentSubDistrict,
                            application.permanentDistrict,
                            application.permanentDivision,
                            application.permanentCountry,
                            application.permanentPostalCode,
                        ]
                            .filter(Boolean)
                            .join(", ")}
                    />

                    <PreviewField
                        label="Mailing / Preferred Communication Address"
                        value={formatLabel(application.mailingAddress)}
                    />

                    <PreviewField
                        label="NID Country"
                        value={application.nidCountry}
                    />
                </div>

                {/* <div className="mt-5">
                    <p className="mb-3 text-xs font-medium text-gray-600">
                        Address Proof Document
                    </p>

                    <div className="rounded-lg border border-dashed border-gray-300 bg-white p-4 text-xs text-muted-foreground">
                        Address proof document URL is not included in the current API response.
                    </div>
                </div> */}

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <PreviewImage
                        title="Applicant's NID Front Side"
                        src={application.frontNidImage}
                    />

                    <PreviewImage
                        title="Applicant's NID Back Side"
                        src={application.backNidImage}
                    />
                </div>
            </PreviewSection>

            {/* FATCA */}
            <PreviewSection title="FATCA Questions">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <p className="text-xs text-gray-700 sm:min-w-132 md:min-w-202">
                        Are you a Citizen/Green Card holder/Resident of U.S.A?
                    </p>

                    <YesNoPreview value={application.usaCitizen} />
                </div>
            </PreviewSection>

            {/* Assessment */}
            <PreviewSection title="Assessment">
                <div className="space-y-4">
                    {assessmentQuestions.map((question, index) => (
                        <div
                            key={question.key}
                            className="flex flex-col gap-3 border-b border-emerald-900/10 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                        >
                            <p className="flex-1 text-xs leading-relaxed text-gray-700">
                                <span className="font-semibold">
                                    {String(index + 1).padStart(2, "0")}.{" "}
                                </span>
                                {question.label}
                            </p>

                            <div className="shrink-0">
                                <YesNoPreview
                                    value={assessmentValues[question.key]}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </PreviewSection>

            {/* Nominee information */}
            <PreviewSection title="Nominee Information">
                {nominee ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[150px_1fr] md:gap-8">
                            <div className="space-y-2">
                                <p className="text-center text-sm font-semibold text-gray-800">
                                    Nominee
                                </p>

                                <div className="relative mx-auto size-32 overflow-hidden border-2 border-emerald-700/50 bg-white p-1">
                                    {nominee.nomineeImage ? (
                                        <Image
                                            src={nominee.nomineeImage}
                                            alt="Nominee photo"
                                            fill
                                            unoptimized
                                            sizes="128px"
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center">
                                            <LuUserRound className="size-10 text-gray-400" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                <PreviewField
                                    label="Name of Nominee"
                                    value={nominee.name}
                                />

                                <PreviewField
                                    label="Date of Birth"
                                    value={nominee.dateOfBirth}
                                    type="date"
                                />

                                <PreviewField
                                    label="Document Number"
                                    value={nominee.nidNumber}
                                />

                                <PreviewField
                                    label="Relationship with Applicant"
                                    value={formatLabel(nominee.relation)}
                                />

                                <PreviewField
                                    label="Document Type"
                                    value={formatLabel(nominee.documentType)}
                                />

                                {/* <PreviewField
                                    label="Percentage"
                                    value="Not provided by API"
                                /> */}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            <PreviewText
                                label="Nominee Address"
                                value={[
                                    nominee.area,
                                    nominee.postOffice,
                                    nominee.district,
                                    nominee.division,
                                    nominee.country,
                                    nominee.postalCode,
                                ]
                                    .filter(Boolean)
                                    .join(", ")}
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <PreviewImage
                                title="Nominee NID Front Side"
                                src={nominee.frontNidImage}
                            />

                            <PreviewImage
                                title="Nominee NID Back Side"
                                src={nominee.backNidImage}
                            />
                        </div>
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        No nominee information was found.
                    </p>
                )}
            </PreviewSection>

            {/* Transaction profile */}
            {/* <PreviewSection title="Transaction Profile">
                <div className="rounded-lg border border-dashed border-gray-300 bg-white p-5 text-center">
                    <p className="text-sm font-medium text-gray-700">
                        Transaction profile information is not available.
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        The current getMyApplicationData response does not include
                        deposit and withdrawal transaction amounts.
                    </p>
                </div>
            </PreviewSection> */}

            {/* Applicant signature */}
            <PreviewSection title="Applicant's Signature">
                <div className="flex flex-col items-center gap-3">
                    <div className="relative h-34 w-full max-w-xs overflow-hidden rounded-md border border-gray-300 bg-white">
                        {application.signatureImage ? (
                            <Image
                                src={application.signatureImage}
                                alt="Applicant signature"
                                fill
                                unoptimized
                                sizes="320px"
                                className="object-contain"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                                Signature not available
                            </div>
                        )}
                    </div>
                </div>
            </PreviewSection>

            {/* <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <Checkbox
                    checked
                    disabled
                    className="mt-0.5 data-[state=checked]:border-emerald-700 data-[state=checked]:bg-emerald-700 disabled:opacity-100"
                />

                <p className="text-xs leading-relaxed text-gray-700">
                    I have read and accepted the{" "}
                    <span className="font-semibold text-emerald-700">
                        terms & conditions
                    </span>
                    .
                </p>
            </div> */}

            <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                    <Checkbox
                        id="termsAccepted"
                        checked={termsAccepted}
                        onCheckedChange={(checked) => {
                            setTermsAccepted(checked === true);
                            // setConfirmationMessage("");
                            // setConfirmationError(false);
                        }}
                        disabled={submitting}
                        className="mt-1 data-[state=checked]:border-emerald-700 data-[state=checked]:bg-emerald-700"
                    />

                    <Label
                        htmlFor="termsAccepted"
                        className="cursor-pointer text-md text-black"
                    >
                        I have read and accepted the
                        <span className="font-semibold text-emerald-700">
                            terms & conditions
                        </span>
                        <span className="ml-1 text-red-500">*</span>
                    </Label>
                </div>

                {/* {confirmationMessage && (
                    <p
                        className={`text-center text-sm font-medium ${confirmationError ? "text-red-600" : "text-emerald-700"
                            }`}
                    >
                        {confirmationMessage}
                    </p>
                )} */}

                <div className="flex justify-center">
                    <CustomButton
                        type="button"
                        onClick={handleConfirmApplication}
                        disabled={!termsAccepted || submitting}
                        className="px-8 py-4 text-lg"
                        preChildren={
                            submitting && (
                                <AiOutlineLoading3Quarters className="mr-3 size-6 animate-spin" />
                            )
                        }
                        text={submitting ? "Confirming..." : "Confirm"}
                    />
                </div>
            </div>
        </div>
    );
}
