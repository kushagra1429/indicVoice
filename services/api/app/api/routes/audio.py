
from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.config import settings
from app.schemas.audio import AudioUploadResponse
from app.services.audio_storage import (
    AudioValidationError,
    save_audio,
)


router = APIRouter(prefix="/api/audio", tags=["Audio"])


@router.post(
    "/upload",
    response_model=AudioUploadResponse,
)
async def upload_audio(
    file: UploadFile = File(...),
) -> AudioUploadResponse:

    try:
        stored = await save_audio(
            file=file,
            recordings_dir=settings.RECORDINGS_DIR,
            max_size_mb=settings.MAX_AUDIO_SIZE_MB,
        )

    except AudioValidationError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc

    print(
        "[IndicVoice] Audio uploaded:",
        {
            "filename": stored.filename,
            "content_type": stored.content_type,
            "size_bytes": stored.size_bytes,
            "path": str(stored.path),
        },
    )

    return AudioUploadResponse(
        filename=stored.filename,
        content_type=stored.content_type,
        size_bytes=stored.size_bytes,
        message="Audio uploaded successfully",
    )
