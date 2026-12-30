#!/usr/bin/env python3
"""Compress photos in assets/months into WebP so the built site stays light.

- Every JPG/PNG (the formats the app loads) is resized to a max edge of 1600 px,
  auto-rotated by EXIF, stripped of metadata and written as <name>.webp in the
  same month folder.
- The original file (plus any HEIC source that the app cannot display) is moved
  to legacy/photo-originals/<month>/ so nothing is lost.
- Existing .webp files are left untouched; GIF/AVIF are skipped.

Usage: python3 scripts/optimize-photos.py
Requires: Pillow (python3 -m pip install pillow).
"""
from pathlib import Path
import shutil
import sys

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
MONTHS = ROOT / 'assets' / 'months'
ARCHIVE = ROOT / 'legacy' / 'photo-originals'
MAX_EDGE = 1600
QUALITY = 80
CONVERTIBLE = {'.jpg', '.jpeg', '.png'}
DISCARDED = {'.heic'}


def unique_destination(directory, name):
    target = directory / name
    if not target.exists():
        return target
    stem, suffix = target.stem, target.suffix
    index = 2
    while True:
        candidate = directory / f'{stem}-{index}{suffix}'
        if not candidate.exists():
            return candidate
        index += 1


def convert(source, target):
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image)
        if image.mode != 'RGB':
            image = image.convert('RGB')
        image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)
        temp = target.with_name(target.name + '.tmp')
        image.save(temp, 'WEBP', quality=QUALITY, method=4)
    with Image.open(temp) as check:
        check.verify()
    temp.replace(target)


def main():
    if not MONTHS.is_dir():
        sys.exit(f'not found: {MONTHS}')
    before = after = 0
    converted = archived = 0
    for month_dir in sorted(p for p in MONTHS.iterdir() if p.is_dir()):
        archive_dir = ARCHIVE / month_dir.name
        sources = sorted(f for f in month_dir.iterdir()
                         if f.is_file() and f.suffix.lower() in CONVERTIBLE | DISCARDED)
        if not sources:
            continue
        archive_dir.mkdir(parents=True, exist_ok=True)
        month_before = 0
        for source in sources:
            suffix = source.suffix.lower()
            month_before += source.stat().st_size
            if suffix in DISCARDED:
                shutil.move(str(source), str(unique_destination(archive_dir, source.name)))
                archived += 1
                continue
            target = month_dir / f'{source.stem}.webp'
            if target.exists():
                print(f'skip {source.relative_to(ROOT)} (target exists)')
                continue
            original_size = source.stat().st_size
            convert(source, target)
            shutil.move(str(source), str(unique_destination(archive_dir, source.name)))
            converted += 1
            archived += 1
            print(f'{source.relative_to(ROOT)}  {original_size // 1024} KB -> {target.stat().st_size // 1024} KB')
        month_after = sum(f.stat().st_size for f in month_dir.iterdir() if f.is_file())
        before += month_before
        after += month_after
        print(f'== tháng {month_dir.name}: {month_before / 1048576:.1f} MB -> {month_after / 1048576:.1f} MB')
    print(f'done: converted {converted}, archived {archived}')
    print(f'assets/months: {before / 1048576:.1f} MB -> {after / 1048576:.1f} MB')


if __name__ == '__main__':
    main()
