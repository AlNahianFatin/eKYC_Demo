"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { FaRegIdCard, FaUpload } from "react-icons/fa";
import Image from "next/image";
import { useRouter } from "next/navigation";
import CameraCapture from "@/components/CameraCapture";
import { toast } from "sonner";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const UploadNidPage = () => {
    const router = useRouter();

    const [cameraSide, setCameraSide] = useState<"front" | "back" | null>(
        null,
    );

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

    const handleCapturedImage = (
        file: File,
        side: "front" | "back",
    ) => {
        setError("");
        setSuccess("");

        if (!file.type.startsWith("image/")) {
            setError("Please capture a valid image.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("Image size must not exceed 5 MB.");
            return;
        }

        if (side === "front") {
            setFrontImage(file);
        } else {
            setBackImage(file);
        }
    };

    const handleImageChange = (
        e: ChangeEvent<HTMLInputElement>,
        side: "front" | "back",
    ) => {
        const file = e.target.files?.[0];

        e.target.value = "";

        if (!file)
            return;

        setError("");
        setSuccess("");

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image file.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("Image size must not exceed 5 MB.");
            return;
        }

        if (side === "front") {
            setFrontImage(file);
        } else {
            setBackImage(file);
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!frontImage || !backImage) {
            setError("Please upload both sides of your NID card.");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const formData = new FormData();
            formData.append("frontImage", frontImage);
            formData.append("backImage", backImage);

            // const response = await fetch("/api/nid-upload", {
            //     method: "POST",
            //     body: formData,
            // });

            // if (!response.ok) {
            //     throw new Error("Failed to upload NID images.");
            // }

            toast.success("NID images have been uploaded successfully.");

            setSuccess("Your NID images have been uploaded successfully.");

            // Unlocks the liveness step (see app/liveness/page.tsx).
            sessionStorage.setItem("ekyc:nid-uploaded", "1");
            router.push("/liveness");
        } catch (err) {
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
        side: "front" | "back",
        title: string,
        file: File | null,
        preview: string,
    ) => (
        <div className="flex w-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:p-4 md:p-5">
            <h2 className="mb-4 text-base font-semibold text-gray-800">
                {title}
            </h2>

            <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-400 bg-gray-100 p-4 sm:w-fill sm:px-2 md:min-w-xs">
                {
                    preview ? (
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
                                onClick={() => {
                                    if (side === "front") {
                                        setFrontImage(null);
                                    } else {
                                        setBackImage(null);
                                    }
                                    setError("");
                                    setSuccess("");
                                }}
                                className="mt-3 w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer text-center"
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
                                    className="flex-1 rounded-lg bg-green-700 px-3 py-2.5 text-center text-sm font-medium text-white transition hover:bg-green-800 cursor-pointer"
                                >
                                    Take a photo
                                </button>

                                <label className="flex-1 cursor-pointer rounded-lg border border-green-700 px-3 py-2.5 text-center text-sm font-medium text-green-800 transition hover:bg-green-50">
                                    Browse files
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={(e) =>
                                            handleImageChange(e, side)
                                        }
                                    />
                                </label>
                            </div>
                        </>
                    )
                }
            </div>
        </div>
    );

    return (
        <div className="flex w-full justify-center">
            <div className="my-4 w-full max-w-7xl max-h-7xl min-h-10xl rounded-2xl bg-white shadow-2xl text-center sm:px-8 sm:py-4">
                <div className="mb-8 text-center">
                    {/* <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-800">
                        <FaRegIdCard size={30} />
                    </div> */}

                    <h1 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                        Upload your NID
                    </h1>

                    <p className="text-sm text-gray-500 sm:text-base">
                        Please upload clear pictures of both sides of your
                        National Identity Card to continue your account
                        verification.
                    </p>
                </div>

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
                            className="w-full rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                            {loading ? "Uploading..." : "Continue"}
                        </button>
                    </div>

                    <p className="mt-5 text-center text-xs leading-5 text-gray-500">
                        Ensure that your NID images are clear, readable,
                        and show all four corners of the card.
                    </p>
                </form>
            </div>

            {
                cameraSide !== null && (
                    <CameraCapture
                        onCapture={(file) => {
                            handleCapturedImage(file, cameraSide);
                        }}
                        onClose={() => setCameraSide(null)}
                    />
                )
            }
        </div>
    );
};

export default UploadNidPage;