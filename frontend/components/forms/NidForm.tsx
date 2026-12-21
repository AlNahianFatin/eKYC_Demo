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
import { continuePreviousApplicationAction, getNidImagesAction, uploadNidImagesAction } from "@/app/_actions/NidUploadAction";
import { CustomCode, type TResponseData } from "@/types/Response.type";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { steps } from "../Steps";

const getNextApplicationRoute = (stepsCompleted: number) => {
    const nextStep = stepsCompleted + 1;

    return (
        steps.find((step) => step.number === nextStep)?.href ??
        "/"
    );
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpg",
    "image/jpeg",
    "image/png",
    "image/webp",
]);

type NidSide = "front" | "back";

type TNidImages = {
    frontNidImage?: string | null;
    backNidImage?: string | null;
};

type TNidImagesResponse = {
    success: boolean;
    message?: string;
    data?: TNidImages;
};

const NidForm = () => {
    const router = useRouter();

    const [frontNidImageUrl, setFrontNidImageUrl] = useState("");
    const [backNidImageUrl, setBackNidImageUrl] = useState("");
    const [fetchingNidImages, setFetchingNidImages] = useState(true);

    const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
    const [resumeApplication, setResumeApplication] = useState<{
        applicationId: string;
        stepsCompleted: number;
    } | null>(null);
    const [warning, setWarning] = useState("");

    const [cameraSide, setCameraSide] = useState<NidSide | null>(null);

    const [frontNidImage, setFrontNidImage] = useState<File | null>(null);
    const [backNidImage, setBackNidImage] = useState<File | null>(null);

    const [frontNidPreview, setFrontNidPreview] = useState("");
    const [backNidPreview, setBackNidPreview] = useState("");

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const fetchNidImages = async () => {
            try {
                const result = (await getNidImagesAction()) as TNidImagesResponse;

                if (!isMounted || !result.success || !result.data) {
                    return;
                }

                const { frontNidImage, backNidImage } = result.data;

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

    useEffect(() => {
        if (!frontNidImage) {
            setFrontNidPreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(frontNidImage);
        setFrontNidPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [frontNidImage]);

    useEffect(() => {
        if (!backNidImage) {
            setBackNidPreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(backNidImage);
        setBackNidPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [backNidImage]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        // A side is valid if it has a new file OR an existing saved image.
        const hasFrontNidImage = Boolean(frontNidImage || frontNidImageUrl);
        const hasBackNidImage = Boolean(backNidImage || backNidImageUrl);

        if (!hasFrontNidImage) {
            const message = "Please upload the front side of your NID card.";
            setError(message);
            toast.error(message);
            return;
        }

        if (!hasBackNidImage) {
            const message = "Please upload the back side of your NID card.";
            setError(message);
            toast.error(message);
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();

            // Append only newly selected files.
            if (frontNidImage) {
                formData.append("frontImage", frontNidImage);
            }

            if (backNidImage) {
                formData.append("backImage", backNidImage);
            }

            // Tell the backend which saved images should be reused.
            const frontImageUnchanged = !frontNidImage && Boolean(frontNidImageUrl);
            const backImageUnchanged = !backNidImage && Boolean(backNidImageUrl);

            formData.append(
                "frontImageUnchanged",
                String(frontImageUnchanged),
            );

            formData.append(
                "backImageUnchanged",
                String(backImageUnchanged),
            );

            const hasNewUploads = Boolean(frontNidImage || backNidImage);

            if (!hasNewUploads) {
                toast.info("Your existing NID images will be reused.");
            } else if (frontImageUnchanged || backImageUnchanged) {
                toast.info("Only your updated NID image(s) will be uploaded.");
            }

            // biome-ignore lint/suspicious/noExplicitAny: <s>
            const result: TResponseData<any> = await uploadNidImagesAction(formData);
            // const result = await NidUploadAction(applicationId, formData);

            if (!result.success) {
                setError(result.message);
                toast.error(result.message);
                return;
            }

            if (result.customCode && result.customCode === CustomCode.MAX_APPLICATIONS_REACHED) {
                const message = "You cannot apply for more than 2 accounts!";
                setError(message);
                toast.error(message);
                return;
            }

            if (result.customCode && result.customCode === CustomCode.MAX_LIMIT_REACHED) {
                const message = "You already have an account and have applied for another. Cannot apply for any more account!";
                setError(message);
                toast.error(message);
                return;
            }
            
            if (result.customCode && result.customCode === CustomCode.MAX_ACCOUNTS_REACHED) {
                const message = "You already have 2 accounts. Cannot apply for any more account!";
                setError(message);
                toast.error(message);
                return;
            }

            // Browser-only storage: never use this inside a Server Action.
            sessionStorage.setItem("ekyc:nid-uploaded", "1");
            sessionStorage.setItem(
                "ekyc:nid-application-id",
                result?.data?.applicationId as string,
            );

            if (result.customCode && result.customCode === CustomCode.SECOND_APPLICATION_REQUIRES_DIFFERENT_PRODUCT) {
                const message = "You already have an account with us! Your second account must be of another product than the previous one.";

                setSuccess(result.message);
                toast.info(message);
            }

            else if (result.customCode && result.customCode === CustomCode.RESUME_EXISTING_APPLICATION) {
                setResumeApplication({
                    applicationId: result.data.applicationId,
                    stepsCompleted: result.data.stepsCompleted,
                });

                setSuccess(result.message);
                toast.success(result.message);

                setResumeDialogOpen(true);
                return;
            }

            // else if (result.customCode && result.customCode === CustomCode.CONTINUE_WITH_WARNING) {
            //     // setResumeApplication({
            //     //     applicationId: result.data.applicationId,
            //     //     stepsCompleted: result.data.stepsCompleted,
            //     // });

            //     setSuccess(result.message);
            //     toast.info("You have already applied and completed 1 application. This will be your last application");

            //     setResumeDialogOpen(true);
            //     return;
            // }

            else {
                setSuccess(result.message);
                toast.success(result.message);
            }
            router.push("/liveliness");
        }
        catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again later";

            setError(message);
            toast.error(message);
        }
        finally {
            setLoading(false);
        }
    };

    const setImage = (side: NidSide, file: File) => {
        if (side === "front") {
            setFrontNidImage(file);
            setFrontNidImageUrl("");
        } else {
            setBackNidImage(file);
            setBackNidImageUrl("");
        }
    };

    const validateImage = (file: File): string | null => {
        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
            return "Please select a JPG, JPEG, PNG, or WebP image.";
        }

        if (file.size > MAX_FILE_SIZE) {
            return "Image size must not exceed 5 MB.";
        }

        return null;
    };

    const handleCapturedImage = (file: File, side: NidSide) => {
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
        side: NidSide,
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

    const removeImage = (side: NidSide) => {
        if (side === "front") {
            setFrontNidImage(null);
            setFrontNidImageUrl("");
        } else {
            setBackNidImage(null);
            setBackNidImageUrl("");
        }

        setError("");
        setSuccess("");
    };

    const renderUploadCard = (
        side: NidSide,
        title: string,
        file: File | null,
        preview: string,
        existingImageUrl: string,
    ) => {
        const imagePreview = preview || existingImageUrl;

        return (
            <div className="flex w-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
                <h2 className="mb-4 text-base font-semibold text-gray-800">
                    {title}
                </h2>

                <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-4 sm:px-2 md:min-w-xs">
                    {imagePreview ? (
                        <div className="w-full">
                            <Image
                                src={imagePreview}
                                alt={`${title} preview`}
                                width={500}
                                height={300}
                                unoptimized
                                className="h-40 w-full rounded-lg object-contain"
                            />

                            <p className="mt-3 break-all text-center text-sm text-gray-600">
                                {file?.name || "Previously uploaded NID image"}
                            </p>

                            <button
                                type="button"
                                onClick={() => removeImage(side)}
                                className="mt-3 w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:cursor-pointer inline-flex items-center justify-center shadow-sm shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                            >
                                Remove image
                            </button>
                        </div>
                    ) : (
                        <>
                            <span className="m-7">
                                <FaUpload size={30} color="green" />
                            </span>

                            <p className="text-center text-sm font-medium text-gray-700">
                                Take a photo or browse files
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                JPG, PNG or WebP · Maximum 5 MB
                            </p>

                            <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setCameraSide(side)}
                                    className="border border-emerald-700 bg-white px-3 py-2.5 text-center  text-emerald-700 hover:bg-emerald-600 hover:text-white sm:w-auto w-full flex-1 inline-flex items-center justify-center rounded-xl font-semibold text-sm shadow-lg transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-emerald-600/20"
                                >
                                    Take a photo
                                </button>

                                <label className="w-full flex-1 inline-flex items-center justify-center rounded-xl text-white font-semibold text-sm px-3 py-3 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20">
                                    Browse files

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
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
            </div>
        );
    }

    return (
        <div className="flex w-full justify-center">
            <div className="m-3 my-4 max-h-7xl min-h-10xl w-full max-w-7xl rounded-2xl bg-white text-center outline-2 outline-dashed outline-green-600 sm:px-8 sm:py-4">
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {renderUploadCard(
                            "front",
                            "Front side of NID",
                            frontNidImage,
                            frontNidPreview,
                            frontNidImageUrl,
                        )}

                        {renderUploadCard(
                            "back",
                            "Back side of NID",
                            backNidImage,
                            backNidPreview,
                            backNidImageUrl,
                        )}
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="mt-5 rounded-lg bg-red-50 p-3 text-center text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    {success && (
                        // biome-ignore lint/a11y/useSemanticElements: <ignore role>
                        <p
                            role="status"
                            className="mt-5 rounded-lg bg-green-50 p-3 text-center text-sm text-green-800"
                        >
                            {success}
                        </p>
                    )}

                    <div className="mt-7">
                        <button
                            type="submit"
                            disabled={loading || fetchingNidImages}
                            className="w-full rounded-xl bg-emerald-600 px-6 py-3.5 text-center text-md font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:scale-[1.02] hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-gray-400/50 disabled:hover:scale-100 flex justify-center hover:cursor-pointer"
                        >
                            {fetchingNidImages ? (
                                <span className="flex items-center gap-3">
                                    <AiOutlineLoading3Quarters className="size-5 animate-spin" />
                                    Loading...
                                </span>
                            ) : loading ? (
                                <span className="flex items-center gap-3">
                                    <AiOutlineLoading3Quarters className="size-5 animate-spin" />
                                    Uploading...
                                </span>
                            ) : (
                                "Upload"
                            )}
                        </button>
                    </div>

                    <p className="mt-5 text-center text-xs leading-5 text-gray-500">
                        Ensure that your NID images are clear, readable,
                        and show all four corners of the card.
                    </p>
                </form>
            </div>

            {cameraSide !== null && (
                <CameraCapture
                    onCapture={(file) =>
                        handleCapturedImage(file, cameraSide)
                    }
                    onClose={() => setCameraSide(null)}
                />
            )}

            <AlertDialog
                open={resumeDialogOpen}
                onOpenChange={setResumeDialogOpen}
            >
                <AlertDialogContent size="sm" className={"w-full min-w-[25dvw]"}>
                    <AlertDialogHeader>
                        <AlertDialogTitle className={"w-full text-white rounded-md bg-linear-to-r from-emerald-300 to-teal-900 text-lg p-2"}>
                            Continue Previous Application?
                        </AlertDialogTitle>

                        <AlertDialogDescription className="w-full p-2 text-start">
                            <span className="block">
                                You already have an ongoing application associated with this NID.
                            </span>

                            <span className="mt-3 block">
                                Would you like to continue from where you left off?
                            </span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter className="flex items-center sm:gap-3 md:gap-15">

                        <AlertDialogAction
                            className={"border border-emerald-700 bg-white px-3 py-2.5 text-center  text-emerald-700 hover:bg-emerald-600 hover:text-white sm:w-auto flex-1 inline-flex items-center justify-center rounded-xl font-semibold text-sm shadow-lg transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-emerald-600/20 w-fit"}
                            onClick={() => {
                                setResumeDialogOpen(false);
                                setResumeApplication(null);

                                router.push("/liveliness");
                            }}
                        >
                            No, reapply
                        </AlertDialogAction>

                        <AlertDialogAction
                            className={"sm:w-auto inline-flex items-center justify-center rounded-xl text-white font-semibold text-sm px-3 py-3 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 w-fit"}
                            onClick={async () => {
                                if (!resumeApplication) {
                                    toast.error("Unable to retrieve your previous application.");
                                    return;
                                }

                                const result = await continuePreviousApplicationAction(resumeApplication.applicationId);

                                if (!result.success) {
                                    setError(result.error || "Something went wrong. Please try again later");
                                    toast.error(result.error || "Something went wrong. Please try again");

                                    return;
                                }

                                const nextRoute = getNextApplicationRoute(
                                    resumeApplication.stepsCompleted,
                                );

                                setResumeDialogOpen(false);
                                router.push(nextRoute);
                            }}
                        >
                            Yes, continue
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default NidForm;
