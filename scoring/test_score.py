import unittest

import numpy as np
from score import CH, DATA, distribution, evaluate_poses, read, shot_breakdown


class ScoreTests(unittest.TestCase):
    def test_distribution_shape(self):
        a = np.arange(1500)
        self.assertEqual(distribution(a, a[::-1]), 100)
        # All values beyond the top boundary overlap only the highest decile.
        self.assertEqual(distribution(a, np.repeat(1800, 1500)), 10)

    def test_shot_boundaries_and_first_peak(self):
        a = np.zeros(7, dtype=[(key, float) for key in CH])
        a["motion"] = [0, 4, 4, 99, 1, 3, 55]
        a["edges"] = [1, 2, 3, 9, 1, 5, 7]
        out = shot_breakdown(a, a, [(0, "turn"), (3, "exit"), (6, "flash")])
        self.assertEqual(out["motion"]["rows"], [
            {"mean": 4, "peak": 4, "at": 2},
            {"mean": 2, "peak": 3, "at": 6}, None
        ])
        self.assertEqual(out["edges"]["rows"][1], {"mean": 5, "peak": 9, "at": 4})
        self.assertEqual(out["edges"]["rows"][2]["at"], 7)
        self.assertEqual(out["edges"]["band"], [1, 7.8])

    def test_known_wheel_motion(self):
        size = 100
        p = {"px": np.arange(size) * 1.32, "py": np.zeros(size), "yaw": np.zeros(size)}
        for k in range(4):
            p[f"x{k}"] = p["px"]
            p[f"y{k}"] = p["py"]
            p[f"z{k}"] = np.full(size, 0.35)
            p[f"heading{k}"] = np.zeros(size)
            p[f"spin{k}"] = np.mod(p["px"] / 0.35, 2 * np.pi)
        telemetry = {"replay": 90, "speed": np.full(size, 237.6), "slip": np.zeros(size)}
        errors = evaluate_poses(p, telemetry)
        self.assertTrue(np.isnan(errors["roll_error_mm"][0]))
        for a in errors.values():
            self.assertEqual(a.size, 90)
            self.assertLess(np.nanmax(a), 1e-8)
        p["z0"][31] = 0.36
        p["spin1"][40] += 0.04
        errors = evaluate_poses(p, telemetry)
        self.assertAlmostEqual(errors["hub_gap_mm"][31], 10)
        self.assertAlmostEqual(errors["roll_error_mm"][40], 3.5)

    def test_all_inputs_are_present(self):
        for p in DATA.glob("motion-*.csv"):
            read(p.name)
            read(p.name.replace("motion", "image"))
        read("reference.csv")
