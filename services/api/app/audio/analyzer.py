
from dataclasses import dataclass

import numpy as np


@dataclass(frozen=True)
class AudioAnalysis:
    sample_rate: int
    duration_seconds: float
    total_samples: int
    peak_amplitude: float
    rms_amplitude: float
    rms_dbfs: float
    peak_dbfs: float
    clipping_ratio: float
    low_energy_ratio: float


def analyze_audio(
    audio: np.ndarray,
    sample_rate: int,
    clipping_threshold: float = 0.999,
    silence_threshold_dbfs: float = -45.0,
    frame_duration_ms: int = 20,
) -> AudioAnalysis:
    """
    Analyze a mono Float32 waveform.

    Low-energy ratio is calculated using frame-level RMS.
    It is not a replacement for voice activity detection.
    """

    if audio.ndim != 1:
        raise ValueError("Expected a mono 1D waveform.")

    if audio.size == 0:
        raise ValueError("Cannot analyze empty audio.")

    if sample_rate <= 0:
        raise ValueError("Sample rate must be positive.")

    if not np.all(np.isfinite(audio)):
        raise ValueError("Audio contains non-finite values.")

    signal = audio.astype(np.float64, copy=False)

    peak = float(np.max(np.abs(signal)))
    rms = float(np.sqrt(np.mean(signal ** 2)))

    eps = 1e-12

    peak_dbfs = float(20 * np.log10(max(peak, eps)))
    rms_dbfs = float(20 * np.log10(max(rms, eps)))

    clipping_ratio = float(
        np.mean(np.abs(signal) >= clipping_threshold)
    )

    frame_size = max(
        1,
        round(sample_rate * frame_duration_ms / 1000),
    )

    frame_rms_values = []

    for start in range(0, len(signal), frame_size):
        frame = signal[start:start + frame_size]

        frame_rms = np.sqrt(np.mean(frame ** 2))
        frame_rms_values.append(frame_rms)

    frame_rms_values = np.asarray(frame_rms_values)

    frame_dbfs = 20 * np.log10(
        np.maximum(frame_rms_values, eps)
    )

    low_energy_ratio = float(
        np.mean(frame_dbfs < silence_threshold_dbfs)
    )

    return AudioAnalysis(
        sample_rate=sample_rate,
        duration_seconds=len(audio) / sample_rate,
        total_samples=len(audio),
        peak_amplitude=peak,
        rms_amplitude=rms,
        rms_dbfs=rms_dbfs,
        peak_dbfs=peak_dbfs,
        clipping_ratio=clipping_ratio,
        low_energy_ratio=low_energy_ratio,
    )
