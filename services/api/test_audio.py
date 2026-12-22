
from pathlib import Path

import numpy as np

from app.audio.decoder import inspect_audio, decode_audio


recordings_dir = Path("recordings")

files = [
    path
    for path in recordings_dir.iterdir()
    if path.is_file()
]

if not files:
    raise RuntimeError("No recordings found.")

latest_file = max(
    files,
    key=lambda path: path.stat().st_mtime,
)

metadata = inspect_audio(latest_file)

audio, sample_rate = decode_audio(latest_file)

print("\n[IndicVoice] Audio Metadata")
print("---------------------------")

for key, value in metadata.items():
    print(f"{key}: {value}")

print("\n[IndicVoice] Decoded Audio")
print("---------------------------")

print("Sample rate:", sample_rate)
print("Shape:", audio.shape)
print("Data type:", audio.dtype)
print("Total samples:", len(audio))
print("Duration:", len(audio) / sample_rate)
print("Minimum amplitude:", np.min(audio))
print("Maximum amplitude:", np.max(audio))
print("First 10 samples:", audio[:10])


from dataclasses import asdict

from app.audio.analyzer import analyze_audio


analysis = analyze_audio(audio, sample_rate)

print("\n[IndicVoice] Signal Analysis")
print("---------------------------")

for key, value in asdict(analysis).items():
    print(f"{key}: {value}")
