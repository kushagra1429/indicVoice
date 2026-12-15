
const SUPPORTED_MIME_TYPES = [
  "audio/webm;codecs=opus",
  "audio/mp4",
  "audio/webm",
];

export function getSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("MediaRecorder is not supported in this browser.");
  }

  return (
    SUPPORTED_MIME_TYPES.find((type) =>
      MediaRecorder.isTypeSupported(type)
    ) ?? ""
  );
}

export function getAudioExtension(mimeType: string): string {
  if (mimeType.includes("mp4")) return "m4a";
  if (mimeType.includes("webm")) return "webm";
  if (mimeType.includes("ogg")) return "ogg";
  return "bin";
}

export async function requestMicrophone(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error(
      "Microphone access is unavailable. Use HTTPS or localhost."
    );
  }

  return navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  });
}

export function stopMediaStream(stream: MediaStream): void {
  stream.getTracks().forEach((track) => track.stop());
}

export function createAudioFile(
  chunks: Blob[],
  mimeType: string
): File {
  const actualType =
    chunks[0]?.type || mimeType || "application/octet-stream";

  const blob = new Blob(chunks, { type: actualType });
  const extension = getAudioExtension(actualType);

  return new File(
    [blob],
    `indicvoice-${Date.now()}.${extension}`,
    {
      type: actualType,
      lastModified: Date.now(),
    }
  );
}
