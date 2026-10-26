// "use client";

// import Image from "next/image";
// import { useRouter } from "next/navigation";
// import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
// import { FaUpload } from "react-icons/fa";
// import { toast } from "sonner";
// import CameraCapture from "@/components/CameraCapture";

// const MAX_FILE_SIZE = 5 * 1024 * 1024;
// const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000").replace(/\/$/, "");

// const NidForm = () => {
//     const router = useRouter();

//     const [cameraSide, setCameraSide] = useState<"front" | "back" | null>(null);

//     const [frontImage, setFrontImage] = useState<File | null>(null);
//     const [backImage, setBackImage] = useState<File | null>(null);

//     const [frontPreview, setFrontPreview] = useState("");
//     const [backPreview, setBackPreview] = useState("");

//     const [error, setError] = useState("");
//     const [loading, setLoading] = useState(false);
//     const [success, setSuccess] = useState("");

//     useEffect(() => {
//         if (!frontImage) {
//             setFrontPreview("");
//             return;
//         }

//         const previewUrl = URL.createObjectURL(frontImage);
//         setFrontPreview(previewUrl);

//         return () => URL.revokeObjectURL(previewUrl);
//     }, [frontImage]);

//     useEffect(() => {
//         if (!backImage) {
//             setBackPreview("");
//             return;
//         }

//         const previewUrl = URL.createObjectURL(backImage);
//         setBackPreview(previewUrl);

//         return () => URL.revokeObjectURL(previewUrl);
//     }, [backImage]);

//     const handleCapturedImage = (file: File, side: "front" | "back") => {
//         setError("");
//         setSuccess("");

//         if (!file.type.startsWith("image/")) {
//             setError("Please capture a valid image.");
//             return;
//         }

//         if (file.size > MAX_FILE_SIZE) {
//             setError("Image size must not exceed 5 MB.");
//             return;
//         }

//         if (side === "front") {
//             setFrontImage(file);
//         } else {
//             setBackImage(file);
//         }
//     };

//     const handleImageChange = (
//         e: ChangeEvent<HTMLInputElement>,
//         side: "front" | "back",
//     ) => {
//         const file = e.target.files?.[0];

//         e.target.value = "";

//         if (!file) return;

//         setError("");
//         setSuccess("");

//         if (!file.type.startsWith("image/")) {
//             setError("Please select a valid image file.");
//             return;
//         }

//         if (file.size > MAX_FILE_SIZE) {
//             setError("Image size must not exceed 5 MB.");
//             return;
//         }

//         if (side === "front") {
//             setFrontImage(file);
//         } else {
//             setBackImage(file);
//         }
//     };

//     const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
//         e.preventDefault();

//         if (!frontImage || !backImage) {
//             setError("Please upload both sides of your NID card.");
//             return;
//         }

//         setLoading(true);
//         setError("");
//         setSuccess("");

//         try {
//             const formData = new FormData();
//             formData.append("frontImage", frontImage);
//             formData.append("backImage", backImage);

//             const response = await fetch(`${BACKEND_URL}/api/v1/nid/upload`, {
//                 method: "POST",
//                 body: formData,
//             });

//             if (!response.ok) {
//                 const payload = await response.json().catch(() => null);
//                 throw new Error(payload?.message || "Failed to upload NID images");
//             }

//             const payload = await response.json();
//             toast.success("NID images uploaded");

//             setSuccess("Your NID images have been uploaded successfully.");

//             sessionStorage.setItem("ekyc:nid-uploaded", "1");
//             sessionStorage.setItem("ekyc:nid-record-id", payload.data.id);
//             sessionStorage.setItem("ekyc:nid-application-id", payload.data.applicationId);
//             router.push("/liveliness");
//         } catch (err) {
//             toast.error("NID images upload failed");
//             setError(
//                 err instanceof Error
//                     ? err.message
//                     : "Something went wrong. Please try again.",
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     const renderUploadCard = (
//         side: "front" | "back",
//         title: string,
//         file: File | null,
//         preview: string,
//     ) => (
//         <div className="flex w-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
//             <h2 className="mb-4 text-base font-semibold text-gray-800">{title}</h2>

//             <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-4 sm:w-fill sm:px-2 md:min-w-xs">
//                 {preview ? (
//                     <div className="w-full">
//                         <Image
//                             src={preview}
//                             alt={`${title} preview`}
//                             width={500}
//                             height={300}
//                             unoptimized
//                             className="h-40 w-full rounded-lg object-contain"
//                         />

//                         <p className="mt-3 break-all text-center text-sm text-gray-600">
//                             {file?.name}
//                         </p>

//                         <button
//                             type="button"
//                             onClick={() => {
//                                 if (side === "front") {
//                                     setFrontImage(null);
//                                 } else {
//                                     setBackImage(null);
//                                 }
//                                 setError("");
//                                 setSuccess("");
//                             }}
//                             className="mt-3 w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:scale-[1.02] active:scale-[0.98] hover:bg-red-50 cursor-pointer text-center shadow-lg shadow-red-300/20"
//                         >
//                             Remove image
//                         </button>
//                     </div>
//                 ) : (
//                     <>
//                         <span className="m-7">
//                             <FaUpload size={30} color="green" />
//                         </span>

//                         <p className="text-center text-sm font-medium text-gray-700">
//                             Take a photo or browse files
//                         </p>

//                         <p className="mt-1 text-xs text-gray-500">
//                             JPG, PNG or WebP · Maximum 5 MB
//                         </p>

//                         <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
//                             <button
//                                 type="button"
//                                 onClick={() => setCameraSide(side)}
//                                 className="flex-1 w-full sm:w-auto inline-flex items-center justify-center rounded-xl text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] px-3 py-2.5 text-center text-sm font-medium cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
//                             >
//                                 Take a photo
//                             </button>

//                             <label className="flex-1 w-full sm:w-auto inline-flex border border-emerald-700 items-center justify-center rounded-lg text-emerald-700 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] px-3 py-2.5 text-center text-sm font-medium cursor-pointer bg-white hover:bg-emerald-600 hover:text-white shadow-gray-600/20">
//                                 Browse files
//                                 <input
//                                     type="file"
//                                     accept="image/jpeg,image/png,image/webp"
//                                     className="hidden"
//                                     onChange={(e) => handleImageChange(e, side)}
//                                 />
//                             </label>
//                         </div>
//                     </>
//                 )}
//             </div>
//         </div>
//     );

//     return (
//         <div className="flex w-full justify-center">
//             <div className="my-4 w-full max-w-7xl max-h-7xl min-h-10xl rounded-2xl bg-white text-center sm:px-8 sm:py-4 outline-2 m-3 outline-dashed outline-green-600">
//                 <form onSubmit={handleSubmit}>
//                     <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
//                         {renderUploadCard(
//                             "front",
//                             "Front side of NID",
//                             frontImage,
//                             frontPreview,
//                         )}

//                         {renderUploadCard(
//                             "back",
//                             "Back side of NID",
//                             backImage,
//                             backPreview,
//                         )}
//                     </div>

//                     {error && (
//                         <p
//                             role="alert"
//                             className="mt-5 rounded-lg bg-red-50 p-3 text-center text-sm text-red-700"
//                         >
//                             {error}
//                         </p>
//                     )}

//                     {success && (
//                         // biome-ignore lint/a11y/useSemanticElements: <just ignore role="status" error>
//                         <p
//                             role="status"
//                             className="mt-5 rounded-lg bg-green-50 p-3 text-center text-sm text-green-800"
//                         >
//                             {success}
//                         </p>
//                     )}

//                     <div className="mt-7">
//                         <button
//                             type="submit"
//                             disabled={loading || !frontImage || !backImage}
//                             className="w-full rounded-xl bg-emerald-600 px-6 py-3.5 font-semibold shadow-lg text-white transition hover:bg-emerald-700 hover:scale-[1.02] active:scale-[0.98] text-center text-md cursor-pointer shadow-emerald-600/20 disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-gray-400/50 disabled:hover:scale-100"
//                         >
//                             {loading ? "Uploading..." : "Upload"}
//                         </button>
//                     </div>

//                     <p className="mt-5 text-center text-xs leading-5 text-gray-500">
//                         Ensure that your NID images are clear, readable, and show all four
//                         corners of the card.
//                     </p>
//                 </form>
//             </div>

//             {cameraSide !== null && (
//                 <CameraCapture
//                     onCapture={(file) => {
//                         handleCapturedImage(file, cameraSide);
//                     }}
//                     onClose={() => setCameraSide(null)}
//                 />
//             )}
//         </div>
//     );
// };

// export default NidForm;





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
import { Spinner } from "./ui/spinner";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const BACKEND_URL = (
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
).replace(/\/$/, "");

const ALLOWED_IMAGE_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);

type NidSide = "front" | "back";

const NidForm = () => {
    const router = useRouter();

    const [cameraSide, setCameraSide] = useState<NidSide | null>(null);

    const [frontImage, setFrontImage] = useState<File | null>(null);
    const [backImage, setBackImage] = useState<File | null>(null);

    const [frontPreview, setFrontPreview] = useState("");
    const [backPreview, setBackPreview] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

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

    const setImage = (side: NidSide, file: File) => {
        if (side === "front") {
            setFrontImage(file);
        } else {
            setBackImage(file);
        }
    };

    const validateImage = (file: File): string | null => {
        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
            return "Please select a JPG, PNG, or WebP image.";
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
            setFrontImage(null);
        } else {
            setBackImage(null);
        }

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!frontImage || !backImage) {
            setError("Please upload both sides of your NID card.");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const formData = new FormData();

            // These field names must match the backend Multer configuration.
            formData.append("frontImage", frontImage);
            formData.append("backImage", backImage);

            const response = await fetch(
                `${BACKEND_URL}/api/v1/nid/upload`,
                {
                    method: "POST",
                    body: formData,
                },
            );

            const payload = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    payload?.message || "Failed to upload NID images.",
                );
            }

            const recordId =
                payload?.data?.id ?? payload?.data?.requestId;

            const applicationId =
                payload?.data?.applicationId ??
                payload?.data?.requestId;

            if (!recordId || !applicationId) {
                throw new Error(
                    "Upload succeeded, but the server did not return the expected identifiers. Check the backend response.",
                );
            }

            sessionStorage.setItem("ekyc:nid-uploaded", "1");
            sessionStorage.setItem(
                "ekyc:nid-record-id",
                String(recordId),
            );
            sessionStorage.setItem(
                "ekyc:nid-application-id",
                String(applicationId),
            );

            toast.success("NID images uploaded");
            setSuccess("Your NID images have been uploaded successfully.");

            router.push("/liveliness");
        } catch (err) {
            toast.error("NID images upload failed");

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again.",
            );
        } finally {
            setLoading(false);
        }
    };

    const renderUploadCard = (
        side: NidSide,
        title: string,
        file: File | null,
        preview: string,
    ) => (
        <div className="flex w-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
            <h2 className="mb-4 text-base font-semibold text-gray-800">
                {title}
            </h2>

            <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-4 sm:px-2 md:min-w-xs">
                {preview ? (
                    <div className="w-full">
                        <Image
                            src={preview}
                            alt={`${title} preview`}
                            width={500}
                            height={300}
                            unoptimized
                            className="h-40 w-full rounded-lg object-contain"
                        />

                        <p className="mt-3 break-all text-center text-sm text-gray-600">
                            {file?.name}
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
                                className="w-full flex-1 inline-flex items-center justify-center rounded-xl text-white font-semibold text-sm px-3 py-3 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                            >
                                Take a photo
                            </button>

                            <label className="border border-emerald-700 bg-white px-3 py-2.5 text-center  text-emerald-700 hover:bg-emerald-600 hover:text-white sm:w-auto w-full flex-1 inline-flex items-center justify-center rounded-xl font-semibold text-sm shadow-lg transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-emerald-600/20">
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

    return (
        <div className="flex w-full justify-center">
            <div className="m-3 my-4 max-h-7xl min-h-10xl w-full max-w-7xl rounded-2xl bg-white text-center outline-2 outline-dashed outline-green-600 sm:px-8 sm:py-4">
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {renderUploadCard(
                            "front",
                            "Front side of NID",
                            frontImage,
                            frontPreview,
                        )}

                        {renderUploadCard(
                            "back",
                            "Back side of NID",
                            backImage,
                            backPreview,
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
                            disabled={
                                loading || !frontImage || !backImage
                            }
                            className="w-full rounded-xl bg-emerald-600 px-6 py-3.5 text-center text-md font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:scale-[1.02] hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:shadow-gray-400/50 disabled:hover:scale-100 flex justify-center hover:cursor-pointer"
                        >
                            {loading ? (<AiOutlineLoading3Quarters className="size-8 animate-spin" />) : "Upload"}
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
        </div>
    );
};

export default NidForm;
