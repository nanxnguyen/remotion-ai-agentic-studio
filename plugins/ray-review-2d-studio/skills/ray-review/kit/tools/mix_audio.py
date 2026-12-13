"""Mix voiceover + bundled CC0 SFX + optional per-project BGM (ducked) and 2-pass master to -14.0 LUFS / -1 dBTP."""
import argparse
import json
import pathlib
import re
import subprocess

KIT_DIR = pathlib.Path(__file__).resolve().parent.parent


def _resolve_audio(proj: pathlib.Path, rel: str) -> pathlib.Path | None:
    for base in (proj, KIT_DIR, proj / "assets", KIT_DIR / "assets" / "sfx"):
        cand = base / rel
        if cand.exists():
            return cand
    return None


def _two_pass_loudnorm(in_wav: pathlib.Path, out_wav: pathlib.Path, target_i: float = -14.0, target_tp: float = -1.0) -> None:
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(in_wav),
            "-af", f"loudnorm=I={target_i}:TP={target_tp}:LRA=11:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, flags=re.DOTALL)
    if m:
        stats = json.loads(m.group(0))
        af = (
            f"loudnorm=I={target_i}:TP={target_tp}:LRA=11:linear=true:"
            f"measured_I={stats['input_i']}:measured_LRA={stats['input_lra']}:"
            f"measured_TP={stats['input_tp']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}"
        )
    else:
        af = f"loudnorm=I={target_i}:TP={target_tp}:LRA=11"
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(in_wav), "-af", af, "-ar", "48000", "-ac", "2", str(out_wav)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    args = ap.parse_args()
    proj = pathlib.Path(args.project)

    cfg = json.loads((proj / "config.json").read_text(encoding="utf-8")) if (proj / "config.json").exists() else {}
    aud_cfg = cfg.get("audio") or {}
    bgm_list = aud_cfg.get("bgm") or []
    bgm_db = float(aud_cfg.get("bgmDb", -21))
    sfx_db = float(aud_cfg.get("sfxDb", -10))
    target_i = float(aud_cfg.get("lufs", -14.0))
    target_tp = float(aud_cfg.get("tp", -1.0))

    voice = proj / "input" / "voiceover-paced.wav"
    if not voice.exists():
        voice = proj / "input" / "voiceover.wav"
    if not voice.exists():
        voice = proj / "input" / "voiceover.mp3"

    # Measure exact voice duration
    dur_out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(voice)],
        capture_output=True, text=True, check=True,
    )
    voice_dur = float(dur_out.stdout.strip())

    video_raw = proj / "build" / "video_raw.mp4"
    pre_master = proj / "build" / "audio_premaster.wav"
    out_audio = proj / "build" / "audio_master.wav"
    out_final = proj / "out" / "video-final.mp4"
    out_final.parent.mkdir(parents=True, exist_ok=True)
    pre_master.parent.mkdir(parents=True, exist_ok=True)

    sfx_path = proj / "timeline" / "sfx_events.json"
    sfx_events = json.loads(sfx_path.read_text(encoding="utf-8")) if sfx_path.exists() else []
    bgm_file = _resolve_audio(proj, bgm_list[0]) if bgm_list else None

    if not bgm_file and not sfx_events:
        _two_pass_loudnorm(voice, out_audio, target_i, target_tp)
    else:
        cmd = ["ffmpeg", "-y", "-i", str(voice)]
        filter_parts = ["[0:a]aresample=48000,aformat=channel_layouts=stereo[v0]"]
        mix_inputs = []
        inp_idx = 1

        if bgm_file:
            cmd += ["-stream_loop", "-1", "-i", str(bgm_file)]
            # Duck BGM under voice via sidechaincompress and set level to bgmDb
            filter_parts.append(
                f"[{inp_idx}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{voice_dur:.3f},"
                f"volume={bgm_db}dB[bgm_raw];"
                f"[v0]asplit=2[v_main][v_sc];"
                f"[bgm_raw][v_sc]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=280[bgm_duck]"
            )
            mix_inputs.append("[v_main]")
            mix_inputs.append("[bgm_duck]")
            inp_idx += 1
        else:
            mix_inputs.append("[v0]")

        for ev in sfx_events:
            sf = _resolve_audio(proj, ev["file"])
            if not sf:
                continue
            ms = max(0, int(float(ev.get("time", 0)) * 1000))
            cmd += ["-i", str(sf)]
            tag = f"sfx{inp_idx}"
            filter_parts.append(
                f"[{inp_idx}:a]aresample=48000,aformat=channel_layouts=stereo,volume={sfx_db}dB,adelay={ms}|{ms}[{tag}]"
            )
            mix_inputs.append(f"[{tag}]")
            inp_idx += 1

        n_mix = len(mix_inputs)
        filter_parts.append(
            f"{''.join(mix_inputs)}amix=inputs={n_mix}:duration=first:normalize=0[mixed]"
        )
        cmd += ["-filter_complex", ";".join(filter_parts), "-map", "[mixed]", "-t", f"{voice_dur:.3f}", str(pre_master)]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        _two_pass_loudnorm(pre_master, out_audio, target_i, target_tp)

    if video_raw.exists():
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", str(video_raw),
                "-i", str(out_audio),
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-shortest", "-movflags", "+faststart",
                str(out_final),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        print(f"FINAL_VIDEO_READY: {out_final}")
    else:
        print(f"AUDIO_MASTER_READY: {out_audio}")


if __name__ == "__main__":
    main()
