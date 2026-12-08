"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSeparator,
} from "@/components/ui/field";
import { toast } from "sonner";
import { type AccountInformationErrors, type AccountInformationFormValues, accountInformationSchema } from "@/validations/accountInformationValidation";
import { CustomButton } from "../CustomButton";
import { Services, type AccountInformationPayload } from "@/types/AccountInformation.type";
import { submitAccountInformationAction } from "@/app/_actions/AccountInformationAction";
import { useRouter } from "next/navigation";
import { getMyApplicationDataAction } from "@/app/_actions/AccountPreviewAction";

const SERVICES = [
    { value: Services.SMS_BANKING, label: "SMS Banking" },
    { value: Services.DEBIT_CARD, label: "Debit Card" },
    { value: Services.CHEQUE_BOOK, label: "Cheque Book" },
    { value: Services.E_STATEMENT, label: "E-Statement" },
] as const;

const AccountInformationForm = () => {
    const router = useRouter();

    const [formData, setFormValues] = useState({
        services: [] as AccountInformationFormValues["services"],
        debitCardName: "",
        usaCitizen: false as null | true | false,
        beenInPublicFunctions: false as null | true | false,
        beenHighOfficial: false as null | true | false,
        relativeInPublicFunctions: false as null | true | false,
        relativeHighOfficial: false as null | true | false,
    });

    const [errors, setErrors] = useState<AccountInformationErrors>({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // let isMounted = true;

        const fetchApplicationData = async () => {
            try {
                const result = await getMyApplicationDataAction();

                if (!result.success || !result.data) {
                    return;
                }

                const {
                    services,
                    debitCardName,
                    usaCitizen,
                    
                } = result.data;

                if (frontNidImage) {
                    setFrontNidImageUrl(frontNidImage);
                }

                if (backNidImage) {
                    setBackNidImageUrl(backNidImage);
                }
            } catch (error) {
                console.error("Failed to retrieve existing NID images:", error);
            } finally {
                if (isMounted) {
                    setFetchingNidImages(false);
                }
            }
        };

        fetchNidImages();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleServiceChange = (
        service: AccountInformationFormValues["services"][number],
        checked: boolean
    ) => {
        setFormValues((prev) => ({
            ...prev,
            services: checked
                ? [...prev.services, service]
                : prev.services.filter((item) => item !== service),
            // ...(service === "DEBIT_CARD" && !checked
            //     ? { debitCardName: "" }
            //     : {}),
        }));

        setErrors((prev) => ({
            ...prev,
            services: undefined,
            debitCardName: "",
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const result = accountInformationSchema.safeParse(formData);

        if (!result.success) {
            const validationErrors: AccountInformationErrors = {};

            result.error.issues.forEach((issue) => {
                const field = issue.path[0] as keyof AccountInformationErrors;

                if (!validationErrors[field]) {
                    validationErrors[field] = issue.message;
                }
            });

            setErrors(validationErrors);
            return;
        }

        setErrors({});
        const payload: AccountInformationPayload = {
            services: result.data.services,
            // ...(result.data.services.includes(Services.DEBIT_CARD) && {
            debitCardName: result.data.debitCardName,
            // }),
            usaCitizen: result.data.usaCitizen,
            beenInPublicFunctions: result.data.beenInPublicFunctions,
            beenHighOfficial: result.data.beenHighOfficial,
            relativeInPublicFunctions: result.data.relativeInPublicFunctions,
            relativeHighOfficial: result.data.relativeHighOfficial,
        };

        setLoading(true);

        try {
            const result = await submitAccountInformationAction(payload);

            if (!result.success) {
                toast.error(result.message || "Something went wrong. Please try again");
                return;
            }

            toast.success(result.message || "Account information submitted");

            router.push("/nominee-information");
        }
        catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again later";

            toast.error(message);
        }
        finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Field>
                <FieldLabel className="mx-3">
                    Select required services
                </FieldLabel>

                <div className="flex flex-col rounded-2xl border-2 border-dashed border-emerald-600 py-3">
                    <FieldGroup className="grid p-5 grid-cols-4">
                        {SERVICES.map((service) => (
                            <Field
                                key={service.value}
                                orientation="horizontal"
                            >
                                <Checkbox
                                    id={service.value}
                                    checked={formData.services.includes(
                                        service.value
                                    )}
                                    onCheckedChange={(checked) =>
                                        handleServiceChange(
                                            service.value,
                                            checked === true
                                        )
                                    }
                                />

                                <FieldLabel htmlFor={service.value}>
                                    {service.label}
                                </FieldLabel>
                            </Field>
                        ))}

                    </FieldGroup>
                    {errors.services && (
                        <FieldError className="mx-5">{errors.services}</FieldError>
                    )}
                    {/* Preferred Debit Card Name */}
                    {formData.services.length > 0 && (
                        <Field className="flex flex-row px-5">
                            <FieldLabel htmlFor="debitCardName">
                                Preferred name to use
                            </FieldLabel>

                            <Input
                                id="debitCardName"
                                placeholder="Enter your preferred name"
                                value={formData.debitCardName}
                                aria-invalid={Boolean(errors.debitCardName)}
                                onChange={(event) => {
                                    setFormValues((prev) => ({
                                        ...prev,
                                        debitCardName: event.target.value,
                                    }));

                                    setErrors((prev) => ({
                                        ...prev,
                                        debitCardName: undefined,
                                    }));
                                }}
                            />

                        </Field>
                    )}
                    {errors.debitCardName && (
                        <FieldError className="text-end mx-5">
                            {errors.debitCardName}
                        </FieldError>
                    )}
                </div>
            </Field>

            {/* FATCA Declaration */}
            <Field>
                <FieldLabel className="mx-3">
                    FATCA declaration
                </FieldLabel>

                <div className="flex flex-col justify-around rounded-2xl border-2 border-dashed border-emerald-600 p-3">
                    <Field className="flex flex-row">
                        <FieldLabel className="sm:min-w-110 md:min-w-180">
                            I am a Citizen/Green card holder/Resident of U.S.A
                        </FieldLabel>

                        <RadioGroup
                            value={formData.usaCitizen}
                            onValueChange={(value) => {
                                setFormValues((prev) => ({
                                    ...prev,
                                    usaCitizen: value as true | false,
                                }));

                                setErrors((prev) => ({
                                    ...prev,
                                    usaCitizen: undefined,
                                }));
                            }}
                            className="flex flex-wrap justify-end gap-10 pr-6"
                        >
                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={true}
                                    id="usaCitizen-yes"
                                />
                                <Label htmlFor="usaCitizen-yes">
                                    Yes
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={false}
                                    id="usaCitizen-no"
                                />
                                <Label htmlFor="usaCitizen-no">
                                    No
                                </Label>
                            </div>
                        </RadioGroup>

                    </Field>
                    {errors.usaCitizen && (
                        <FieldError className="mt-3">
                            {errors.usaCitizen}
                        </FieldError>
                    )}
                </div>
            </Field>

            {/* Assessment */}
            <Field>
                <FieldLabel className="mx-3">
                    Assessment
                </FieldLabel>

                <div className="flex flex-col justify-around rounded-2xl border-2 border-dashed border-emerald-600 p-3">
                    <Field className="flex flex-row">
                        <FieldLabel className="sm:min-w-110 md:min-w-180">
                            01. Are you currently or have you ever been in prominent public functions (for example Head of State or of government, senior politician, senior government, judicial, or military official, senior executive of state owned corporations, important political party officials)?
                        </FieldLabel>

                        <RadioGroup
                            value={formData.beenInPublicFunctions}
                            onValueChange={(value) => {
                                setFormValues((prev) => ({
                                    ...prev,
                                    beenInPublicFunctions: value as true | false,
                                }));

                                setErrors((prev) => ({
                                    ...prev,
                                    beenInPublicFunctions: undefined,
                                }));
                            }}
                            className="flex flex-wrap justify-end gap-10 pr-6"
                        >
                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={true}
                                    id="beenInPublicFunctions-yes"
                                />
                                <Label htmlFor="beenInPublicFunctions-yes">
                                    Yes
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={false}
                                    id="beenInPublicFunctions-no"
                                />
                                <Label htmlFor="beenInPublicFunctions-no">
                                    No
                                </Label>
                            </div>
                        </RadioGroup>

                    </Field>
                    {errors.beenInPublicFunctions && (
                        <FieldError className="mt-3">
                            {errors.beenInPublicFunctions}
                        </FieldError>
                    )}

                    <FieldSeparator className="h-10" />

                    <Field className="flex flex-row">
                        <FieldLabel className="sm:min-w-110 md:min-w-180">
                            02. Are you currently or have you ever been Chief or High Official of any international organization (for example member of senior management, i.e. director, deputy director and member of the boards or equivalent functions)?
                        </FieldLabel>

                        <RadioGroup
                            value={formData.beenHighOfficial}
                            onValueChange={(value) => {
                                setFormValues((prev) => ({
                                    ...prev,
                                    beenHighOfficial: value as true | false,
                                }));

                                setErrors((prev) => ({
                                    ...prev,
                                    beenHighOfficial: undefined,
                                }));
                            }}
                            className="flex flex-wrap justify-end gap-10 pr-6"
                        >
                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={true}
                                    id="beenHighOfficial-yes"
                                />
                                <Label htmlFor="beenHighOfficial-yes">
                                    Yes
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={false}
                                    id="beenHighOfficial-no"
                                />
                                <Label htmlFor="beenHighOfficial-no">
                                    No
                                </Label>
                            </div>
                        </RadioGroup>

                    </Field>
                    {errors.beenHighOfficial && (
                        <FieldError className="mt-3">
                            {errors.beenHighOfficial}
                        </FieldError>
                    )}

                    <FieldSeparator className="h-10" />

                    <Field className="flex flex-row">
                        <FieldLabel className="sm:min-w-110 md:min-w-180">
                            03. Are any of your close family members or close associate currently or have ever been involved in prominent public functions (for example Head of State or of government /senior politician / senior government / judicial or military official / senior executive of state owned corporations / important political party officials)?
                        </FieldLabel>

                        <RadioGroup
                            value={formData.relativeInPublicFunctions}
                            onValueChange={(value) => {
                                setFormValues((prev) => ({
                                    ...prev,
                                    relativeInPublicFunctions: value as true | false,
                                }));

                                setErrors((prev) => ({
                                    ...prev,
                                    relativeInPublicFunctions: undefined,
                                }));
                            }}
                            className="flex flex-wrap justify-end gap-10 pr-6"
                        >
                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={true}
                                    id="relativeInPublicFunctions-yes"
                                />
                                <Label htmlFor="relativeInPublicFunctions-yes">
                                    Yes
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={false}
                                    id="relativeInPublicFunctions-no"
                                />
                                <Label htmlFor="relativeInPublicFunctions-no">
                                    No
                                </Label>
                            </div>
                        </RadioGroup>

                    </Field>
                    {errors.relativeInPublicFunctions && (
                        <FieldError className="mt-3">
                            {errors.relativeInPublicFunctions}
                        </FieldError>
                    )}

                    <FieldSeparator className="h-10" />

                    <Field className="flex flex-row">
                        <FieldLabel className="sm:min-w-110 md:min-w-180">
                            04. Are any of your family members or close associate currently or have ever been Chief or High Official of any international organization (for example member of senior management, i.e. director, deputy director and member id of the boards or equivalent functions)?
                        </FieldLabel>

                        <RadioGroup
                            value={formData.relativeHighOfficial}
                            onValueChange={(value) => {
                                setFormValues((prev) => ({
                                    ...prev,
                                    relativeHighOfficial: value as true | false,
                                }));

                                setErrors((prev) => ({
                                    ...prev,
                                    relativeHighOfficial: undefined,
                                }));
                            }}
                            className="flex flex-wrap justify-end gap-10 pr-6"
                        >
                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={true}
                                    id="relativeHighOfficial-yes"
                                />
                                <Label htmlFor="relativeHighOfficial-yes">
                                    Yes
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <RadioGroupItem
                                    value={false}
                                    id="relativeHighOfficial-no"
                                />
                                <Label htmlFor="relativeHighOfficial-no">
                                    No
                                </Label>
                            </div>
                        </RadioGroup>

                    </Field>
                    {errors.relativeHighOfficial && (
                        <FieldError className="mt-3">
                            {errors.relativeHighOfficial}
                        </FieldError>
                    )}
                </div>
            </Field>

            {/* Submit */}
            <div className="mt-5 flex justify-center">
                <CustomButton
                    disabled={loading}
                    className="px-8 py-4 text-lg"
                    preChildren={
                        loading && (
                            <AiOutlineLoading3Quarters className="mr-3 size-5 animate-spin" />
                        )
                    }
                    text={loading ? "Proceeding..." : "Proceed"}
                />
            </div>
        </form>
    );
};

export default AccountInformationForm;
