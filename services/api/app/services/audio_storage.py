
from dataclasses import dataclass
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile


ALLOWED_FORMATS = {
    "webm": "audio/webm",
    "m4a": "audio/mp4",
    "ogg": "audio/ogg",
}

CHUNK_SIZE = 1024 * 1024  # 1 MB


class AudioValidationError(Exception):
    pass


@dataclass
class StoredAudio:
    filename: str
    content_type: str
    size_bytes: int
    path: Path


def detect_audio_format(header: bytes) -> str | None:
    """
    Basic container signature checks.

    This is not a full audio decoder or security scanner.
    """

    if header.startswith(b"\x1a\x45\xdf\xa3"):
        return "webm"

    if len(header) >= 12 and header[4:8] == b"ftyp":
        return "m4a"

    if header.startswith(b"OggS"):
        return "ogg"

    return None


async def save_audio(
    file: UploadFile,
    recordings_dir: Path,
    max_size_mb: int,
) -> StoredAudio:
    max_bytes = max_size_mb * 1024 * 1024

    header = await file.read(32)
    await file.seek(0)

    detected_format = detect_audio_format(header)

    if detected_format is None:
        raise AudioValidationError(
            "Unsupported audio container. "
            "Expected WebM, MP4/M4A, or Ogg."
        )

    content_type = ALLOWED_FORMATS[detected_format]

    recordings_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid4().hex}.{detected_format}"
    destination = recordings_dir / filename

    size_bytes = 0

    try:
        with destination.open("xb") as output:
            while True:
                chunk = await file.read(CHUNK_SIZE)

                if not chunk:
                    break

                size_bytes += len(chunk)

                if size_bytes > max_bytes:
                    raise AudioValidationError(
                        f"Audio exceeds the {max_size_mb} MB limit."
                    )

                output.write(chunk)

        if size_bytes == 0:
            raise AudioValidationError("Audio file is empty.")

        return StoredAudio(
            filename=filename,
            content_type=content_type,
            size_bytes=size_bytes,
            path=destination,
        )

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    finally:
        await file.close()
