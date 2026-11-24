"use client";

import { format } from "date-fns";
import {
    type NomineeInformationErrors,
    NomineeInformationFormValues,
    nomineeInformationSchema
} from "@/validations/nomineeInformationValidation";

import type {
    Documents,
    Relations,
    NomineeInformationPayload,
} from "@/types/NomineeInformation.type";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
    type ChangeEvent,
    type FormEvent,
    useEffect,
    useState,
} from "react";
import { FaChevronDown, FaUpload } from "react-icons/fa";
import { toast } from "sonner";
import CameraCapture from "@/components/CameraCapture";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { uploadNidImagesAction } from "@/app/_actions/NidUploadAction";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "../ui/calendar";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpg",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

type DocumentSide = "front" | "back";

// type FormValues = {
//     [K in keyof PersonalInformationFormValues]: string;
// };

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

const DOCUMENT_OPTIONS: DropdownOption[] = [
    { label: "NID", value: "NID" },
    { label: "PASSPORT", value: "PASSPORT" },
    { label: "DRIVING LICENSE", value: "DRIVING_LICENSE" },
];

const NomineeInformationForm = () => {
    const router = useRouter();
    const [calendarOpen, setCalendarOpen] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        dateOfBirth: "",
        relation: "" as Relations | "",
        documentType: "" as Documents | "",
        nidNumber: "",
        area: "",
        division: "",
        district: "",
        postOffice: "",
    });

    const [errors, setErrors] = useState<NomineeInformationErrors>({});

    const [cameraSide, setCameraSide] = useState<DocumentSide | "image" | null>(null);

    const [nomineeImage, setNomineeImage] = useState<File | null>(null);
    const [frontImage, setFrontImage] = useState<File | null>(null);
    const [backImage, setBackImage] = useState<File | null>(null);

    const [nomineePreview, setNomineePreview] = useState("");
    const [frontPreview, setFrontPreview] = useState("");
    const [backPreview, setBackPreview] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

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
        if (!frontImage) {
            setFrontPreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(frontImage);
        setFrontPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [frontImage]);

    useEffect(() => {
        if (!backImage) {
            setBackPreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(backImage);
        setBackPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [backImage]);


    // const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    //     event.preventDefault();

    //     if (!nomineeImage) {
    //         setError("Please upload nominee image.");
    //         return;
    //     }

    //     if (!frontImage || !backImage) {
    //         setError(`Please upload both sides of your NID card.`);
    //         return;
    //     }

    //     setLoading(true);

    //     setError("");
    //     setSuccess("");

    //     const formData = new FormData();

    //     formData.append("nomineeImage", nomineeImage);
    //     formData.append("name", name);
    //     formData.append("dateOfBirth", dateOfBirth);
    //     formData.append("relation", relation);
    //     formData.append("documentType", documentType);
    //     formData.append("nidNumber", nidNumber);

    //     formData.append("frontImage", frontImage);
    //     formData.append("backImage", backImage);

    //     formData.append("area", area);
    //     formData.append("division", division);
    //     formData.append("district", district);
    //     formData.append("postOffice", postOffice);

    //     const result = nomineeInformationSchema.safeParse(formData);

    //     if (!result.success) {
    //         const validationErrors: NomineeInformationErrors = {};

    //         result.error.issues.forEach((issue) => {
    //             const field = issue.path[0] as keyof NomineeInformationErrors;

    //             if (!validationErrors[field]) {
    //                 validationErrors[field] = issue.message;
    //             }
    //         });

    //         setError(validationErrors);
    //         return;
    //     }

    //     try {
    //         const result = await uploadNidImagesAction(formData);

    //         if (!result.success) {
    //             setError(result.message);
    //             toast.error(result.message);
    //             return;
    //         }

    //         // Browser-only storage: never use this inside a Server Action.
    //         sessionStorage.setItem("ekyc:nominee-document-uploaded", "1");
    //         sessionStorage.setItem(
    //             "ekyc:nominee-document-application-id",
    //             result?.data?.applicationId as string,
    //         );

    //         setSuccess(result.message);
    //         toast.success(result.message);

    //         router.push("/liveliness");
    //     } catch (error: unknown) {
    //         const message =
    //             error instanceof Error
    //                 ? error.message
    //                 : "Something went wrong. Please try again later";

    //         setError(message);
    //         toast.error(message);

    //         setLoading(false);
    //     }
    // };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const validationResult = nomineeInformationSchema.safeParse({
            ...formData,
            nomineeImage,
            frontImage,
            backImage,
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
        setLoading(true);

        try {
            const validatedData = validationResult.data;

            const payload = new FormData();

            payload.append("nomineeImage", validatedData.nomineeImage);
            payload.append("name", validatedData.name);
            payload.append("dateOfBirth", validatedData.dateOfBirth);
            payload.append("relation", validatedData.relation);
            payload.append("documentType", validatedData.documentType);
            payload.append("nidNumber", validatedData.nidNumber);

            payload.append("frontImage", validatedData.frontImage);
            payload.append("backImage", validatedData.backImage);

            payload.append("area", validatedData.area);
            payload.append("division", validatedData.division);
            payload.append("district", validatedData.district);
            payload.append("postOffice", validatedData.postOffice);

            const result = await uploadNidImagesAction(payload);

            if (!result.success) {
                setError(result.message || "Something went wrong. Please try again.");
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

            setSuccess(result.message);
            toast.success(result.message);

            router.push("/liveliness");
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again later";

            setError(message);
            toast.error(message);
        }
    };

    const setImage = (side: DocumentSide | "image", file: File) => {
        if (side === "front")
            setFrontImage(file);
        else if (side === "back")
            setBackImage(file);
        else
            setNomineeImage(file)
    };

    const validateImage = (file: File): string | null => {
        if (!ALLOWED_IMAGE_TYPES.has(file.type))
            return "Please select a JPG, JPEG, PNG, or WebP image.";

        if (file.size > MAX_FILE_SIZE)
            return "Image size must not exceed 5 MB.";

        return null;
    };

    const handleCapturedImage = (file: File, side: DocumentSide | "image") => {
        setError("");
        setSuccess("");

        const validationError = validateImage(file);

        if (validationError) {
            setError(validationError);
            return;
        }

        setImage(side, file);
    };

    const handleImageChange = (
        event: ChangeEvent<HTMLInputElement>,
        side: DocumentSide | "image",
    ) => {
        const input = event.currentTarget;
        const file = input.files?.[0];

        // Allow selecting the same file again after removing it.
        input.value = "";

        if (!file) return;

        setError("");
        setSuccess("");

        const validationError = validateImage(file);

        if (validationError) {
            setError(validationError);
            return;
        }

        setImage(side, file);
    };

    const removeImage = (side: DocumentSide | "image") => {
        if (side === "front")
            setFrontImage(null);
        else if (side === "back")
            setBackImage(null);
        else
            setNomineeImage(null)

        setError("");
        setSuccess("");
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

    // const renderUploadCard = (
    //     side: DocumentSide | "image",
    //     title: string,
    //     file: File | null,
    //     preview: string,
    //     disabled?: boolean,
    //     imageError?: string,
    // ) => (
    //     <div className="flex w-full min-w-0 max-w-full flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
    //         <h2 className="mb-4 text-base font-semibold text-gray-800">
    //             {title}
    //         </h2>

    //         <div className="flex min-h-52 w-full min-w-0 max-w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-4">
    //             {preview ? (
    //                 <div className="w-full">
    //                     <Image
    //                         src={preview}
    //                         alt={`${title} preview`}
    //                         width={500}
    //                         height={300}
    //                         unoptimized
    //                         className="h-40 w-full rounded-lg object-contain"
    //                     />

    //                     <p className="mt-3 break-all text-center text-sm text-gray-600">
    //                         {file?.name}
    //                     </p>

    //                     <button
    //                         type="button"
    //                         onClick={() => removeImage(side)}
    //                         className="mt-3 w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:cursor-pointer inline-flex items-center justify-center shadow-sm shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
    //                     >
    //                         Remove image
    //                     </button>
    //                 </div>
    //             ) : (
    //                 <>
    //                     <span className="m-7">
    //                         <FaUpload size={30} color="green" />
    //                     </span>

    //                     <p className="text-center text-sm font-medium text-gray-700">
    //                         Take a photo or browse files
    //                     </p>

    //                     <p className="mt-1 text-xs text-gray-500">
    //                         JPG, PNG or WebP · Maximum 5 MB
    //                     </p>

    //                     <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
    //                         <button
    //                             type="button"
    //                             onClick={() => setCameraSide(side)}
    //                             className="w-full flex-1 inline-flex items-center justify-center rounded-xl text-white font-semibold text-sm px-3 py-3 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 disabled:bg-gray-500 disabled:cursor-not-allowed"
    //                             disabled={disabled}
    //                         >
    //                             Take a photo
    //                         </button>

    //                         <label
    //                             className={`border border-emerald-700 bg-white px-3 py-2.5 text-center  text-emerald-700 hover:bg-emerald-600 hover:text-white sm:w-auto w-full flex-1 inline-flex items-center justify-center rounded-xl font-semibold text-sm shadow-lg transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-emerald-600/20 ${disabled ? `bg-gray-500 cursor-not-allowed` : ``}`}>
    //                             Browse files

    //                             <input
    //                                 type="file"
    //                                 accept="image/jpeg,image/png,image/webp"
    //                                 disabled={disabled}
    //                                 className="hidden"
    //                                 onChange={(event) =>
    //                                     handleImageChange(event, side)
    //                                 }
    //                             />

    //                         </label>
    //                     </div>
    //                 </>
    //             )}
    //         </div>

    //         {
    //             imageError &&
    //             <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-center text-sm text-red-700" >
    //                 {imageError}
    //             </p>
    //         }
    //     </div>
    // );

    const renderUploadCard = (
        side: DocumentSide | "image",
        title: string,
        file: File | null,
        preview: string,
        disabled = false,
        imageError?: string,
    ) => (
        <div className="flex w-full min-w-0 max-w-full flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
            <h2 className="mb-4 wrap-break-word text-base font-semibold text-gray-800">
                {title}
            </h2>

            <div className="flex min-h-52 w-full min-w-0 max-w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-3 sm:p-4">
                {preview ? (
                    <div className="w-full min-w-0">
                        <Image src={preview} alt={`${title} preview`} width={500} height={300} unoptimized
                            className="h-40 w-full rounded-lg object-contain" />

                        <p className="mt-3 break-all text-center text-sm text-gray-600">
                            {file?.name}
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
                                className="inline-flex w-full min-w-0 flex-1 items-center justify-center rounded-xl bg-emerald-600 px-3 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:opacity-70 disabled:hover:scale-100 cursor-pointer"
                            >
                                Take a photo
                            </button>

                            <label
                                aria-disabled={disabled}
                                className={`inline-flex w-full min-w-0 flex-1 items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-semibold shadow-lg transition-all sm:w-auto ${disabled
                                    ? "cursor-not-allowed border-gray-300 bg-gray-400 text-white opacity-70 shadow-gray-400/20"
                                    : "cursor-pointer border-emerald-700 bg-white text-emerald-700 shadow-emerald-600/20 hover:scale-[1.02] hover:bg-emerald-600 hover:text-white active:scale-[0.98]"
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
                <p
                    role="alert"
                    className="mt-3 rounded-lg bg-red-50 p-3 text-center text-sm text-red-700"
                >
                    {imageError}
                </p>
            )}
        </div>
    );

    return (
        <div className="w-full min-w-0">
            <form onSubmit={handleSubmit} className="w-full min-w-0">

                <FieldGroup className="w-full min-w-0">

                    <FieldLabel className="text-lg">
                        Nominee's Personal Information
                    </FieldLabel>

                    <div className="my-4 w-full min-w-0 max-w-7xl rounded-2xl bg-white text-center outline-2 outline-dashed outline-green-600 sm:px-8 sm:py-4">
                        <div className="grid w-full min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
                            {renderUploadCard(
                                "image",
                                "Nominee's Image",
                                nomineeImage,
                                nomineePreview,
                                false,
                                errors.nomineeImage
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
                                            handleInputChange("name", event.target.value)
                                        }
                                    />

                                    {errors.name && (
                                        <FieldError>{errors.name}</FieldError>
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
                                        <FieldError>{errors.dateOfBirth}</FieldError>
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
                                                event.target.value as Relations | ""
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
                                        <FieldError>{errors.relation}</FieldError>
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
                                                event.target.value as Documents | ""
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
                                        <FieldError>{errors.documentType}</FieldError>
                                    )}
                                </Field>

                                {/* NID / Document Number */}
                                <Field className="min-w-0 sm:col-span-2">
                                    <FieldLabel htmlFor="nidNumber">
                                        {formData.documentType === "PASSPORT"
                                            ? "Passport Number"
                                            : formData.documentType === "DRIVING_LICENSE"
                                                ? "Driving License Number"
                                                : "NID Number"}
                                    </FieldLabel>

                                    <Input
                                        id="nidNumber"
                                        placeholder={
                                            formData.documentType === "PASSPORT"
                                                ? "Enter passport number"
                                                : formData.documentType === "DRIVING_LICENSE"
                                                    ? "Enter driving license number"
                                                    : "Enter NID number"
                                        }
                                        value={formData.nidNumber}
                                        aria-invalid={Boolean(errors.nidNumber)}
                                        onChange={(event) =>
                                            handleInputChange("nidNumber", event.target.value)
                                        }
                                    />

                                    {errors.nidNumber && (
                                        <FieldError>{errors.nidNumber}</FieldError>
                                    )}
                                </Field>

                            </div>
                        </div>
                    </div>
                </FieldGroup>

                <FieldGroup className="w-full min-w-0">

                    <FieldLabel className="text-lg">
                        {formData.documentType ? `Nominee's ${DOCUMENT_OPTIONS.find(
                            (option) => option.value === formData.documentType
                        )?.label ?? "Document"
                            }` : ""}
                    </FieldLabel>

                    <div className="my-4 mx-auto w-full min-w-0 max-w-7xl rounded-2xl bg-white p-3 text-center outline-2 outline-dashed outline-green-600 sm:p-5 md:p-6">
                        <div className="grid w-full min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
                            {renderUploadCard(
                                "front",
                                formData.documentType
                                    ? `Front side of ${DOCUMENT_OPTIONS.find(
                                        (option) => option.value === formData.documentType
                                    )?.label ?? "Document"
                                    }`
                                    : "",
                                frontImage,
                                frontPreview,
                                formData.documentType === "",
                                errors.frontImage
                            )}

                            {renderUploadCard(
                                "back",
                                formData.documentType
                                    ? `Back side of ${DOCUMENT_OPTIONS.find(
                                        (option) => option.value === formData.documentType
                                    )?.label ?? "Document"
                                    }`
                                    : "",
                                backImage,
                                backPreview,
                                formData.documentType === "",
                                errors.backImage
                            )}
                        </div>

                        <p className="mt-5 text-center text-xs leading-5 text-gray-500">
                            Ensure that your document images are clear, readable,
                            and show all four corners of the document.
                        </p>
                    </div>
                </FieldGroup>

                <FieldGroup className="w-full min-w-0">

                    <FieldLabel className="text-lg">
                        Nominee's Permanent Address
                    </FieldLabel>

                    <div className="my-4 mx-auto w-full min-w-0 max-w-7xl rounded-2xl bg-white p-3 text-center outline-2 outline-dashed outline-green-600 sm:p-5 md:p-6">
                        <div className="grid w-full min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
                            {renderUploadCard(
                                "front",
                                `Front side of ${DOCUMENT_OPTIONS.find(
                                    (option) => option.value === formData.documentType
                                )?.label ?? "Document"
                                }`,
                                frontImage,
                                frontPreview,
                                formData.documentType === "",
                                errors.frontImage
                            )}

                            {renderUploadCard(
                                "back",
                                `Back side of ${DOCUMENT_OPTIONS.find(
                                    (option) => option.value === formData.documentType
                                )?.label ?? "Document"
                                }`,
                                backImage,
                                backPreview,
                                formData.documentType === "",
                                errors.backImage
                            )}
                        </div>

                        <p className="mt-5 text-center text-xs leading-5 text-gray-500">
                            Ensure that your document images are clear, readable,
                            and show all four corners of the document.
                        </p>
                    </div>
                </FieldGroup>

                <div className="mt-7 flex justify-center">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-emerald-600 px-6 py-3.5 text-center text-md font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:scale-[1.02] hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-gray-400/50 disabled:hover:scale-100 flex justify-center cursor-pointer max-w-sm"
                    >
                        {loading ? (
                            <span className="flex items-center gap-3">
                                <AiOutlineLoading3Quarters className="size-5 animate-spin" />
                                Uploading...
                            </span>
                        ) : (
                            "Upload"
                        )}
                    </button>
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
