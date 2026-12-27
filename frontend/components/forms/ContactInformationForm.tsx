"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { FaChevronDown } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Field,
    FieldLabel,
    FieldLegend,
} from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { CustomButton } from "../CustomButton";
import {
    COUNTRY,
    DIVISIONS,
    getDistricts,
    getPostOffices,
    type BangladeshDivision,
    type PostOfficeOption,
} from "@/lib/bangladesh-location";
import { submitContactInformationAction } from "@/app/_actions/ContactInformationAction";
import { useRouter } from "next/navigation";
import type { ContactAddressPayload, MailingAddress } from "@/types/ContactInformation.type";
import { getMyDataAction } from "@/app/_actions/MyData";

interface AddressState {
    area: string;
    division: BangladeshDivision | "";
    district: string;
    postOffice: PostOfficeOption | null;
}

interface AddressErrors {
    area: string;
    division: string;
    district: string;
    postOffice: string;
}

interface ContactInformationFormProps {
    nidPermanentAddress?: string;
    nidPresentAddress?: string;
}

interface AddressFieldsProps {
    title: string;
    prefix: string;
    nidAddress?: string;
    value: AddressState;
    errors: AddressErrors;
    disabled?: boolean;
    onChange: (value: AddressState) => void;
    onErrorChange: (field: keyof AddressErrors) => void;
}

const createEmptyAddress = (): AddressState => ({
    area: "",
    division: "",
    district: "",
    postOffice: null,
});

interface SavedAddressData {
    area?: string | null;
    division?: string | null;
    district?: string | null;
    postOffice?: string | null;
    subDistrict?: string | null;
    postalCode?: string | number | null;
}

const buildAddress = ({
    area,
    division,
    district,
    postOffice,
    subDistrict,
    postalCode,
}: SavedAddressData): AddressState => {
    const validDivision = DIVISIONS.includes(
        division as BangladeshDivision,
    )
        ? (division as BangladeshDivision)
        : "";

    const validDistrict = validDivision &&
        district &&
        getDistricts(validDivision).includes(district)
        ? district
        : "";

    const matchingPostOffice = validDistrict
        ? getPostOffices(validDivision, validDistrict).find(
            (office) =>
                office.name === postOffice &&
                office.thana === subDistrict &&
                String(office.postalCode) === String(postalCode),
        ) ?? null
        : null;

    return {
        area: area ?? "",
        division: validDivision,
        district: validDistrict,
        postOffice: matchingPostOffice,
    };
};

const createEmptyErrors = (): AddressErrors => ({
    area: "",
    division: "",
    district: "",
    postOffice: "",
});

const AddressFields = ({
    title,
    prefix,
    nidAddress = "",
    value,
    errors,
    disabled = false,
    onChange,
    onErrorChange,
}: AddressFieldsProps) => {
    const districts = useMemo(
        () => getDistricts(value.division),
        [value.division]
    );

    const postOffices = useMemo(
        () => getPostOffices(value.division, value.district),
        [value.division, value.district]
    );

    const updateAddress = (updates: Partial<AddressState>) => {
        onChange({
            ...value,
            ...updates,
        });
    };

    const dropdownButtonClass = (
        selected: boolean,
        error: boolean
    ) =>
        `w-full min-w-0 cursor-pointer justify-between border ${error
            ? "border-red-600 focus:border-red-600"
            : selected
                ? "border-emerald-700"
                : "border-input"
        } focus:ring-2 focus:ring-gray-500/20
        data-[state=open]:border-gray-500`;

    return (
        <section className="my-5 rounded-lg border-2 border-dashed border-emerald-600 p-5">
            <p className="mb-4 text-sm font-bold sm:text-base">
                {title}
            </p>

            {/* NID Address */}
            <Field>
                <FieldLabel htmlFor={`${prefix}-nid-address`}>
                    NID {title}
                </FieldLabel>

                <Input
                    id={`${prefix}-nid-address`}
                    value={nidAddress}
                    disabled
                    readOnly
                />
            </Field>

            {/* House / Road / Block / Village */}
            <Field className="mt-3">
                <FieldLabel htmlFor={`${prefix}-area`}>
                    House / Road / Block / Village
                </FieldLabel>

                <Input
                    id={`${prefix}-area`}
                    type="text"
                    placeholder="Enter your house, road, block or village"
                    value={value.area}
                    disabled={disabled}
                    aria-invalid={!!errors.area}
                    className={
                        errors.area
                            ? "border-red-600 focus-visible:border-red-600 focus-visible:ring-red-500/20"
                            : ""
                    }
                    onChange={(e) => {
                        updateAddress({ area: e.target.value });

                        if (e.target.value.trim()) {
                            onErrorChange("area");
                        }
                    }}
                />

                {errors.area && (
                    <p className="pt-1 text-sm text-red-500">
                        {errors.area}
                    </p>
                )}
            </Field>

            {/* Country, Division, District */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Country */}
                <Field>
                    <FieldLabel htmlFor={`${prefix}-country`}>
                        Country
                    </FieldLabel>

                    <Input
                        id={`${prefix}-country`}
                        value={COUNTRY}
                        disabled
                        readOnly
                    />
                </Field>

                {/* Division */}
                <Field>
                    <FieldLabel htmlFor={`${prefix}-division`}>
                        Division
                    </FieldLabel>

                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    id={`${prefix}-division`}
                                    type="button"
                                    variant="outline"
                                    disabled={disabled}
                                    className={dropdownButtonClass(
                                        !!value.division,
                                        !!errors.division
                                    )}
                                >
                                    <span className="truncate">
                                        {value.division || "Choose division"}
                                    </span>

                                    <FaChevronDown />
                                </Button>
                            }
                        />

                        <DropdownMenuContent className="max-h-60 w-64 overflow-y-auto">
                            <DropdownMenuGroup>
                                <DropdownMenuLabel>
                                    Available Divisions
                                </DropdownMenuLabel>

                                {DIVISIONS.map((division) => (
                                    <DropdownMenuItem
                                        key={division}
                                        onClick={() => {
                                            updateAddress({
                                                division,
                                                district: "",
                                                postOffice: null,
                                            });

                                            onErrorChange("division");
                                            onErrorChange("district");
                                            onErrorChange("postOffice");
                                        }}
                                    >
                                        {division}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {errors.division && (
                        <p className="pt-1 text-sm text-red-500">
                            {errors.division}
                        </p>
                    )}
                </Field>

                {/* District */}
                <Field>
                    <FieldLabel htmlFor={`${prefix}-district`}>
                        District
                    </FieldLabel>

                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    id={`${prefix}-district`}
                                    type="button"
                                    variant="outline"
                                    disabled={disabled || !value.division}
                                    className={dropdownButtonClass(
                                        !!value.district,
                                        !!errors.district
                                    )}
                                >
                                    <span className="truncate">
                                        {value.district || "Choose district"}
                                    </span>

                                    <FaChevronDown />
                                </Button>
                            }
                        />

                        <DropdownMenuContent className="max-h-60 w-64 overflow-y-auto">
                            <DropdownMenuGroup>
                                <DropdownMenuLabel>
                                    Available Districts
                                </DropdownMenuLabel>

                                {districts.map((district) => (
                                    <DropdownMenuItem
                                        key={district}
                                        onClick={() => {
                                            updateAddress({
                                                district,
                                                postOffice: null,
                                            });

                                            onErrorChange("district");
                                            onErrorChange("postOffice");
                                        }}
                                    >
                                        {district}
                                    </DropdownMenuItem>
                                ))}

                                {districts.length === 0 && (
                                    <DropdownMenuItem disabled>
                                        No districts available
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {errors.district && (
                        <p className="pt-1 text-sm text-red-500">
                            {errors.district}
                        </p>
                    )}
                </Field>
            </div>

            {/* Post Office and Postal Code */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Post Office */}
                <Field>
                    <FieldLabel htmlFor={`${prefix}-post-office`}>
                        Post Office
                    </FieldLabel>

                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    id={`${prefix}-post-office`}
                                    type="button"
                                    variant="outline"
                                    disabled={disabled || !value.district}
                                    className={dropdownButtonClass(
                                        !!value.postOffice,
                                        !!errors.postOffice
                                    )}
                                >
                                    <span className="truncate">
                                        {value.postOffice?.name ||
                                            "Choose post office"}
                                    </span>

                                    <FaChevronDown />
                                </Button>
                            }
                        />

                        <DropdownMenuContent className="max-h-60 w-72 overflow-y-auto">
                            <DropdownMenuGroup>
                                <DropdownMenuLabel>
                                    Available Post Offices
                                </DropdownMenuLabel>

                                {postOffices.map((office) => (
                                    <DropdownMenuItem
                                        key={`${office.id}-${office.name}-${office.thana}`}
                                        onClick={() => {
                                            updateAddress({
                                                postOffice: office,
                                            });

                                            onErrorChange("postOffice");
                                        }}
                                    >
                                        <div className="flex flex-col">
                                            <span>{office.name}</span>

                                            <span className="text-xs text-muted-foreground">
                                                {office.thana} · {office.postalCode}
                                            </span>
                                        </div>
                                    </DropdownMenuItem>
                                ))}

                                {postOffices.length === 0 && (
                                    <DropdownMenuItem disabled>
                                        No post offices available
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {errors.postOffice && (
                        <p className="pt-1 text-sm text-red-500">
                            {errors.postOffice}
                        </p>
                    )}
                </Field>

                {/* Postal Code */}
                <Field>
                    <FieldLabel htmlFor={`${prefix}-postal-code`}>
                        Postal Code
                    </FieldLabel>

                    <Input
                        id={`${prefix}-postal-code`}
                        type="text"
                        value={value.postOffice?.postalCode || ""}
                        placeholder="---"
                        disabled
                        readOnly
                    />
                </Field>
            </div>
        </section>
    );
};

const ContactInformationForm = ({
    nidPermanentAddress = "",
    nidPresentAddress = "",
}: ContactInformationFormProps) => {
    const router = useRouter();

    const [isInitializing, setIsInitializing] = useState(true);

    const [loading, setLoading] = useState(false);

    const [permanentAddress, setPermanentAddress] =
        useState<AddressState>(createEmptyAddress);

    const [presentAddress, setPresentAddress] =
        useState<AddressState>(createEmptyAddress);

    const [permanentErrors, setPermanentErrors] =
        useState<AddressErrors>(createEmptyErrors);

    const [presentErrors, setPresentErrors] =
        useState<AddressErrors>(createEmptyErrors);

    const [sameAsPermanent, setSameAsPermanent] = useState(false);

    const [mailingAddress, setMailingAddress] =
        useState<MailingAddress>("");

    const [mailingAddressError, setMailingAddressError] = useState("");

    const effectivePresentAddress = sameAsPermanent
        ? permanentAddress
        : presentAddress;

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const result = await getMyDataAction();

                if (!isMounted) return;

                // No existing contact information record.
                if (!result.success || !result.data) {
                    setPermanentAddress(createEmptyAddress());
                    setPresentAddress(createEmptyAddress());
                    setSameAsPermanent(false);
                    setMailingAddress("");
                    setPermanentErrors(createEmptyErrors());
                    setPresentErrors(createEmptyErrors());
                    return;
                }

                const data = result.data;

                // Restore permanent address.
                const permanent = buildAddress({
                    area: data.permanentAddress,
                    division: data.permanentDivision,
                    district: data.permanentDistrict,
                    postOffice: data.permanentPostOffice,
                    subDistrict: data.permanentSubDistrict,
                    postalCode: data.permanentPostalCode,
                });

                // Restore present address.
                const present = buildAddress({
                    area: data.presentAddress,
                    division: data.presentDivision,
                    district: data.presentDistrict,
                    postOffice: data.presentPostOffice,
                    subDistrict: data.presentSubDistrict,
                    postalCode: data.presentPostalCode,
                });

                setPermanentAddress(permanent);
                setPresentAddress(present);

                // The submission payload does not contain a separate
                // sameAsPermanent property, so determine it from the addresses.
                const hasPermanentAddress =
                    !!permanent.area.trim() &&
                    !!permanent.division &&
                    !!permanent.district &&
                    !!permanent.postOffice;

                const addressesAreSame =
                    hasPermanentAddress &&
                    permanent.area.trim() === present.area.trim() &&
                    permanent.division === present.division &&
                    permanent.district === present.district &&
                    permanent.postOffice?.name === present.postOffice?.name &&
                    permanent.postOffice?.thana === present.postOffice?.thana &&
                    permanent.postOffice?.postalCode ===
                    present.postOffice?.postalCode;

                setSameAsPermanent(addressesAreSame);

                // Restore preferred mailing address.
                setMailingAddress(
                    data.mailingAddress === "PERMANENT" ||
                        data.mailingAddress === "PRESENT"
                        ? data.mailingAddress
                        : "",
                );

                // Clear previous validation errors.
                setPermanentErrors(createEmptyErrors());
                setPresentErrors(createEmptyErrors());
                setMailingAddressError("");
            } catch (error) {
                console.error(
                    "Failed to retrieve contact information:",
                    error,
                );

                if (isMounted) {
                    setPermanentAddress(createEmptyAddress());
                    setPresentAddress(createEmptyAddress());
                    setSameAsPermanent(false);
                    setMailingAddress("");
                }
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

    const clearPermanentError = (field: keyof AddressErrors) => {
        setPermanentErrors((previous) => ({
            ...previous,
            [field]: "",
        }));
    };

    const clearPresentError = (field: keyof AddressErrors) => {
        setPresentErrors((previous) => ({
            ...previous,
            [field]: "",
        }));
    };

    const validateAddress = (address: AddressState): AddressErrors => ({
        area: !address.area.trim()
            ? "Please enter your house, road, block or village"
            // : "Please enter your house, road, block or village"
            : address.area.trim().length < 5
                ? "Please enter valid permanent address"
                : "",

        division: address.division
            ? ""
            : "Please select your division",

        district: address.district
            ? ""
            : "Please select your district",

        postOffice: address.postOffice
            ? ""
            : "Please select your post office",
    });

    const hasAddressErrors = (errors: AddressErrors) =>
        Object.values(errors).some((error) => error !== "");

    const handleSameAsPermanentChange = (checked: boolean) => {
        setSameAsPermanent(checked);

        if (checked) {
            setPresentErrors(createEmptyErrors());
        }
    };

    const handleMailingAddressChange = (value: string) => {
        if (value !== "PERMANENT" && value !== "PRESENT") {
            return;
        }

        setMailingAddress(value);
        setMailingAddressError("");
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const permanentValidation = validateAddress(permanentAddress);

        const presentValidation = sameAsPermanent
            ? createEmptyErrors()
            : validateAddress(presentAddress);

        setPermanentErrors(permanentValidation);
        setPresentErrors(presentValidation);

        const hasMailingAddressError = !mailingAddress;

        setMailingAddressError(
            hasMailingAddressError
                ? "Please select your preferred mailing address"
                : ""
        );

        if (
            hasAddressErrors(permanentValidation) ||
            hasAddressErrors(presentValidation) ||
            hasMailingAddressError
        ) {
            return;
        }

        const permanentPostOffice = permanentAddress.postOffice as PostOfficeOption;
        const present = effectivePresentAddress;
        const presentPostOffice = present.postOffice as PostOfficeOption;

        const payload: ContactAddressPayload = {
            permanentAddress: permanentAddress.area.trim(),
            permanentCountry: COUNTRY,
            permanentDivision: permanentAddress.division,
            permanentDistrict: permanentAddress.district,
            permanentSubDistrict: permanentPostOffice.thana,
            permanentPostOffice: permanentPostOffice.name,
            permanentPostalCode: Number(permanentPostOffice.postalCode),

            presentAddress: present.area.trim(),
            presentCountry: COUNTRY,
            presentDivision: present.division,
            presentDistrict: present.district,
            presentSubDistrict: presentPostOffice.thana,
            presentPostOffice: presentPostOffice.name,
            presentPostalCode: Number(presentPostOffice.postalCode),

            preferredMailingAddress: mailingAddress,
        };

        setLoading(true);

        try {
            const result = await submitContactInformationAction(payload);

            if (!result.success) {
                toast.error(result.message || "Something went wrong. Please try again");
                return;
            }

            toast.success(result.message || "Contact information submitted");

            router.push("/personal-information");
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
        <form
            onSubmit={handleSubmit}
        >
            {/* PERMANENT ADDRESS */}
            <AddressFields
                title="Permanent Address"
                prefix="permanent"
                nidAddress={nidPermanentAddress}
                value={permanentAddress}
                disabled={isInitializing}
                errors={permanentErrors}
                onChange={setPermanentAddress}
                onErrorChange={clearPermanentError}
            />

            <hr className="my-5" />

            {/* PRESENT ADDRESS */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold sm:text-base">
                    Present Address
                </span>

                <div className="flex items-center gap-2">
                    <Checkbox
                        id="same-as-permanent"
                        checked={sameAsPermanent}
                        disabled={isInitializing}
                        onCheckedChange={(checked) =>
                            handleSameAsPermanentChange(checked === true)
                        }
                    />

                    <Label
                        htmlFor="same-as-permanent"
                        className="cursor-pointer"
                    >
                        Same as Permanent Address
                    </Label>
                </div>
            </div>

            <AddressFields
                title="Present Address"
                prefix="present"
                nidAddress={nidPresentAddress}
                value={effectivePresentAddress}
                errors={presentErrors}
                disabled={isInitializing || sameAsPermanent}
                onChange={setPresentAddress}
                onErrorChange={clearPresentError}
            />

            <hr className="my-5" />

            {/* PREFERRED MAILING ADDRESS */}
            <div
                className={`my-5 rounded-lg border-2 border-dashed p-5 ${mailingAddressError
                    ? "border-red-500"
                    : "border-emerald-600"
                    }`}
            >
                <FieldLegend variant="legend">
                    Preferred Mailing Address
                </FieldLegend>

                <RadioGroup
                    value={mailingAddress}
                    onValueChange={handleMailingAddressChange}
                    disabled={isInitializing}
                    className="mt-4 flex w-full flex-wrap justify-around gap-4"
                >
                    <div className="flex items-center gap-3">
                        <RadioGroupItem
                            value="PERMANENT"
                            id="mailing-permanent"
                        />

                        <Label
                            htmlFor="mailing-permanent"
                            className="cursor-pointer text-gray-500 hover:text-black"
                        >
                            PERMANENT ADDRESS
                        </Label>
                    </div>

                    <div className="flex items-center gap-3">
                        <RadioGroupItem
                            value="PRESENT"
                            id="mailing-present"
                        />

                        <Label
                            htmlFor="mailing-present"
                            className="cursor-pointer text-gray-500 hover:text-black"
                        >
                            PRESENT ADDRESS
                        </Label>
                    </div>
                </RadioGroup>

                {mailingAddressError && (
                    <p className="pt-2 text-sm text-red-500">
                        {mailingAddressError}
                    </p>
                )}
            </div>

            {/* SUBMIT */}
            <div className="mt-5 flex justify-center">
                <CustomButton
                    disabled={loading || isInitializing}
                    className="px-8 py-4 text-lg"
                    preChildren={
                        (loading || isInitializing) && (
                            <AiOutlineLoading3Quarters className="mr-3 size-5 animate-spin" />
                        )
                    }
                    text={
                        isInitializing
                            ? "Loading..."
                            : loading
                                ? "Proceeding..."
                                : "Proceed"
                    }
                />
            </div>
        </form>
    );
};

export default ContactInformationForm;
