"use client";

import { format } from "date-fns";
import {
    type NomineeInformationErrors,
    nomineeInformationSchema
} from "@/validations/nomineeInformationValidation";
import {
    NomineeDocuments,
    type NomineeRelations,
} from "@/types/NomineeInformation.type";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
    type ChangeEvent,
    type FormEvent,
    useEffect,
    useMemo,
    useState,
} from "react";
import { FaChevronDown, FaUpload } from "react-icons/fa";
import { toast } from "sonner";
import CameraCapture from "@/components/CameraCapture";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "../ui/calendar";
import {
    COUNTRY,
    DIVISIONS,
    getDistricts,
    getPostOffices,
    type BangladeshDivision,
    type PostOfficeOption,
} from "@/lib/bangladesh-location";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { submitNomineeInformationAction } from "@/app/_actions/NomineeInformationAction";
import { CustomButton } from "../CustomButton";
import { getMyDataAction } from "@/app/_actions/MyData";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpg",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

type DocumentSide = "front" | "back";

type DropdownOption<T extends string = string> = {
    label: string;
    value: T;
};

const RELATION_OPTIONS: DropdownOption[] = [
    { label: "FATHER", value: "FATHER" },
    { label: "MOTHER", value: "MOTHER" },
    { label: "HUSBAND", value: "HUSBAND" },
    { label: "WIFE", value: "WIFE" },
    { label: "SON", value: "SON" },
    { label: "DAUGHTER", value: "DAUGHTER" },
];

const DOCUMENT_OPTIONS: DropdownOption<NomineeDocuments>[] = [
    { label: "NID", value: NomineeDocuments.NID },
    { label: "PASSPORT", value: NomineeDocuments.PASSPORT },
    { label: "DRIVING LICENSE", value: NomineeDocuments.DRIVING_LICENSE },
];

const NomineeInformationForm = () => {
    const router = useRouter();
    const [calendarOpen, setCalendarOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        dateOfBirth: "",
        relation: "" as NomineeRelations | "",
        documentType: "" as NomineeDocuments | "",
        documentNumber: "",
        area: "",
        country: "Bangladesh",
        division: "" as BangladeshDivision | "",
        district: "",
        postOffice: "",
        postalCode: "",
    });

    const [errors, setErrors] = useState<NomineeInformationErrors>({});

    const [cameraSide, setCameraSide] = useState<DocumentSide | "image" | null>(null);

    const [nomineeImageUrl, setNomineeImageUrl] = useState("");
    const [frontDocumentImageUrl, setFrontDocumentImageUrl] = useState("");
    const [backDocumentImageUrl, setBackDocumentImageUrl] = useState("");

    const [nomineeImage, setNomineeImage] = useState<File | null>(null);
    const [frontDocumentImage, setFrontDocumentImage] = useState<File | null>(null);
    const [backDocumentImage, setBackDocumentImage] = useState<File | null>(null);

    const [nomineePreview, setNomineePreview] = useState("");
    const [frontDocumentPreview, setFrontDocumentPreview] = useState("");
    const [backDocumentPreview, setBackDocumentPreview] = useState("");

    const [isInitializing, setIsInitializing] = useState(true);
    const [loading, setLoading] = useState(false);

    const districts = useMemo(
        () => getDistricts(formData.division),
        [formData.division]
    );

    const postOffices = useMemo(
        () => getPostOffices(formData.division, formData.district),
        [formData.division, formData.district]
    );

    const handleDivisionChange = (division: BangladeshDivision) => {
        setFormData((prev) => ({
            ...prev,
            division,
            district: "",
            postOffice: "",
        }));

        setErrors((prev) => ({
            ...prev,
            division: undefined,
            district: undefined,
            postOffice: undefined,
        }));
    };

    const handleDistrictChange = (district: string) => {
        setFormData((prev) => ({
            ...prev,
            district,
            postOffice: "",
        }));

        setErrors((prev) => ({
            ...prev,
            district: undefined,
            postOffice: undefined,
        }));
    };

    const handlePostOfficeChange = (postOffice: PostOfficeOption) => {
        setFormData((prev) => ({
            ...prev,
            postOffice: postOffice.name,
            postalCode: postOffice.postalCode
        }));

        setErrors((prev) => ({
            ...prev,
            postOffice: undefined,
        }));
    };

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const result = await getMyDataAction();

                if (!isMounted || !result.success)
                    return;

                const nominee = result.success ? result.data?.nominee : null;

                // No existing nominee record: keep all fields at their defaults.
                if (!nominee) {
                    setFormData({
                        name: "",
                        dateOfBirth: "",
                        relation: "",
                        documentType: "",
                        documentNumber: "",
                        area: "",
                        country: COUNTRY,
                        division: "",
                        district: "",
                        postOffice: "",
                        postalCode: "",
                    });

                    setNomineeImageUrl("");
                    setFrontDocumentImageUrl("");
                    setBackDocumentImageUrl("");

                    return;
                }

                const { nomineeImage, frontDocumentImage, backDocumentImage } = nominee;

                setNomineeImageUrl(nomineeImage ?? "");
                setFrontDocumentImageUrl(frontDocumentImage ?? "");
                setBackDocumentImageUrl(backDocumentImage ?? "");

                // Existing nominee record: populate all form fields.
                setFormData({
                    name: nominee.name ?? "",
                    dateOfBirth: nominee.dateOfBirth
                        ? typeof nominee.dateOfBirth === "string"
                            ? nominee.dateOfBirth.slice(0, 10)
                            : format(nominee.dateOfBirth, "yyyy-MM-dd")
                        : "",
                    relation: (nominee.relation ?? "") as NomineeRelations | "",
                    documentType: (nominee.documentType ?? "") as NomineeDocuments | "",
                    documentNumber: nominee.documentNumber ?? "",
                    area: nominee.area ?? "",
                    country: nominee.country ?? COUNTRY,
                    division: (nominee.division ?? "") as BangladeshDivision | "",
                    district: nominee.district ?? "",
                    postOffice: nominee.postOffice ?? "",
                    postalCode: nominee.postalCode?.toString() ?? "",
                });
            } catch (error) {
                console.error(
                    "Failed to retrieve existing nominee information:",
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

    useEffect(() => {
        if (!nomineeImage) {
            setNomineePreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(nomineeImage);
        setNomineePreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [nomineeImage]);

    useEffect(() => {
        if (!frontDocumentImage) {
            setFrontDocumentPreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(frontDocumentImage);
        setFrontDocumentPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [frontDocumentImage]);

    useEffect(() => {
        if (!backDocumentImage) {
            setBackDocumentPreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(backDocumentImage);
        setBackDocumentPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [backDocumentImage]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        // A side is valid if it has a new file OR an existing saved image.
        const hasNomineeImage = Boolean(nomineeImage || nomineeImageUrl);
        const hasFrontDocumentImage = Boolean(frontDocumentImage || frontDocumentImageUrl);
        const hasBackDocumentImage = Boolean(backDocumentImage || backDocumentImageUrl);

        if (!hasNomineeImage) {
            const message = "Please upload the nominee image";
            setErrors({ nomineeImage: message });
            toast.error(message);
            return;
        }

        if (!hasFrontDocumentImage) {
            const message = "Please upload the front side of your nominee document.";
            setErrors({ frontDocumentImage: message });
            toast.error(message);
            return;
        }

        if (!hasBackDocumentImage) {
            const message = "Please upload the back side of your nominee document.";
            setErrors({ backDocumentImage: message });
            toast.error(message);
            return;
        }

        const validationResult = nomineeInformationSchema.safeParse({
            ...formData,
            nomineeImage,
            frontDocumentImage,
            backDocumentImage,
        });

        if (!validationResult.success) {
            const validationErrors: NomineeInformationErrors = {};

            validationResult.error.issues.forEach((issue) => {
                const field = issue.path[0] as keyof NomineeInformationErrors;

                if (!validationErrors[field]) {
                    validationErrors[field] = issue.message;
                }
            });

            setErrors(validationErrors);
            return;
        }

        setErrors({});

        // // A side is valid if it has a new file OR an existing saved image.
        // const hasNomineeImage = Boolean(nomineeImage || nomineeImageUrl);
        // const hasFrontDocumentImage = Boolean(frontDocumentImage || frontDocumentImageUrl);
        // const hasBackDocumentImage = Boolean(backDocumentImage || backDocumentImageUrl);

        // if (!hasNomineeImage) {
        //     const message = "Please upload the nominee image";
        //     setErrors({ nomineeImage: message });
        //     toast.error(message);
        //     return;
        // }

        // if (!hasFrontDocumentImage) {
        //     const message = "Please upload the front side of your nominee document.";
        //     setErrors({ frontDocumentImage: message });
        //     toast.error(message);
        //     return;
        // }

        // if (!hasBackDocumentImage) {
        //     const message = "Please upload the back side of your nominee document.";
        //     setErrors({ backDocumentImage: message });
        //     toast.error(message);
        //     return;
        // }

        setLoading(true);

        try {
            const validatedData = validationResult.data;

            const payload = new FormData();

            // Append only newly selected files.
            if (nomineeImage) {
                payload.append("nomineeImage", nomineeImage);
            }

            if (frontDocumentImage) {
                payload.append("frontDocumentImage", frontDocumentImage);
            }

            if (backDocumentImage) {
                payload.append("backDocumentImage", backDocumentImage);
            }

            // Tell the backend which saved images should be reused.
            const nomineeImageUnchanged = !nomineeImage && Boolean(nomineeImageUrl);
            const frontDocumentImageUnchanged = !frontDocumentImage && Boolean(frontDocumentImageUrl);
            const backDocumentImageUnchanged = !backDocumentImage && Boolean(backDocumentImageUrl);

            payload.append(
                "nomineeImageUnchanged",
                String(nomineeImageUnchanged),
            );

            payload.append(
                "frontDocumentImageUnchanged",
                String(frontDocumentImageUnchanged),
            );

            payload.append(
                "backDocumentImageUnchanged",
                String(backDocumentImageUnchanged),
            );

            const hasNewUploads = Boolean(nomineeImage || frontDocumentImage || backDocumentImage);

            if (!hasNewUploads) {
                toast.info("Your existing images are kept unchanged");
            }
            else if (nomineeImageUnchanged || frontDocumentImageUnchanged || backDocumentImageUnchanged) {
                toast.info("Only your updated image(s) are going to be updated");
            }

            payload.append("name", validatedData.name);
            payload.append("dateOfBirth", validatedData.dateOfBirth);
            payload.append("relation", validatedData.relation);
            payload.append("documentType", validatedData.documentType);
            payload.append("documentNumber", validatedData.documentNumber);

            // payload.append("nomineeImage", validatedData.nomineeImage);
            // payload.append("frontImage", validatedData.frontImage);
            // payload.append("backImage", validatedData.backImage);

            payload.append("area", validatedData.area);
            payload.append("country", validatedData.country);
            payload.append("division", validatedData.division);
            payload.append("district", validatedData.district);
            payload.append("postOffice", validatedData.postOffice);
            payload.append("postalCode", validatedData.postalCode);

            const result = await submitNomineeInformationAction(payload);

            if (!result.success) {
                toast.error(result.message || "Something went wrong. Please try again.");
                return;
            }

            sessionStorage.setItem(
                "ekyc:nominee-document-uploaded",
                "1"
            );

            if (result.data?.applicationId) {
                sessionStorage.setItem(
                    "ekyc:nominee-document-application-id",
                    result.data.applicationId
                );
            }

            toast.success(result.message);

            router.push("/upload-signature");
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

    const getImageErrorField = (
        side: DocumentSide | "image"
    ): keyof NomineeInformationErrors => {
        if (side === "front") return "frontDocumentImage";
        if (side === "back") return "backDocumentImage";
        return "nomineeImage";
    };

    const setImage = (side: DocumentSide | "image", file: File) => {
        const errorField = getImageErrorField(side);

        if (side === "front") {
            setFrontDocumentImage(file);
        } else if (side === "back") {
            setBackDocumentImage(file);
        } else {
            setNomineeImage(file);
        }

        setErrors((prev) => ({
            ...prev,
            [errorField]: undefined,
        }));
    };

    const validateImage = (file: File): string | null => {
        if (!ALLOWED_IMAGE_TYPES.has(file.type))
            return "Please select a JPG, JPEG, PNG, or WebP image.";

        if (file.size > MAX_FILE_SIZE)
            return "Image size must not exceed 5 MB.";

        return null;
    };

    const handleCapturedImage = (
        file: File,
        side: DocumentSide | "image"
    ) => {
        const errorField = getImageErrorField(side);
        const validationError = validateImage(file);

        if (validationError) {
            setErrors((prev) => ({
                ...prev,
                [errorField]: validationError,
            }));
            return;
        }

        setImage(side, file);
        setCameraSide(null);
    };

    const handleImageChange = (
        event: ChangeEvent<HTMLInputElement>,
        side: DocumentSide | "image"
    ) => {
        const input = event.currentTarget;
        const file = input.files?.[0];

        // Allow selecting the same file again.
        input.value = "";

        if (!file) return;

        const errorField = getImageErrorField(side);
        const validationError = validateImage(file);

        if (validationError) {
            setErrors((prev) => ({
                ...prev,
                [errorField]: validationError,
            }));
            return;
        }

        setImage(side, file);
    };

    const removeImage = (side: DocumentSide | "image") => {
        if (side === "front") {
            setFrontDocumentImage(null);
            setFrontDocumentImageUrl("");
        } else if (side === "back") {
            setBackDocumentImage(null);
            setBackDocumentImageUrl("");
        } else {
            setNomineeImage(null);
            setNomineeImageUrl("");
        }

        const errorField = getImageErrorField(side);

        setErrors((prev) => ({
            ...prev,
            [errorField]: undefined,
        }));
    };

    const handleInputChange = <K extends keyof typeof formData>(
        field: K,
        value: (typeof formData)[K]
    ) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [field]: undefined,
        }));
    };

    const renderUploadCard = (
        side: DocumentSide | "image",
        title: string,
        file: File | null,
        preview: string,
        disabled = false,
        existingImageUrl = "",
        imageError?: string,
    ) => {
        const imagePreview = preview || existingImageUrl;

        return (
            <div className="flex w-full min-w-0 max-w-full flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
                <h2 className="mb-4 wrap-break-word text-base font-semibold text-gray-800">
                    {title}
                </h2>

                <div className="flex min-h-52 w-full min-w-0 max-w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-3 sm:p-4">
                    {imagePreview ? (
                        <div className="w-full min-w-0">
                            <Image src={imagePreview} alt={`${title} preview`} width={500} height={300} unoptimized
                                className="h-40 w-full rounded-lg object-contain" />

                            <p className="mt-3 break-all text-center text-sm text-gray-600">
                                {file?.name || "Previously uploaded image"}
                            </p>

                            <button
                                type="button"
                                onClick={() => removeImage(side)}
                                disabled={disabled}
                                className="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 shadow-sm shadow-red-600/20 transition-all hover:scale-[1.02] hover:bg-red-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                            >
                                Remove image
                            </button>
                        </div>
                    ) : (
                        <>
                            <span className="m-5">
                                <FaUpload size={30} color="green" />
                            </span>

                            <p className="text-center text-sm font-medium text-gray-700">
                                Take a photo or browse files
                            </p>

                            <p className="mt-1 text-center text-xs text-gray-500">
                                JPG, PNG or WebP · Maximum 5 MB
                            </p>

                            <div className="mt-5 flex w-full min-w-0 flex-col gap-2 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setCameraSide(side)}
                                    disabled={disabled}
                                    className="inline-flex w-full min-w-0 flex-1 items-center justify-center rounded-xl bg-white px-3 py-3 text-sm font-semibold text-emerald-700 shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] hover:bg-emerald-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:text-white disabled:opacity-70 
                                disabled:border-gray-300 disabled:hover:scale-100 
                                disabled:shadow-gray-400/20 cursor-pointer border border-emerald-700 hover:text-white"
                                >
                                    Take a photo
                                </button>

                                <label
                                    aria-disabled={disabled}
                                    className={`inline-flex w-full min-w-0 flex-1 items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold shadow-lg text-white transition-all sm:w-auto ${disabled
                                        ? "cursor-not-allowed border-gray-300 bg-gray-400 opacity-70 shadow-gray-400/20"
                                        : "cursor-pointer bg-emerald-600 shadow-emerald-600/20 hover:scale-[1.02] hover:bg-emerald-700 active:scale-[0.98]"
                                        }`}
                                >
                                    Browse files

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        disabled={disabled}
                                        className="hidden"
                                        onChange={(event) =>
                                            handleImageChange(event, side)
                                        }
                                    />
                                </label>
                            </div>
                        </>
                    )}
                </div>

                {imageError && (
                    <FieldError>
                        {imageError}
                    </FieldError>
                )}
            </div>
        );
    }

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
        <div className="w-full min-w-0">
            <form onSubmit={handleSubmit} className="w-full min-w-0">

                <FieldGroup className="w-full min-w-0">

                    <FieldLabel className="text-lg">
                        Nominee's Personal Information
                    </FieldLabel>

                    <div className="w-full min-w-0 max-w-7xl rounded-2xl bg-white text-center outline-2 outline-dashed outline-green-600 sm:px-8 sm:py-4">
                        <div className="grid w-full min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
                            {renderUploadCard(
                                "image",
                                "Nominee's Image",
                                nomineeImage,
                                nomineePreview,
                                false,
                                nomineeImageUrl,
                                errors.nomineeImage,
                            )}

                            <div className="grid w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="name">
                                        Nominee name
                                    </FieldLabel>

                                    <Input
                                        id="name"
                                        placeholder="Enter nominee's name"
                                        value={formData.name}
                                        aria-invalid={Boolean(errors.name)}
                                        onChange={(event) =>
                                            handleInputChange(
                                                "name",
                                                event.target.value)
                                        }
                                    />

                                    {errors.name && (
                                        <FieldError className="text-start">{errors.name}</FieldError>
                                    )}
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="dateOfBirth">
                                        Date of Birth
                                    </FieldLabel>

                                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                                        <PopoverTrigger
                                            render={
                                                <Button
                                                    variant="outline"
                                                    id="dateOfBirth"
                                                    className="w-full justify-between font-normal"
                                                    aria-invalid={Boolean(errors.dateOfBirth)}
                                                >
                                                    {formData.dateOfBirth
                                                        ? format(new Date(`${formData.dateOfBirth}T00:00:00`), "PPP")
                                                        : "Select date"}

                                                    <FaChevronDown data-icon="inline-end" />
                                                </Button>
                                            }
                                        />

                                        <PopoverContent
                                            className="w-auto overflow-hidden p-0"
                                            align="start"
                                        >
                                            <Calendar
                                                mode="single"
                                                disabled={(date) => date > new Date()}
                                                selected={
                                                    formData.dateOfBirth
                                                        ? new Date(`${formData.dateOfBirth}T00:00:00`)
                                                        : undefined
                                                }
                                                captionLayout="dropdown"
                                                onSelect={(date) => {
                                                    handleInputChange(
                                                        "dateOfBirth",
                                                        date ? format(date, "yyyy-MM-dd") : ""
                                                    );

                                                    setCalendarOpen(false);
                                                }}
                                            />
                                        </PopoverContent>
                                    </Popover>

                                    {errors.dateOfBirth && (
                                        <FieldError className="text-start">{errors.dateOfBirth}</FieldError>
                                    )}
                                </Field>

                                {/* Relation */}
                                <Field className="min-w-0">
                                    <FieldLabel htmlFor="relation">
                                        Relation with Nominee
                                    </FieldLabel>

                                    <select
                                        id="relation"
                                        value={formData.relation}
                                        aria-invalid={Boolean(errors.relation)}
                                        onChange={(event) =>
                                            handleInputChange(
                                                "relation",
                                                event.target.value as NomineeRelations | ""
                                            )
                                        }
                                        className="w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                                    >
                                        <option value="" disabled>
                                            Select relation
                                        </option>

                                        {RELATION_OPTIONS.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.relation && (
                                        <FieldError className="text-start">{errors.relation}</FieldError>
                                    )}
                                </Field>

                                {/* Document Type */}
                                <Field className="min-w-0">
                                    <FieldLabel htmlFor="documentType">
                                        Document Type
                                    </FieldLabel>

                                    <select
                                        id="documentType"
                                        value={formData.documentType}
                                        aria-invalid={Boolean(errors.documentType)}
                                        onChange={(event) =>
                                            handleInputChange(
                                                "documentType",
                                                event.target.value as NomineeDocuments | ""
                                            )
                                        }
                                        className="w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                                    >
                                        <option value="" disabled>
                                            Select document type
                                        </option>

                                        {DOCUMENT_OPTIONS.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.documentType && (
                                        <FieldError className="text-start">{errors.documentType}</FieldError>
                                    )}
                                </Field>

                                {/* NID / Document Number */}
                                {
                                    formData.documentType &&
                                    <Field className="min-w-0 sm:col-span-2">
                                        <FieldLabel htmlFor="documentNumber">
                                            {
                                                formData.documentType === NomineeDocuments.PASSPORT
                                                    ? "Passport Number"
                                                    : formData.documentType === NomineeDocuments.DRIVING_LICENSE
                                                        ? "Driving License Number"
                                                        : "NID Number"
                                            }
                                        </FieldLabel>

                                        <Input
                                            id="documentNumber"
                                            placeholder={
                                                formData.documentType === NomineeDocuments.PASSPORT
                                                    ? "Enter passport number"
                                                    : formData.documentType === NomineeDocuments.DRIVING_LICENSE
                                                        ? "Enter driving license number"
                                                        : "Enter NID number"
                                            }
                                            value={formData.documentNumber}
                                            aria-invalid={Boolean(errors.documentNumber)}
                                            onChange={(event) =>
                                                handleInputChange("documentNumber", event.target.value)
                                            }
                                        />

                                        {errors.documentNumber && (
                                            <FieldError className="text-start">{errors.documentNumber}</FieldError>
                                        )}
                                    </Field>
                                }

                            </div>
                        </div>
                    </div>
                </FieldGroup>

                <FieldGroup className="mt-4 w-full min-w-0">

                    <FieldLabel className={`text-lg 
                        ${formData.documentType ?
                            `Nominee's ${DOCUMENT_OPTIONS.find(
                                (option) => option.value === formData.documentType
                            )?.label ? "" : "text-red-600"
                            }` : "text-red-600"}
                        `}>
                        {
                            formData.documentType
                                ? `Nominee's ${DOCUMENT_OPTIONS.find(
                                    (option) => option.value === formData.documentType
                                )?.label ?
                                    formData.documentType === "NID" ?
                                        "NID" :
                                        formData.documentType === "PASSPORT" ?
                                            "Passport" :
                                            formData.documentType === "DRIVING_LICENSE" ?
                                                "Driving License" :
                                                "Document" :
                                    ""
                                }`
                                : "Please select a document type first!"
                        }
                    </FieldLabel>

                    <div className={`mx-auto w-full min-w-0 max-w-7xl rounded-2xl bg-white p-3 text-center outline-2 outline-dashed sm:p-5 md:p-6 
                        ${formData.documentType && DOCUMENT_OPTIONS.find(
                        (option) => option.value === formData.documentType
                    )?.label ?
                            "outline-green-600" :
                            "outline-red-600"
                        }`}>
                        <div className="grid w-full min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
                            {renderUploadCard(
                                "front",
                                formData.documentType
                                    ? `Front side of ${DOCUMENT_OPTIONS.find(
                                        (option) => option.value === formData.documentType
                                    )?.label ?
                                        formData.documentType === "NID" ?
                                            "NID" :
                                            formData.documentType === "PASSPORT" ?
                                                "Passport" :
                                                formData.documentType === "DRIVING_LICENSE" ?
                                                    "Driving License" :
                                                    "Document" :
                                        ""
                                    }`
                                    : "",
                                frontDocumentImage,
                                frontDocumentPreview,
                                formData.documentType === "",
                                frontDocumentImageUrl,
                                errors.frontDocumentImage,
                            )}

                            {renderUploadCard(
                                "back",
                                formData.documentType
                                    ? `Back side of ${DOCUMENT_OPTIONS.find(
                                        (option) => option.value === formData.documentType
                                    )?.label ?
                                        formData.documentType === "NID" ?
                                            "NID" :
                                            formData.documentType === "PASSPORT" ?
                                                "Passport" :
                                                formData.documentType === "DRIVING_LICENSE" ?
                                                    "Driving License" :
                                                    "Document" :
                                        ""
                                    }`
                                    : "",
                                backDocumentImage,
                                backDocumentPreview,
                                formData.documentType === "",
                                backDocumentImageUrl,
                                errors.backDocumentImage,
                            )}
                        </div>

                        <p className="mt-5 text-center text-xs leading-5 text-gray-500">
                            Ensure that your document images are clear, readable,
                            and show all four corners of the document.
                        </p>
                    </div>
                </FieldGroup>

                <FieldGroup className="mt-4 w-full min-w-0">

                    <FieldLabel className="text-lg">
                        Nominee's Permanent Address
                    </FieldLabel>

                    <div className="mx-auto w-full min-w-0 max-w-7xl rounded-2xl bg-white p-3 text-center outline-2 outline-dashed outline-green-600 sm:p-5 md:p-6">
                        {/* House / Road / Block / Village */}
                        <Field className="mt-3">
                            <FieldLabel htmlFor="nominee-area">
                                House / Road / Block / Village
                            </FieldLabel>

                            <Input
                                id="nominee-area"
                                type="text"
                                placeholder="Enter your house, road, block or village"
                                value={formData.area}
                                aria-invalid={!!errors.area}
                                className={
                                    errors.area
                                        ? "border-red-600 focus-visible:border-red-600 focus-visible:ring-red-500/20"
                                        : ""
                                }
                                onChange={(event) =>
                                    handleInputChange(
                                        "area",
                                        event.target.value as string | ""
                                    )
                                }
                            />

                            {errors.area && (
                                <FieldError className="text-start">
                                    {errors.area}
                                </FieldError>
                            )}
                        </Field>

                        {/* Country, Division, District */}
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {/* Country */}
                            <Field>
                                <FieldLabel htmlFor="nominee-country">
                                    Country
                                </FieldLabel>

                                <Input
                                    id="nominee-country"
                                    value={COUNTRY}
                                    disabled
                                    readOnly
                                />
                            </Field>

                            {/* Division */}
                            <Field>
                                <FieldLabel htmlFor="nominee-division">
                                    Division
                                </FieldLabel>

                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <Button
                                                id="nominee-division"
                                                type="button"
                                                variant="outline"
                                                className={dropdownButtonClass(
                                                    !!formData.division,
                                                    !!errors.division
                                                )}
                                            >
                                                <span className="truncate">
                                                    {formData.division || "Choose division"}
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
                                                    onClick={() => handleDivisionChange(division)}
                                                >
                                                    {division}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {errors.division && (
                                    <FieldError className="text-start">
                                        {errors.division}
                                    </FieldError>
                                )}
                            </Field>

                            {/* District */}
                            <Field>
                                <FieldLabel htmlFor="nominee-district">
                                    District
                                </FieldLabel>

                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <Button
                                                id="nominee-division"
                                                type="button"
                                                variant="outline"
                                                disabled={!formData.division}
                                                className={dropdownButtonClass(
                                                    !!formData.district,
                                                    !!errors.district
                                                )}
                                            >
                                                <span className="truncate">
                                                    {formData.district || "Choose district"}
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
                                                    onClick={() => handleDistrictChange(district)}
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
                                    <FieldError className="text-start">
                                        {errors.district}
                                    </FieldError>
                                )}
                            </Field>
                        </div>

                        {/* Post Office and Postal Code */}
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {/* Post Office */}
                            <Field>
                                <FieldLabel htmlFor="nominee-post-office">
                                    Post Office
                                </FieldLabel>

                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <Button
                                                id="nominee-post-office"
                                                type="button"
                                                variant="outline"
                                                disabled={!formData.district}
                                                className={dropdownButtonClass(
                                                    !!formData.postOffice,
                                                    !!errors.postOffice
                                                )}
                                            >
                                                <span className="truncate">
                                                    {formData.postOffice ||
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
                                                    onClick={() => handlePostOfficeChange(office)}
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
                                    <FieldError className="text-start">
                                        {errors.postOffice}
                                    </FieldError>
                                )}
                            </Field>

                            {/* Postal Code */}
                            <Field>
                                <FieldLabel htmlFor="nominee-postal-code">
                                    Postal Code
                                </FieldLabel>

                                <Input
                                    id="nominee-postal-code"
                                    type="text"
                                    value={formData.postalCode || ""}
                                    placeholder="---"
                                    disabled
                                    readOnly
                                />
                            </Field>
                        </div>
                    </div>
                </FieldGroup>

                <div className="mt-7 flex justify-center">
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

            {
                cameraSide !== null && (
                    <CameraCapture
                        onCapture={(file) =>
                            handleCapturedImage(file, cameraSide)
                        }
                        onClose={() => setCameraSide(null)}
                    />
                )
            }
        </div >
    );
};

export default NomineeInformationForm;
