
"use client";

import { useAudioRecorder } from "@/hooks/useAudioRecorder";

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
}

export default function AudioRecorder() {
  const {
    status,
    recording,
    duration,
    error,
    uploadResult,
    startRecording,
    stopRecording,
    sendRecording,
    discardRecording,
  } = useAudioRecorder();

  const isRecording = status === "recording";
  const isUploading = status === "uploading";

  return (
    <section className="recorder-card">
      <div className="recorder-heading">
        <div className="microphone-icon">🎙️</div>
        <h2>Voice Recorder</h2>
        <p>Capture audio and send it to IndicVoice AI</p>
      </div>

      <div className="status-container">
        <span
          className={`status-dot ${
            isRecording ? "status-dot-active" : ""
          }`}
        />

        <span>
          {isRecording
            ? "Recording"
            : isUploading
              ? "Uploading"
              : status === "success"
                ? "Upload complete"
                : recording
                  ? "Ready to upload"
                  : "Ready"}
        </span>
      </div>

      <div className="timer">
        {formatTime(
          isRecording
            ? duration
            : recording?.durationSeconds ?? 0
        )}
      </div>

      <div className="button-group">
        {!isRecording ? (
          <button
            type="button"
            className="button button-primary"
            onClick={startRecording}
            disabled={isUploading}
          >
            {recording ? "Record Again" : "Start Recording"}
          </button>
        ) : (
          <button
            type="button"
            className="button button-danger"
            onClick={stopRecording}
          >
            Stop Recording
          </button>
        )}
      </div>

      {recording && !isRecording && (
        <div className="recording-preview">
          <h3>Recorded Audio</h3>

          <audio
            controls
            src={recording.url}
            className="audio-player"
          />

          <div className="file-details">
            <span>{recording.file.name}</span>
            <span>
              {(recording.file.size / 1024).toFixed(2)} KB
            </span>
          </div>

          <div className="button-group">
            <button
              type="button"
              className="button button-primary"
              onClick={sendRecording}
              disabled={isUploading}
            >
              {isUploading ? "Uploading..." : "Upload Audio"}
            </button>

            <button
              type="button"
              className="button button-secondary"
              onClick={discardRecording}
              disabled={isUploading}
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="message message-error" role="alert">
          {error}
        </div>
      )}

      {uploadResult && (
        <div className="message message-success" role="status">
          <strong>{uploadResult.message}</strong>
          <p>Filename: {uploadResult.filename}</p>
          <p>
            Size: {(uploadResult.size_bytes / 1024).toFixed(2)} KB
          </p>
          <p>Format: {uploadResult.content_type}</p>
        </div>
      )}

      <p className="recorder-note">
        Audio is recorded using your browser&apos;s supported
        format and uploaded without additional frontend
        conversion.
      </p>
    </section>
  );
}
