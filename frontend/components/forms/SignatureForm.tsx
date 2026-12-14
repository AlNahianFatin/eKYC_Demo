"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
    type ChangeEvent,
    type FormEvent,
    useEffect,
    useState,
} from "react";
import { FaUpload } from "react-icons/fa";
import { toast } from "sonner";
import CameraCapture from "@/components/CameraCapture";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { CustomButton } from "../CustomButton";
import { type SignatureErrors, signatureSchema } from "@/validations/signatureValidation";
import { submitSignatureAction } from "@/app/_actions/SignatureAction";
import { FieldError, FieldGroup } from "../ui/field";
import { getMyDataAction } from "@/app/_actions/MyData";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpg",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

const SignatureForm = () => {
    const router = useRouter();

    const [errors, setErrors] = useState<SignatureErrors>({});

    const [cameraSide, setCameraSide] = useState<"signatureImage" | null>(null);

    const [signatureImageUrl, setSignatureImageUrl] = useState("");
    const [signatureImage, setSignatureImage] = useState<File | null>(null);
    const [signaturePreview, setSignaturePreview] = useState("");

    const [isInitializing, setIsInitializing] = useState(true);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const fetchSignatureImage = async () => {
            try {
                const result = await getMyDataAction();

                if (!isMounted || !result.success || !result.data) {
                    return;
                }

                const { signatureImage } = result.data;

                if (!signatureImage) {
                    setSignatureImageUrl("");
                    return;
                }

                setSignatureImageUrl(signatureImage || "");
            } catch (error) {
                console.error("Failed to retrieve existing signature images:", error);
            } finally {
                if (isMounted) {
                    setIsInitializing(false);
                }
            }
        };

        fetchSignatureImage();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (!signatureImage) {
            setSignaturePreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(signatureImage);
        setSignaturePreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [signatureImage]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const hasSignatureImage = Boolean(signatureImage || signatureImageUrl);

        if (!hasSignatureImage) {
            const message = "Please upload your signature";
            setErrors({ signatureImage: message });
            toast.error(message);
            return;
        }

        const validationResult = signatureSchema.safeParse({
            signatureImage,
        });

        if (!validationResult.success) {
            const validationErrors: SignatureErrors = {};

            validationResult.error.issues.forEach((issue) => {
                const field = issue.path[0] as keyof SignatureErrors;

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
            validationResult.data;

            const payload = new FormData();

            // payload.append("signatureImage", validatedData.signatureImage);

            if (signatureImage) {
                payload.append("signatureImage", signatureImage);
            }

            const signatureImageUnchanged = !signatureImage && Boolean(signatureImageUrl);
            payload.append(
                "signatureImageUnchanged",
                String(signatureImageUnchanged),
            );

            if (signatureImageUnchanged)
                toast.info("Your existing signature is kept unchanged");
            else {
                toast.info("Your updated signature image is going to be uploaded");
            }

            const result = await submitSignatureAction(payload);

            if (!result.success) {
                toast.error(result.message || "Something went wrong. Please try again.");
                return;
            }

            sessionStorage.setItem(
                "ekyc:applicant-signature-uploaded",
                "1"
            );

            if (result.data?.applicationId) {
                sessionStorage.setItem(
                    "ekyc:applicant-signature-application-id",
                    result.data.applicationId
                );
            }

            toast.success(result.message);

            router.push("/preview");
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

    const getImageErrorField = (): keyof SignatureErrors => {
        return "signatureImage";
    };

    const setImage = (file: File) => {
        const errorField = getImageErrorField();

        setSignatureImage(file);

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
    ) => {
        const errorField = getImageErrorField();
        const validationError = validateImage(file);

        if (validationError) {
            setErrors((prev) => ({
                ...prev,
                [errorField]: validationError,
            }));
            return;
        }

        setImage(file);
        setCameraSide(null);
    };

    const handleImageChange = (
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const input = event.currentTarget;
        const file = input.files?.[0];

        // Allow selecting the same file again.
        input.value = "";

        if (!file) return;

        const errorField = getImageErrorField();
        const validationError = validateImage(file);

        if (validationError) {
            setErrors((prev) => ({
                ...prev,
                [errorField]: validationError,
            }));
            return;
        }

        setImage(file);
    };

    const removeImage = () => {
        setSignatureImage(null);
        setSignatureImageUrl("");

        const errorField = getImageErrorField();

        setErrors((prev) => ({
            ...prev,
            [errorField]: undefined,
        }));
    };

    const renderUploadCard = (
        side: "signatureImage",
        title: string,
        file: File | null,
        preview: string,
        disabled = false,
        imageError?: string,
    ) => (
        <div className="flex w-full min-w-0 max-w-full flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
            <h2 className="mb-4 wrap-break-word text-base font-semibold text-gray-800 text-center">
                {title}
            </h2>

            <div className="flex min-h-52 w-full min-w-0 max-w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-3 sm:p-4">
                {preview ? (
                    <div className="w-full min-w-0">
                        <Image src={preview} alt={`${title} preview`} width={500} height={300} unoptimized
                            className="h-40 w-full rounded-lg object-contain" />

                        <p className="mt-3 break-all text-center text-sm text-gray-600">
                            {file?.name || (signatureImageUrl ? "Previously uploaded signature" : "")}
                        </p>

                        <button
                            type="button"
                            onClick={() => removeImage()}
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
                                        handleImageChange(event)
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

    return (
        <div className="w-full min-w-0">
            <form onSubmit={handleSubmit} className="w-full min-w-0">

                <FieldGroup className="w-full min-w-0">
                    {/* 
                    <FieldLabel className="text-lg">
                        Applicant's Signature
                    </FieldLabel> */}

                    {/* <div className="w-full min-w-0 max-w-7xl rounded-2xl bg-white text-center outline-2 outline-dashed outline-green-600 sm:px-8 sm:py-4"> */}
                    <div className="grid w-fit min-w-80 grid-cols-1 gap-5 self-center">
                        {renderUploadCard(
                            "signatureImage",
                            "Applicant's Signature",
                            signatureImage,
                            signaturePreview || signatureImageUrl,
                            false,
                            errors.signatureImage
                        )}
                    </div>
                    {/* </div> */}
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
                                    : "Proceed"
                        }
                    />
                </div>
            </form>

            {
                cameraSide !== null && (
                    <CameraCapture
                        onCapture={(file) =>
                            handleCapturedImage(file)
                        }
                        onClose={() => setCameraSide(null)}
                    />
                )
            }
        </div >
    );
};

export default SignatureForm;
