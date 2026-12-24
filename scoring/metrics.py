"""Usage: python3 metrics.py <MP4> <output.csv>. Requires NumPy and FFmpeg."""

import csv
import subprocess
import sys

import numpy as np


def measure(path, dst):
    args = [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-i",
        str(path),
        "-an",
        "-vf",
        "scale=480:270:flags=area",
        "-pix_fmt",
        "rgb24",
        "-f",
        "rawvideo",
        "pipe:1",
    ]
    proc = subprocess.Popen(args, stdout=subprocess.PIPE)
    previous = None
    with open(dst, "w", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(
            [
                "frame",
                "luma",
                "contrast",
                "colour",
                "edges",
                "motion",
                "highlights",
                "shadows",
                "whites",
            ]
        )
        for i in range(1500):
            frame = proc.stdout.read(480 * 270 * 3)
            assert len(frame) == 480 * 270 * 3, f"missing frame {i + 1}"
            a = (
                np.frombuffer(frame, dtype="uint8")
                .reshape((270, 480, 3))[27:232, 8:-8]
                .astype("f")
            )
            y = 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
            delta = abs(y - previous).mean() if previous is not None else 0.0
            previous = y
            values = [
                y.mean(),
                y.std(),
                (abs(a[:, :, 2] - a[:, :, 1]) + abs(a[:, :, 0] - a[:, :, 1])).mean(),
                (abs(np.diff(y, axis=1)).mean() + abs(np.diff(y, axis=0)).mean()) / 2,
                delta,
                np.mean(y > 210) * 100,
                np.mean(y < 16) * 100,
                np.mean(y >= 251) * 100,
            ]
            writer.writerow([i + 1] + [f"{v:.5f}" for v in values])
    assert not proc.stdout.read(1) and proc.wait() == 0


if __name__ == "__main__":
    measure(*sys.argv[1:])
