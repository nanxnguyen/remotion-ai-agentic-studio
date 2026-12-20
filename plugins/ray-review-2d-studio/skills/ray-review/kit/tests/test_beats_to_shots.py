import pathlib
import sys
import unittest

KIT_DIR = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT_DIR / "tools"))

import beats_to_shots  # noqa: E402


class TestBeatsToShots(unittest.TestCase):
    def test_splits_beats_into_microshots_with_closeup_portrait_and_2d_ratio(self):
        words = []
        t = 0.0
        sample = (
            "Rời ghế CEO. Mất gần hai trăm triệu đô. Lương còn một đô. "
            "Đây là câu chuyện thật về ông Jensen Huang tại tập đoàn công nghệ lớn nhất thế giới."
        ).split()
        for w in sample:
            words.append({"word": w, "start": round(t, 2), "end": round(t + 0.45, 2)})
            t += 0.45

        beats = [
            {
                "id": "b01",
                "from_text": "Rời ghế CEO",
                "set": "nvda_crisis_hq",
                "cast": [
                    {"id": "HUANG_CAPITOL", "x": 0.34, "y": 0.72, "expr": "shocked", "speaking": True},
                    {"id": "HOST", "x": 0.68, "y": 0.72, "expr": "serious", "speaking": False},
                ],
                "do": {"type": "shock_freeze", "who": ["HUANG_CAPITOL"]},
                "media": {"mode": "polaroid", "src": "assets/jensen-keynote.jpg", "caption": "Rời ghế điều hành"},
            },
            {
                "id": "b02",
                "from_text": "Đây là câu chuyện",
                "set": "ray_editorial_desk",
                "cast": [{"id": "HOST", "x": 0.5, "y": 0.72, "expr": "neutral", "speaking": True}],
                "do": {"type": "present_keynote", "who": ["HOST"]},
            },
        ]

        shots = beats_to_shots.build_shots_from_beats(beats, words)
        self.assertGreaterEqual(len(shots), 3)
        self.assertEqual(shots[0]["start"], 0.0)
        for s in shots:
            if s["size"] == "closeup":
                self.assertEqual(len(s["cast"]), 1)
                self.assertEqual(s["cast"][0]["x"], 0.5)
        cast_shots = sum(1 for s in shots if not (s.get("media", {}).get("mode") == "cutaway"))
        self.assertGreaterEqual(cast_shots / len(shots), 0.6)


if __name__ == "__main__":
    unittest.main()
