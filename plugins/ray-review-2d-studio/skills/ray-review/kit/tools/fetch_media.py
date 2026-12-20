"""Download verified Public Domain / CC0 / CC-BY real-life photos and auto-log assets/SOURCES.md."""
import argparse
import pathlib
import urllib.request

ALLOWED_LICENSES = {
    "Public Domain", "Public domain", "CC0",
    "CC BY", "CC BY 2.0", "CC BY 3.0", "CC BY 4.0",
    "CC BY-SA", "CC BY-SA 2.0", "CC BY-SA 3.0", "CC BY-SA 4.0",
    "User Owned",
}


def record_source(
    project_dir: pathlib.Path,
    filename: str,
    url: str,
    license_name: str,
    author: str = "Unknown",
) -> pathlib.Path:
    if license_name not in ALLOWED_LICENSES:
        raise ValueError(f"Disallowed license '{license_name}'. Must be one of {sorted(ALLOWED_LICENSES)}")

    sources_path = project_dir / "assets" / "SOURCES.md"
    sources_path.parent.mkdir(parents=True, exist_ok=True)
    if not sources_path.exists():
        sources_path.write_text(
            "# Media Asset Sources & Licenses\n\n| File | License | Author | Source URL |\n|---|---|---|---|\n",
            encoding="utf-8",
        )
    row = f"| `assets/{filename}` | {license_name} | {author} | {url} |\n"
    existing = sources_path.read_text(encoding="utf-8")
    if f"`assets/{filename}`" not in existing:
        sources_path.write_text(existing + row, encoding="utf-8")
    return sources_path


def download_photo(url: str, dest: pathlib.Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "RayReview2DStudio/2.0 (educational documentary)"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        dest.write_bytes(resp.read())


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--url", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--license", required=True)
    ap.add_argument("--author", default="Wikimedia Commons")
    args = ap.parse_args()

    proj = pathlib.Path(args.project)
    dest = proj / "assets" / args.out
    download_photo(args.url, dest)
    record_source(proj, args.out, args.url, args.license, args.author)
    print(f"MEDIA_SAVED: {dest} ({dest.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
