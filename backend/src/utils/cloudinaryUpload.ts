import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../lib/cloudinary";
import { AppError } from "./AppError";
import httpStatus from "http-status"

export function uploadNidImage(
    buffer: Buffer,
): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                {
                    resource_type: "image",
                    folder: "nid-images",
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    if (!result) {
                        reject(
                            new AppError(
                                httpStatus.INTERNAL_SERVER_ERROR,
                                "No result returned from Cloudinary",
                            ),
                        );
                        return;
                    }

                    resolve(result);
                },
            )
            .end(buffer);
    });
}

export async function deleteNidImage(publicId: string): Promise<void> {
    const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true,
    });

    if (result.result !== "ok" && result.result !== "not found") {
        throw new Error(
            `Could not delete previous NID image: ${publicId}. Cloudinary result: ${result.result}`,
        );
    }
}