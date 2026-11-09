"use client";

import { useMemo, useState } from "react";
import { FaChevronDown } from "react-icons/fa";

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
import {
    Field,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";

import {
    COUNTRY,
    DIVISIONS,
    getDistricts,
    getPostOffices,
    type BangladeshDivision,
    type PostOfficeOption,
} from "@/lib/bangladesh-location";

import { toast } from "sonner";
import { Checkbox } from "./ui/checkbox";

export interface ContactAddress {
    country: string;
    division: string;
    district: string;
    postOffice: string;
    thana: string;
    postalCode: string;
    permanentArea: string;
}

interface ContactInformationFormProps {
    nidPermanentAddress?: string;
    onAddressSubmit?: (
        address: ContactAddress
    ) => Promise<void> | void;
}

const ContactInformationForm = ({
    nidPermanentAddress = "",
    onAddressSubmit,
}: ContactInformationFormProps) => {

    const [loading, setLoading] = useState(false);

    const [selectedDivision, setSelectedDivision] =
        useState<BangladeshDivision | "">("");

    const [selectedDistrict, setSelectedDistrict] =
        useState("");

    const [selectedPostOffice, setSelectedPostOffice] =
        useState<PostOfficeOption | null>(null);

    const [permanentArea, setPermanentArea] = useState("");

    const districts = useMemo(
        () => getDistricts(selectedDivision),
        [selectedDivision]
    );

    const postOffices = useMemo(
        () => getPostOffices(
            selectedDivision,
            selectedDistrict
        ),
        [selectedDivision, selectedDistrict]
    );

    const handleDivisionChange = (
        division: BangladeshDivision
    ) => {
        setSelectedDivision(division);

        setSelectedDistrict("");
        setSelectedPostOffice(null);
    };

    const handleDistrictChange = (district: string) => {
        setSelectedDistrict(district);

        setSelectedPostOffice(null);
    };

    const handlePostOfficeChange = (
        office: PostOfficeOption
    ) => {
        setSelectedPostOffice(office);
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!selectedDivision) {
            toast.error("Please select your division");
            return;
        }

        if (!selectedDistrict) {
            toast.error("Please select your district");
            return;
        }

        if (!selectedPostOffice) {
            toast.error("Please select your post office");
            return;
        }

        if (!permanentArea.trim()) {
            toast.error("Please enter your house, road, block or village");
            return;
        }

        const address: ContactAddress = {
            country: COUNTRY,
            division: selectedDivision,
            district: selectedDistrict,
            postOffice: selectedPostOffice.name,
            thana: selectedPostOffice.thana,
            postalCode: selectedPostOffice.postalCode,
            permanentArea: permanentArea.trim(),
        };

        if (!onAddressSubmit) {
            toast.error("Address submission handler is not configured");
            return;
        }

        setLoading(true);

        try {
            await onAddressSubmit(address);
            toast.success("Permanent address submitted successfully");
        } catch (error: unknown) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to submit permanent address"
            );
        } finally {
            setLoading(false);
        }
    };

    const dropdownButtonClass = (
        isSelected: boolean
    ) =>
        `w-full min-w-0 cursor-pointer justify-between border ${isSelected
            ? "border-emerald-700"
            : "border-input"
        } focus:border-gray-500
        focus:ring-2 focus:ring-gray-500/20
        data-[state=open]:border-gray-500`;

    return (
        <form onSubmit={handleSubmit}>
            <div className="p-3">

                <p className="text-sm font-bold sm:text-base">
                    Permanent Address
                </p>

                <div className="my-5 rounded-lg border-2 border-dashed border-emerald-600 p-5">

                    <Field>
                        <FieldLabel htmlFor="nid-permanent-address">
                            NID Permanent Address
                        </FieldLabel>

                        <Input
                            id="nid-permanent-address"
                            type="text"
                            value={nidPermanentAddress}
                            placeholder="NID permanent address"
                            disabled
                        />
                    </Field>

                    <Field className="mt-3">
                        <FieldLabel htmlFor="permanent-area">
                            House / Road / Block / Village
                        </FieldLabel>

                        <Input
                            id="permanent-area"
                            type="text"
                            placeholder="Enter your permanent area location"
                            value={permanentArea}
                            onChange={(e) =>
                                setPermanentArea(e.target.value)
                            }
                        />
                    </Field>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">

                        <Field>
                            <FieldLabel htmlFor="country">
                                Country
                            </FieldLabel>

                            <Input
                                id="country"
                                value={COUNTRY}
                                disabled
                                readOnly
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="division">
                                Division
                            </FieldLabel>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            id="division"
                                            type="button"
                                            variant="outline"
                                            className={dropdownButtonClass(
                                                !!selectedDivision
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedDivision ||
                                                    "Choose division"}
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
                                                onClick={() =>
                                                    handleDivisionChange(division)
                                                }
                                            >
                                                {division}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="district">
                                District
                            </FieldLabel>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            id="district"
                                            type="button"
                                            variant="outline"
                                            disabled={!selectedDivision}
                                            className={dropdownButtonClass(
                                                !!selectedDistrict
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedDistrict ||
                                                    "Choose district"}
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
                                                onClick={() =>
                                                    handleDistrictChange(district)
                                                }
                                            >
                                                {district}
                                            </DropdownMenuItem>
                                        ))}

                                        {districts.length === 0 && (
                                            <DropdownMenuItem disabled>
                                                Select a division first
                                            </DropdownMenuItem>
                                        )}
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </Field>

                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <Field>
                            <FieldLabel htmlFor="post-office">
                                Post Office
                            </FieldLabel>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            id="post-office"
                                            type="button"
                                            variant="outline"
                                            disabled={!selectedDistrict}
                                            className={dropdownButtonClass(
                                                !!selectedPostOffice
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedPostOffice?.name ||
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
                                                key={office.id + office.name + office.thana}
                                                onClick={() =>
                                                    handlePostOfficeChange(office)
                                                }
                                            >
                                                <div className="flex flex-col">
                                                    <span>
                                                        {office.name}
                                                    </span>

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
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="postal-code">
                                Postal Code
                            </FieldLabel>

                            <Input
                                id="postal-code"
                                type="text"
                                value={
                                    selectedPostOffice?.postalCode || ""
                                }
                                placeholder="Automatically populated"
                                readOnly
                                disabled
                            />
                        </Field>

                    </div>

                    <div className="mt-6 flex justify-center">
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-emerald-700 px-8 hover:bg-emerald-800"
                        >
                            {loading
                                ? "Submitting..."
                                : "Continue"}
                        </Button>
                    </div>

                </div>

                <hr className="w-fill h-3" />

                <div className="flex justify-between">
                    <span className="text-sm font-bold sm:text-base">
                        Present Address
                    </span>

                    <FieldGroup className="mx-0 w-56 cursor-pointer">
                        <Field orientation="horizontal">
                            <Checkbox id="terms-checkbox-basic" name="terms-checkbox-basic" />
                            <FieldLabel htmlFor="terms-checkbox-basic">
                                Same as Permanent Address
                            </FieldLabel>
                        </Field>
                    </FieldGroup>
                </div>

                <div className="my-5 rounded-lg border-2 border-dashed border-emerald-600 p-5">

                    <Field>
                        <FieldLabel htmlFor="nid-permanent-address">
                            NID Permanent Address
                        </FieldLabel>

                        <Input
                            id="nid-permanent-address"
                            type="text"
                            value={nidPermanentAddress}
                            placeholder="NID permanent address"
                            disabled
                        />
                    </Field>

                    <Field className="mt-3">
                        <FieldLabel htmlFor="permanent-area">
                            House / Road / Block / Village
                        </FieldLabel>

                        <Input
                            id="permanent-area"
                            type="text"
                            placeholder="Enter your permanent area location"
                            value={permanentArea}
                            onChange={(e) =>
                                setPermanentArea(e.target.value)
                            }
                        />
                    </Field>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">

                        <Field>
                            <FieldLabel htmlFor="country">
                                Country
                            </FieldLabel>

                            <Input
                                id="country"
                                value={COUNTRY}
                                disabled
                                readOnly
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="division">
                                Division
                            </FieldLabel>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            id="division"
                                            type="button"
                                            variant="outline"
                                            className={dropdownButtonClass(
                                                !!selectedDivision
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedDivision ||
                                                    "Choose division"}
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
                                                onClick={() =>
                                                    handleDivisionChange(division)
                                                }
                                            >
                                                {division}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="district">
                                District
                            </FieldLabel>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            id="district"
                                            type="button"
                                            variant="outline"
                                            disabled={!selectedDivision}
                                            className={dropdownButtonClass(
                                                !!selectedDistrict
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedDistrict ||
                                                    "Choose district"}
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
                                                onClick={() =>
                                                    handleDistrictChange(district)
                                                }
                                            >
                                                {district}
                                            </DropdownMenuItem>
                                        ))}

                                        {districts.length === 0 && (
                                            <DropdownMenuItem disabled>
                                                Select a division first
                                            </DropdownMenuItem>
                                        )}
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </Field>

                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <Field>
                            <FieldLabel htmlFor="post-office">
                                Post Office
                            </FieldLabel>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            id="post-office"
                                            type="button"
                                            variant="outline"
                                            disabled={!selectedDistrict}
                                            className={dropdownButtonClass(
                                                !!selectedPostOffice
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedPostOffice?.name ||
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
                                                key={office.id + office.name + office.thana}
                                                onClick={() =>
                                                    handlePostOfficeChange(office)
                                                }
                                            >
                                                <div className="flex flex-col">
                                                    <span>
                                                        {office.name}
                                                    </span>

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
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="postal-code">
                                Postal Code
                            </FieldLabel>

                            <Input
                                id="postal-code"
                                type="text"
                                value={
                                    selectedPostOffice?.postalCode || ""
                                }
                                placeholder="Automatically populated"
                                readOnly
                                disabled
                            />
                        </Field>

                    </div>

                    <div className="mt-6 flex justify-center">
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-emerald-700 px-8 hover:bg-emerald-800"
                        >
                            {loading
                                ? "Submitting..."
                                : "Continue"}
                        </Button>
                    </div>

                </div>

            </div>
        </form>
    );
};

export default ContactInformationForm;
