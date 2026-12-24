import unittest

import numpy as np
from score import DATA, distribution, evaluate_poses, read


class ScoreTests(unittest.TestCase):
    def test_distribution_shape(self):
        a = np.arange(1500)
        self.assertEqual(distribution(a, a[::-1]), 100)
        # All values beyond the top boundary overlap only the highest decile.
        self.assertEqual(distribution(a, np.repeat(1800, 1500)), 10)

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
