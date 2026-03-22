/**
 * Maps backend error codes to user-friendly display messages.
 * When the backend sends a known `code`, this overrides the raw message.
 * Add entries here whenever a new backend error code is introduced.
 */
const ERROR_CODE_MESSAGES: Record<string, string> = {
  // Auth
  INVALID_CREDENTIALS: "Incorrect email or password. Please try again.",
  USER_NOT_FOUND: "No account found with that email address.",
  EMAIL_ALREADY_EXISTS: "An account with this email already exists.",
  REFRESH_TOKEN_MISSING: "Your session has expired. Please sign in again.",
  REFRESH_TOKEN_INVALID: "Your session is invalid. Please sign in again.",
  REFRESH_TOKEN_EXPIRED: "Your session has expired. Please sign in again.",

  // Storage
  NODE_NOT_FOUND: "This file or folder could not be found.",
  NODE_UNAVAILABLE: "This item is no longer available.",
  FOLDER_NOT_FOUND: "The folder could not be found.",
  FOLDER_UNAVAILABLE: "This folder is no longer available.",
  FILE_NOT_FOUND: "The file could not be found.",
  FILE_UNAVAILABLE: "This file is no longer available.",
  SIBLING_NAME_CONFLICT: "A folder with this name already exists here.",
  PARENT_FOLDER_NOT_FOUND: "The destination folder could not be found.",
  INVALID_PARENT_NODE: "Files can only be placed inside folders.",
  FILE_STORAGE_METADATA_MISSING: "File metadata is missing. Please re-upload the file.",

  // Permissions
  FORBIDDEN: "You don't have permission to perform this action.",

  // Sharing
  TARGET_USER_NOT_FOUND: "The user you're trying to share with doesn't exist.",
  INVALID_SHARE_TARGET: "You cannot share an item with yourself.",
  SHARE_ALREADY_EXISTS: "This item is already shared with that user.",
  SHARE_NOT_FOUND: "The share record could not be found.",

  // Public links
  PUBLIC_LINK_NOT_FOUND: "This shared link doesn't exist or has been removed.",
  PUBLIC_LINK_EXPIRED: "This shared link has expired.",
  PUBLIC_LINK_TARGET_UNAVAILABLE: "The item this link points to is no longer available.",
  FORBIDDEN_SCOPE: "Access denied: this item is outside the shared scope.",
  INVALID_PUBLIC_FOLDER_NODE: "This shared link doesn't support folder browsing.",
  INVALID_PUBLIC_FILE_NODE: "This shared link doesn't point to a downloadable file.",

  // Trash
  TRASH_ITEM_NOT_FOUND: "This item could not be found in the trash.",
  ITEM_NOT_IN_TRASH: "This item is not in the trash.",

  // File versions
  NOT_A_FILE: "Version history is only available for files.",
  VERSION_NOT_FOUND: "The requested file version could not be found.",
  DIFF_UNSUPPORTED_FORMAT: "Diff preview is not available for this file type.",
  DIFF_FILE_TOO_LARGE: "This file is too large to preview a diff.",

  // Search
  SEARCH_QUERY_REQUIRED: "Please enter a search term.",
};



/**
 * Extracts a user-friendly error message from an API error.
 * Handles deeply nested RTK Query error objects.
 */
export function getApiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (!error) return fallback;
  if (typeof error === "string") return error;

  if (typeof error === "object" && error !== null) {
    // Safely extract a string value from an object tree up to 3 levels deep
    const safeExtract = (obj: any, keys: string[], depth = 0): string | undefined => {
      if (depth > 3 || !obj || typeof obj !== "object") return undefined;

      // 1. Direct properties
      for (const key of keys) {
        if (typeof obj[key] === "string" && obj[key].trim().length > 0) {
          return obj[key];
        }
      }

      // 2. Common RTK nesting patterns
      if (obj.data && typeof obj.data === "object") {
        const nested = safeExtract(obj.data, keys, depth + 1);
        if (nested) return nested;
      }

      if (obj.error && typeof obj.error === "object") {
        const nested = safeExtract(obj.error, keys, depth + 1);
        if (nested) return nested;
      }

      // 3. Zod validation arrays: { errors: { name: ["too short"] } }
      if (obj.errors && typeof obj.errors === "object") {
        const firstKey = Object.keys(obj.errors)[0];
        if (firstKey && Array.isArray(obj.errors[firstKey]) && typeof obj.errors[firstKey][0] === "string") {
          return obj.errors[firstKey][0];
        }
      }

      return undefined;
    };

    // 1. Try code-based map first
    const code = safeExtract(error, ["code", "errorCode"]);
    if (code && ERROR_CODE_MESSAGES[code]) {
      return ERROR_CODE_MESSAGES[code];
    }

    // 2. Fall back to server message
    const message = safeExtract(error, ["message", "msg"]);
    if (message && message.toLowerCase() !== "internal server error") {
      return message;
    }

    const anyError = error as any;
    if (anyError.message && typeof anyError.message === "string") {
      return anyError.message;
    }
  }

  return fallback;
}