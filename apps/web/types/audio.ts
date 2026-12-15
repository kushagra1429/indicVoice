
export type RecorderStatus =
  | "idle"
  | "recording"
  | "uploading"
  | "success"
  | "error";

export interface RecordedAudio {
  file: File;
  url: string;
  durationSeconds: number;
}

export interface AudioUploadResponse {
  filename: string;
  content_type: string;
  size_bytes: number;
  message: string;
}
