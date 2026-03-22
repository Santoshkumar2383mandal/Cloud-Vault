import { useState, useMemo } from "react";
import {
    useGenerateUploadSignatureMutation,
    useCreateFileNodeMutation,
} from "../services/storageApi";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { getCloudinaryResourceType } from "../utils/storage/getCloudinaryResourceType";
import { getFileExtension } from "../utils/storage/getFileExtension";
import { uploadFileToCloudinary } from "../utils/storage/uploadFileToCloudinary";

// Allowed file formats. This must mirror the upload preset restrictions in Cloudinary.
const ALLOWED_MIME_TYPES = new Set([
    "image/png",
    "image/jpeg",
    "image/svg+xml",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain",
    "application/zip",
    "application/x-rar-compressed",
    "application/vnd.rar",
    "audio/mpeg",
    "video/mp4",
]);

const ALLOWED_EXTENSIONS_LABEL =
    "PNG, JPG/JPEG, SVG, PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, TXT, ZIP, RAR, MP3, MP4";

type UseCloudinaryUploadProps = {
    parentId: string | null;
    onSuccess?: (isNewVersion: boolean) => void;
};

export function useCloudinaryUpload({ parentId, onSuccess }: UseCloudinaryUploadProps) {
    const [localError, setLocalError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const [generateSignature, { isLoading: isSigning, error: signError }] =
        useGenerateUploadSignatureMutation();
    const [createFileNode, { isLoading: isCreatingFile, error: createError }] =
        useCreateFileNodeMutation();

    const apiErrorMessage = useMemo(() => {
        if (localError) return localError;
        if (signError) return getApiErrorMessage(signError, "Failed to prepare upload.");
        if (createError) return getApiErrorMessage(createError, "Failed to save file metadata.");
        return null;
    }, [localError, signError, createError]);

    const isLoading = isSigning || isUploading || isCreatingFile;

    const resetError = () => setLocalError(null);

    const uploadFile = async (file: File) => {
        setLocalError(null);

        // Validate allowed file type before any network call
        if (!ALLOWED_MIME_TYPES.has(file.type)) {
            setLocalError(
                `File type "${file.type || file.name.split(".").pop()}" is not allowed. ` +
                `Supported formats: ${ALLOWED_EXTENSIONS_LABEL}.`
            );
            return false;
        }

        // 10MB client-side size limit
        if (file.size > 10 * 1024 * 1024) {
            setLocalError("File exceeds the maximum upload size of 10MB.");
            return false;
        }

        setIsUploading(true);

        try {
            // 2. Generate backend signature
            const signatureResponse = await generateSignature({
                fileName: file.name,
                folderId: parentId,
                mimeType: file.type || "application/octet-stream",
            }).unwrap();

            // 3. Upload raw file payload directly to Cloudinary
            const cloudinaryResponse = await uploadFileToCloudinary({
                file,
                signatureData: signatureResponse.data
            });

            // 4. Save file metadata node in our backend database
            // The backend returns the Node but also if it created a new version we can 
            // determine it if the node already exists. (Actually the backend just returns the node).
            // We can check if the response has updated vs created, or just say success.
            const response = await createFileNode({
                name: file.name,
                parentId,
                mimeType: file.type || "application/octet-stream",
                size: file.size,
                extension: getFileExtension(file.name),
                cloudinaryPublicId: cloudinaryResponse.public_id,
                cloudinaryResourceType: getCloudinaryResourceType(file),
            }).unwrap();

            // We can infer it's a new version if the created node's createdAt 
            // is significantly older than its updatedAt, or if we explicitly returned it. 
            // For now, we'll just check if the backend response data differs.
            // If the backend `createFileNode` returns the node, let's look at createdAt vs updatedAt
            const isNewVersion = response.data.createdAt !== response.data.updatedAt;

            if (onSuccess) onSuccess(isNewVersion);
            return { success: true, isNewVersion };
        } catch (error: unknown) {
            const rawError = getApiErrorMessage(error, "File upload failed.");

            // Parse a Cloudinary rejection into a user-friendly sentence.
            // The raw error may contain JSON like: {"error":{"message":"..."}}
            let friendlyError = rawError;
            try {
                const jsonStartIndex = rawError.indexOf("{");
                if (jsonStartIndex !== -1) {
                    const parsed = JSON.parse(rawError.slice(jsonStartIndex)) as {
                        error?: { message?: string };
                    };
                    if (parsed.error?.message) {
                        const msg = parsed.error.message;
                        if (msg.toLowerCase().includes("format") || msg.toLowerCase().includes("not allowed")) {
                            friendlyError = `This file type is not supported. Allowed formats: ${ALLOWED_EXTENSIONS_LABEL}.`;
                        } else if (msg.toLowerCase().includes("signature")) {
                            friendlyError = "Upload rejected due to a security signature mismatch. Please refresh and try again.";
                        } else {
                            friendlyError = `Upload failed: ${msg}`;
                        }
                    }
                }
            } catch {
                // JSON parse failed – fall back to the raw error message.
            }

            setLocalError(friendlyError);
            return { success: false, isNewVersion: false };
        } finally {
            setIsUploading(false);
        }
    };

    return {
        uploadFile,
        isLoading,
        error: apiErrorMessage,
        resetError,
    };
}
