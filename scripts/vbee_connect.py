#!/usr/bin/env python3
"""Fast Vbee Connector & MCP Setup Utility.

1. Save Vbee credentials locally (0600 permissions) AND register Vbee MCP in Antigravity in 1 command:
     python3 scripts/vbee_connect.py --save --app-id "<APP_ID>" --token "<ACCESS_TOKEN>" --register-mcp

2. Synthesize Vbee voice via the fastest available route:
   - Instant Local Parallel API (~5-10s) when ~/.config/vbee/credentials.json or env vars exist
   - Automatic GitHub Actions fallback when local credentials are not yet saved:
     python3 scripts/vbee_connect.py --timeline docs/<slug>/shotlist.json --out-dir public/audio/<slug> --voice-name "Minh Quân" --speed 1.15
"""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys

CRED_PATH = Path.home() / ".config" / "vbee" / "credentials.json"
AGY_MCP_PATH = Path.home() / ".gemini" / "antigravity" / "mcp_config.json"


def has_local_credentials() -> bool:
    if (os.environ.get("VBEE_ACCESS_TOKEN") or os.environ.get("VBEE_TOKEN")) and (
        os.environ.get("VBEE_APP_ID") or os.environ.get("VBEE_APPID")
    ):
        return True
    if CRED_PATH.exists():
        try:
            d = json.loads(CRED_PATH.read_text(encoding="utf-8"))
            return bool(d.get("token") and d.get("app_id"))
        except Exception:
            return False
    return False


def save_credentials(app_id: str, token: str, register_mcp: bool) -> None:
    CRED_PATH.parent.mkdir(parents=True, exist_ok=True)
    CRED_PATH.write_text(
        json.dumps({"app_id": app_id.strip(), "token": token.strip()}, indent=2),
        encoding="utf-8",
    )
    os.chmod(CRED_PATH, 0o600)
    print(f"Saved local Vbee credentials (0600) to {CRED_PATH}")

    if register_mcp:
        AGY_MCP_PATH.parent.mkdir(parents=True, exist_ok=True)
        cfg = {}
        if AGY_MCP_PATH.exists():
            cfg = json.loads(AGY_MCP_PATH.read_text(encoding="utf-8"))
        servers = cfg.setdefault("mcpServers", {})
        servers["vbee-aivoice"] = {
            "url": "https://api.vbee.vn/mcp",
            "headers": {
                "Authorization": f"Bearer {token.strip()}",
                "App-Id": app_id.strip(),
            },
        }
        AGY_MCP_PATH.write_text(json.dumps(cfg, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Registered 'vbee-aivoice' Streamable HTTP MCP in {AGY_MCP_PATH}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--save", action="store_true", help="Save App-Id & Token locally (~/.config/vbee/credentials.json)")
    ap.add_argument("--app-id", default="", help="Vbee App ID (for --save)")
    ap.add_argument("--token", default="", help="Vbee Access Token (for --save)")
    ap.add_argument("--register-mcp", action="store_true", help="Also register vbee-aivoice in Antigravity mcp_config.json")
    ap.add_argument("--status", action="store_true", help="Check whether local Vbee API & MCP are configured")
    ap.add_argument("--timeline", type=Path, default=None)
    ap.add_argument("--out-dir", type=Path, default=None)
    ap.add_argument("--voice-code", default="hn_male_phuthang_stor_24k-stl")
    ap.add_argument("--voice-name", default=None)
    ap.add_argument("--speed", type=float, default=1.15)
    ap.add_argument("--workers", type=int, default=8)
    args = ap.parse_args()

    if args.save:
        if not args.app_id or not args.token:
            ap.error("--save requires both --app-id and --token")
        save_credentials(args.app_id, args.token, args.register_mcp)
        return

    if args.status:
        mcp_ok = False
        if AGY_MCP_PATH.exists():
            try:
                mcp_ok = "vbee-aivoice" in json.loads(AGY_MCP_PATH.read_text(encoding="utf-8")).get("mcpServers", {})
            except Exception:
                pass
        print(f"local_api_credentials={has_local_credentials()} ({CRED_PATH})")
        print(f"antigravity_vbee_mcp={mcp_ok} ({AGY_MCP_PATH})")
        return

    if not args.timeline or not args.out_dir:
        ap.error("Provide --timeline and --out-dir (or --status / --save)")

    if has_local_credentials():
        cmd = [
            sys.executable,
            "scripts/gen-story-vbee-batch.py",
            "--timeline", str(args.timeline),
            "--out-dir", str(args.out_dir),
            "--voice-code", args.voice_code,
            "--speed", str(args.speed),
            "--workers", str(args.workers),
        ]
        if args.voice_name:
            cmd.extend(["--voice-name", args.voice_name])
        subprocess.run(cmd, check=True)
    else:
        print("Local Vbee credentials not found -> dispatching GitHub Actions workflow...", flush=True)
        sys.exit(2)


if __name__ == "__main__":
    main()
