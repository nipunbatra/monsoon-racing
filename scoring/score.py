"""Build a web scorecard and a row for every presentation frame.
Run from the folder containing data/. Reads JSON telemetry from ../src.
"""

import csv
import json
import re
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent
DATA = HERE / "data"
CH = ("luma", "contrast", "colour", "edges", "motion", "highlights")


def read(file):
    d = np.genfromtxt(DATA / file, delimiter=",", names=True)
    assert len(d) == 1500 and np.all(d["frame"] == np.arange(1500) + 1), file
    assert all(np.isfinite(d[col]).all() for col in d.dtype.names), file
    return d


def distribution(ref, observed):
    # Use reference percentiles for six bins, including open-ended tails.
    bins = np.r_[-np.inf, np.percentile(ref, [10, 25, 50, 75, 90]), np.inf]

    def share(a):
        return np.histogram(a, bins)[0] / len(a)

    return round(float(np.minimum(share(ref), share(observed)).sum() * 100), 1)


def evaluate_poses(pose, trace):
    # Real time only. There is a timing discontinuity at the start of the replay.
    m = trace["replay"]
    pos = np.column_stack([pose["px"], pose["py"]])[:m]
    v = np.gradient(pos, axis=0) * 50
    speed = np.linalg.norm(v, axis=1) * 3.6
    speed_error = abs(speed - trace["speed"][:m])
    angles = np.unwrap(pose["yaw"][:m]) - np.unwrap(np.arctan2(v[:, 1], v[:, 0]))
    slip_error = abs(angles * 180 / np.pi - np.array(trace["slip"][:m]))
    gaps = []
    roll = []
    for k in range(4):

        def get(c, wheel=k):
            return pose[c + str(wheel)][:m]

        xy = np.column_stack([get("x"), get("y")])
        heading = np.unwrap(get("heading"))
        mid = (heading[1:] + heading[:-1]) / 2
        ds = (np.diff(xy, axis=0) * np.column_stack((np.cos(mid), np.sin(mid)))).sum(axis=1)
        # A wheel can turn more than half a revolution in a single interval.
        # Choose the nearest full turn to the projected travel.
        missed = np.diff(get("spin")) * 0.35 - ds
        circumference = 2 * np.pi * 0.35
        err = abs(missed - np.round(missed / circumference) * circumference)
        roll.append(np.r_[np.nan, 1000 * err])
        gaps.append(abs(get("z") - 0.35) * 1000)
    return {
        "speed_error_kmh": speed_error,
        "slip_error_deg": slip_error,
        "hub_gap_mm": np.max(gaps, axis=0),
        "roll_error_mm": np.mean(roll, axis=0),
    }


def stats(a):
    j = int(np.nanargmax(a))
    return {
        "p95": round(float(np.nanpercentile(a, 95)), 3),
        "max": round(float(a[j]), 3),
        "at": j + 1,
    }


def image_scores(ref, img):
    scores = {}
    for c in CH:
        z = slice(1, None) if c == "motion" else slice(None)
        scores[c] = distribution(ref[c][z], img[c][z])
    return scores


def shot_breakdown(ref, img, shots):
    """Measure each shot and retain one-based links to the first peak."""
    starts = [s for s, _ in shots]
    assert starts[0] == 0 and starts == sorted(set(starts)) and starts[-1] < len(img)
    out = {}
    for key in CH:
        skip = int(key == "motion")
        band = np.percentile(ref[key][skip:], [10, 90]).round(3).tolist()
        rows = []
        for first, end in zip(starts, starts[1:] + [len(img)]):
            first += skip
            segment = img[key][first:end]
            if not len(segment):
                rows.append(None)
                continue
            peak = int(np.argmax(segment))
            rows.append({
                "mean": round(float(segment.mean()), 3),
                "peak": round(float(segment[peak]), 3),
                "at": first + peak + 1,
            })
        out[key] = {"band": band, "rows": rows}
    return out


if __name__ == "__main__":
    ref = read("reference.csv")
    rows = []
    record = {}
    source = ROOT / "src"
    cuts = sorted(
        [
            int(re.fullmatch(r"run(\d+)\.json", p.name).group(1))
            for p in source.glob("run[0-9]*.json")
        ]
    )
    if not cuts:
        raise ValueError("No telemetry files found")
    for number in cuts:
        cut = str(number)
        path = DATA / f"motion-{cut}.csv"
        trace = json.loads((ROOT / "src" / f"run{cut}.json").read_text())
        assert trace["fps"] == 50 and len(trace["speed"]) == 1500
        physical = evaluate_poses(read(path.name), trace)
        kin = {key: stats(v) for key, v in physical.items()}
        print("Cut", cut, "P95", *[round(d["p95"], 3) for d in kin.values()])
        img = read(f"image-{cut}.csv")
        scores = image_scores(ref, img)
        print(scores, "means", *[round(float(np.mean(img[c])), 1) for c in CH])
        dark = stats(img["shadows"])
        white = stats(img["whites"])
        record[cut] = {"overlap": scores, "geometry": kin, "dark": dark, "white": white}
        record[cut]["byShot"] = shot_breakdown(ref, img, trace["shots"])
        for i in range(1500):
            shot = next(t for start, t in reversed(trace["shots"]) if i >= start)
            rows.append(
                [cut, i + 1, f"{i / 50:.2f}", shot]
                + [img[x][i] for x in CH + ("shadows", "whites")]
                + [
                    round(float(v[i]), 4) if i < len(v) and np.isfinite(v[i]) else ""
                    for v in physical.values()
                ]
            )
    if len(record) == len(cuts):
        (ROOT / "src" / "scores.json").write_text(json.dumps(record, indent=2) + "\n")
        with open(ROOT / "docs" / "frame-data.csv", "w", newline="") as f:
            writer = csv.writer(f, lineterminator="\n")
            writer.writerow(
                [
                    "cut",
                    "frame",
                    "seconds",
                    "shot",
                    *CH[:-1],
                    "highlights_pct",
                    "shadows_pct",
                    "whites_pct",
                    *physical.keys(),
                ]
            )
            writer.writerows(rows)
