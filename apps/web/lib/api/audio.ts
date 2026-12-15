
import type { AudioUploadResponse } from "@/types/audio";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function uploadAudio(
  file: File,
  signal?: AbortSignal
): Promise<AudioUploadResponse> {
    const formData = new FormData();

    formData.append("file", file, file.name);

    const response = await fetch(`${API_BASE_URL}/api/audio/upload`, {
    method: "POST",
    body: formData,
    signal,
    });

    if (!response.ok) {
    let message = `Upload failed (${response.status})`;

    try {
        const errorBody = await response.json();
        if (typeof errorBody.detail === "string") {
        message = errorBody.detail;
        }
    } catch {
        // Preserve the HTTP error if the body is not JSON.
    }
    console.error("[IndicVoice] Audio upload failed:", {
        status: response.status,
        statusText: response.statusText,
        message,
    });

    throw new Error(message);
    }

    const data: AudioUploadResponse = await response.json();

    console.log("[IndicVoice] Audio upload response:", data);

    return data;
}
