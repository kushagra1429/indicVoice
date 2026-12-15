
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  createAudioFile,
  getSupportedAudioMimeType,
  requestMicrophone,
  stopMediaStream,
} from "@/lib/audio/recorder";

import { uploadAudio } from "@/lib/api/audio";

import type {
  AudioUploadResponse,
  RecordedAudio,
  RecorderStatus,
} from "@/types/audio";

export function useAudioRecorder() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [recording, setRecording] = useState<RecordedAudio | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [uploadResult, setUploadResult] =
    useState<AudioUploadResponse | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingRef = useRef<RecordedAudio | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef<number>(0);
  const activeRef = useRef(false);
  const mountedRef = useRef(true);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const releaseMicrophone = useCallback(() => {
    if (mediaStreamRef.current) {
      stopMediaStream(mediaStreamRef.current);
      mediaStreamRef.current = null;
    }
  }, []);

  const discardRecording = useCallback(() => {
    if (recordingRef.current) {
      URL.revokeObjectURL(recordingRef.current.url);
      recordingRef.current = null;
    }

    setRecording(null);
    setUploadResult(null);
    setDuration(0);
    setError(null);
    setStatus("idle");
  }, []);

  const startRecording = useCallback(async () => {
    if (activeRef.current) return;
    activeRef.current = true;

    discardRecording();
    chunksRef.current = [];

    try {
      const stream = await requestMicrophone();

      if (!mountedRef.current) {
        stopMediaStream(stream);
        return;
      }

      mediaStreamRef.current = stream;

      const mimeType = getSupportedAudioMimeType();

      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined
      );

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        clearTimer();
        releaseMicrophone();
        activeRef.current = false;

        if (mountedRef.current) {
          setError("An audio recording error occurred.");
          setStatus("error");
        }
      };

      recorder.onstop = () => {
        clearTimer();
        releaseMicrophone();
        mediaRecorderRef.current = null;
        activeRef.current = false;

        if (!mountedRef.current) return;

        if (chunksRef.current.length === 0) {
          setError("No audio was captured.");
          setStatus("error");
          return;
        }

        const file = createAudioFile(
          chunksRef.current,
          recorder.mimeType
        );

        const audio: RecordedAudio = {
          file,
          url: URL.createObjectURL(file),
          durationSeconds:
            (performance.now() - startedAtRef.current) / 1000,
        };

        recordingRef.current = audio;
        setRecording(audio);
        setStatus("idle");
        chunksRef.current = [];
      };

      startedAtRef.current = performance.now();

      recorder.start();

      setDuration(0);
      setStatus("recording");

      timerRef.current = setInterval(() => {
        if (!mountedRef.current) return;

        setDuration(
          (performance.now() - startedAtRef.current) / 1000
        );
      }, 100);
    } catch (err) {
      releaseMicrophone();
      activeRef.current = false;

      if (mountedRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to start recording."
        );
        setStatus("error");
      }
    }
  }, [clearTimer, discardRecording, releaseMicrophone]);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;

    if (recorder?.state === "recording") {
      recorder.stop();
    }
  }, []);

  const sendRecording = useCallback(async () => {
    if (!recordingRef.current || activeRef.current) return;

    setStatus("uploading");
    setError(null);
    setUploadResult(null);

    try {
      const result = await uploadAudio(recordingRef.current.file);

      if (!mountedRef.current) return;

      setUploadResult(result);
      setStatus("success");
    } catch (err) {
      if (!mountedRef.current) return;

      setError(
        err instanceof Error ? err.message : "Upload failed."
      );
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      clearTimer();

      const recorder = mediaRecorderRef.current;
      if (recorder?.state === "recording") {
        recorder.onstop = null;
        recorder.stop();
      }

      releaseMicrophone();

      if (recordingRef.current) {
        URL.revokeObjectURL(recordingRef.current.url);
        recordingRef.current = null;
      }
    };
  }, [clearTimer, releaseMicrophone]);

  return {
    status,
    recording,
    duration,
    error,
    uploadResult,
    startRecording,
    stopRecording,
    sendRecording,
    discardRecording,
  };
}
