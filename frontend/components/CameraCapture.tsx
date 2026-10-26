// "use client";

// import { useEffect, useRef, useState } from "react";

// interface CameraCaptureProps {
//     onCapture: (file: File) => void;
//     onClose: () => void;
// }

// export default function CameraCapture({
//     onCapture,
//     onClose,
// }: CameraCaptureProps) {
//     const videoRef = useRef<HTMLVideoElement>(null);
//     const streamRef = useRef<MediaStream | null>(null);
//     const [error, setError] = useState("");

//     useEffect(() => {
//         let cancelled = false;

//         const startCamera = async () => {
//             try {
//                 const stream =
//                     await navigator.mediaDevices.getUserMedia({
//                         video: {
//                             facingMode: { ideal: "environment" },
//                         },
//                         audio: false,
//                     });

//                 if (cancelled) {
//                     // biome-ignore lint/suspicious/useIterableCallbackReturn: <explanation>
//                     stream.getTracks().forEach((track) => track.stop());
//                     return;
//                 }

//                 streamRef.current = stream;

//                 if (videoRef.current) {
//                     videoRef.current.srcObject = stream;
//                     await videoRef.current.play();
//                 }
//             } catch {
//                 if (!cancelled) {
//                     setError(
//                         "Unable to access the camera. Allow camera permission or use file upload.",
//                     );
//                 }
//             }
//         };

//         void startCamera();

//         return () => {
//             cancelled = true;
//             // biome-ignore lint/suspicious/useIterableCallbackReturn: <explanation>
//             streamRef.current?.getTracks().forEach((track) => track.stop());
//             streamRef.current = null;
//         };
//     }, []);

//     const takePhoto = () => {
//         const video = videoRef.current;

//         if (!video || !video.videoWidth || !video.videoHeight) {
//             setError("The camera is not ready yet.");
//             return;
//         }

//         const canvas = document.createElement("canvas");
//         canvas.width = video.videoWidth;
//         canvas.height = video.videoHeight;

//         const context = canvas.getContext("2d");

//         if (!context) {
//             setError("Could not capture the image.");
//             return;
//         }

//         context.drawImage(video, 0, 0);

//         canvas.toBlob(
//             (blob) => {
//                 if (!blob) {
//                     setError("Could not create the image.");
//                     return;
//                 }

//                 const file = new File(
//                     [blob],
//                     `nid - ${Date.now()}.jpg`,
//                     { type: "image/jpeg" },
//                 );

//                 onCapture(file);
//                 onClose();
//             },
//             "image/jpeg",
//             0.92,
//         );
//     };

//     return (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
//             <div className="w-full max-w-lg rounded-2xl bg-white p-4">
//                 <h2 className="mb-4 text-lg font-semibold">
//                     Take a photo
//                 </h2>

//                 <video
//                     ref={videoRef}
//                     autoPlay
//                     playsInline
//                     muted
//                     className="w-full rounded-xl bg-black"
//                 />

//                 {error && (
//                     <p role="alert" className="mt-3 text-sm text-red-600">
//                         {error}
//                     </p>
//                 )}

//                 <div className="mt-4 flex gap-3">
//                     <button
//                         type="button"
//                         onClick={takePhoto}
//                         className="flex-1 w-full sm:w-auto inline-flex border items-center justify-center rounded-lg shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] px-3 py-2.5 text-center text-sm font-medium cursor-pointer bg-emerald-600 text-white hover:bg-emerald-700 hover:text-white shadow-emerald-600/20"
//                     >
//                         Capture photo
//                     </button>

//                     <button
//                         type="button"
//                         onClick={onClose}
//                         className="flex-1 w-full sm:w-auto inline-flex border border-red-200 items-center justify-center rounded-lg text-red-600 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] px-3 py-2.5 text-center text-sm font-medium cursor-pointer bg-white hover:bg-red-50 shadow-red-300/20"
//                     >
//                         Cancel
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// }



"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface CameraCaptureProps {
    onCapture: (file: File) => void;
    onClose: () => void;
}

type CameraFacing = "environment" | "user";

export default function CameraCapture({
    onCapture,
    onClose,
}: CameraCaptureProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [facing, setFacing] = useState<CameraFacing>("environment");
    const [error, setError] = useState("");
    const [starting, setStarting] = useState(true);
    const [canSwitch, setCanSwitch] = useState(false);

    const stopStream = useCallback(() => {
        // biome-ignore lint/suspicious/useIterableCallbackReturn: <ignore foreach error>
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    useEffect(() => {
        let cancelled = false;

        const startCamera = async () => {
            setStarting(true);
            setError("");
            stopStream();

            if (!navigator.mediaDevices?.getUserMedia) {
                setError(
                    "Camera access is unavailable in this browser. Use HTTPS or localhost, or browse for an image.",
                );
                setStarting(false);
                return;
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: { ideal: facing },
                        width: { ideal: 1920 },
                        height: { ideal: 1080 },
                    },
                    audio: false,
                });

                if (cancelled) {
                    // biome-ignore lint/suspicious/useIterableCallbackReturn: <ignore foreach error>
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }

                streamRef.current = stream;

                const devices = await navigator.mediaDevices
                    .enumerateDevices()
                    .catch(() => []);

                setCanSwitch(
                    devices.filter((device) => device.kind === "videoinput")
                        .length > 1,
                );

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play().catch(() => undefined);
                }
            } catch (err) {
                if (!cancelled) {
                    const name =
                        err instanceof DOMException ? err.name : "";

                    setError(
                        name === "NotAllowedError"
                            ? "Camera permission was denied. Allow camera access in your browser settings, or use Browse files."
                            : name === "NotFoundError"
                                ? "No camera was found. Use Browse files to select your NID images."
                                : "Unable to start this camera. Try switching cameras or use Browse files.",
                    );
                }
            } finally {
                if (!cancelled) {
                    setStarting(false);
                }
            }
        };

        void startCamera();

        return () => {
            cancelled = true;
            stopStream();
        };
    }, [facing, stopStream]);

    const takePhoto = () => {
        const video = videoRef.current;

        if (!video || !video.videoWidth || !video.videoHeight) {
            setError("The camera is not ready yet.");
            return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext("2d");

        if (!context) {
            setError("Could not capture the image.");
            return;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    setError("Could not create the image. Please try again.");
                    return;
                }

                const file = new File(
                    [blob],
                    `nid-${Date.now()}.jpg`,
                    {
                        type: "image/jpeg",
                        lastModified: Date.now(),
                    },
                );

                onCapture(file);
                onClose();
            },
            "image/jpeg",
            0.92,
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">
                        Take a photo
                    </h2>

                    <button
                        type="button"
                        onClick={() =>
                            setFacing((current) =>
                                current === "environment"
                                    ? "user"
                                    : "environment",
                            )
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-100 hover:cursor-pointer inline-flex items-center justify-center shadow-sm shadow-gray-600/70 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                        aria-label="Switch between front and rear cameras"
                    >
                        {facing === "environment"
                            ? "Switch camera"
                            : "Use rear camera"}
                    </button>
                </div>

                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="max-h-[60vh] w-full rounded-xl bg-black object-contain"
                />

                {starting && (
                    <p className="mt-3 text-sm text-gray-600">
                        Starting camera…
                    </p>
                )}

                {error && (
                    <p role="alert" className="mt-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {!error && !canSwitch && !starting && (
                    <p className="mt-2 text-xs text-gray-500">
                        If this device has only one camera, switching may not
                        be available.
                    </p>
                )}

                <div className="mt-4 flex gap-3">
                    <button
                        type="button"
                        onClick={takePhoto}
                        disabled={starting || !!error}
                        className="flex-1 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-400 w-full inline-flex items-center justify-center shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-emerald-600/20"
                    >
                        Capture photo
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 mt-3 w-full hover:cursor-pointer inline-flex items-center justify-center shadow-sm shadow-red-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}
