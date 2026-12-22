
import json
import subprocess
from pathlib import Path
import numpy as np

class AudioProcessingError(Exception):
    pass


def inspect_audio(file_path: Path) -> dict:
    """
    Extract audio metadata using ffprobe.

    Does not modify or decode the source file.
    """

    command = [
        "ffprobe",
        "-v", "error",
        "-select_streams", "a:0",
        "-show_entries",
        "stream=codec_name,sample_rate,channels,channel_layout",
        "-show_entries",
        "format=duration,format_name,bit_rate",
        "-of", "json",
        str(file_path),
    ]

    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=15,
            check=True,
        )
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as exc:
        raise AudioProcessingError(
            "Unable to inspect the uploaded audio."
        ) from exc
    except FileNotFoundError as exc:
        raise AudioProcessingError(
            "ffprobe is not installed or is not on PATH."
        ) from exc

    metadata = json.loads(result.stdout)

    streams = metadata.get("streams", [])

    if not streams:
        raise AudioProcessingError("No audio stream found.")

    stream = streams[0]
    format_info = metadata.get("format", {})

    duration = format_info.get("duration")
    bit_rate = format_info.get("bit_rate")

    return {
        "codec": stream.get("codec_name"),
        "sample_rate": int(stream["sample_rate"])
            if stream.get("sample_rate") else None,
        "channels": stream.get("channels"),
        "channel_layout": stream.get("channel_layout"),
        "duration_seconds": float(duration)
            if duration is not None else None,
        "bit_rate": int(bit_rate)
            if bit_rate is not None else None,
        "container": format_info.get("format_name"),
    }

import numpy as np


def decode_audio(file_path: Path) -> tuple[np.ndarray, int]:
    """
    Decode an audio file to mono Float32 PCM.

    Preserves the input sample rate.
    Does not modify the original recording.
    """

    metadata = inspect_audio(file_path)

    sample_rate = metadata["sample_rate"]

    if sample_rate is None or sample_rate <= 0:
        raise AudioProcessingError("Invalid audio sample rate.")

    command = [
        "ffmpeg",
        "-v", "error",
        "-i", str(file_path),
        "-map", "0:a:0",
        "-f", "f32le",
        "-acodec", "pcm_f32le",
        "-ac", "1",
        "-ar", str(sample_rate),
        "pipe:1",
    ]

    try:
        result = subprocess.run(
            command,
            capture_output=True,
            check=True,
            timeout=30,
        )
    except subprocess.TimeoutExpired as exc:
        raise AudioProcessingError(
            "Audio decoding timed out."
        ) from exc
    except subprocess.CalledProcessError as exc:
        raise AudioProcessingError(
            f"FFmpeg decoding failed: {exc.stderr.decode(errors='replace')}"
        ) from exc

    audio = np.frombuffer(
        result.stdout,
        dtype="<f4",
    ).copy()

    if audio.size == 0:
        raise AudioProcessingError("Decoded audio is empty.")

    if not np.all(np.isfinite(audio)):
        raise AudioProcessingError(
            "Decoded audio contains non-finite values."
        )

    return audio, sample_rate
