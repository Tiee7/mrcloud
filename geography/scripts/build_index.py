#!/usr/bin/env python3
"""Render the static geography source-audit landing page from local data."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "knowledge-points.original.json"
INDEX = ROOT / "index.html"

def main():
    topics = json.loads(DATA.read_text(encoding="utf-8"))
    count = len(topics)
    html = INDEX.read_text(encoding="utf-8")
    html = html.replace('<div class="count">59</div>', f'<div class="count">{count}</div>')
    INDEX.write_text(html, encoding="utf-8")
    print(f"Rendered {INDEX} with {count} source records")

if __name__ == "__main__":
    main()
