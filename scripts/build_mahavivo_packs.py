#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CET-4 / CET-6 / TOEFL Cybernetic Triage — mahavivo/english-wordlists 全量拉取与预编译脚本
Zero third-party dependencies (Python 3.9+ stdlib only).

Usage:
  # 1. 自动从 GitHub / jsDelivr 拉取 mahavivo 四套原版词表并输出静态词库快照：
  python3 scripts/build_mahavivo_packs.py --fetch

  # 2. 从本地已下载的 mahavivo 目录离线编译：
  python3 scripts/build_mahavivo_packs.py --local-dir /path/to/english-wordlists
"""

import argparse
import json
import re
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "data" / "compiled"

FILES_SPEC = {
    "cet4": ("CET4_edited.txt", "CET4", [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET4_edited.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET4_edited.txt",
    ]),
    "cet6": ("CET6_edited.txt", "CET6", [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET6_edited.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET6_edited.txt",
    ]),
    "toefl": ("TOEFL.txt", "TOEFL", [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL.txt",
    ]),
    "toefl_pure": ("TOEFL_delete_CET4+6.txt", "TOEFL_PURE", [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL_delete_CET4%2B6.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL_delete_CET4%2B6.txt",
    ]),
}


def decode_smart(raw: bytes) -> str:
    for enc in ("utf-8-sig", "gb18030", "latin-1"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


def parse_mahavivo_txt(text: str, level: str) -> list[dict]:
    records = {}
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if re.match(r"^[A-Z]$", line) or re.match(r"^[\u4e00-\u9fff]", line):
            continue

        m_phon = re.match(r"^([a-zA-Z][a-zA-Z'/-]{0,28})\s+(\[[^\]]+\]|/[^/]+/)\s*(.*)$", line)
        if m_phon:
            w = m_phon.group(1).split("/")[0].strip()
            k = w.lower()
            if k not in records:
                records[k] = {
                    "word": w,
                    "wordLower": k,
                    "phonetic": m_phon.group(2).strip(),
                    "meaning": m_phon.group(3).strip() or "考纲核心词",
                    "level": level,
                }
            continue

        m_plain = re.match(r"^([a-zA-Z][a-zA-Z'/-]{0,28})(?:\s+(.+))?$", line)
        if m_plain:
            w = m_plain.group(1).split("/")[0].strip()
            rest = (m_plain.group(2) or "").strip()
            if not rest and len(w) <= 1:
                continue
            k = w.lower()
            if k not in {"word", "vocabulary"} and k not in records:
                records[k] = {
                    "word": w,
                    "wordLower": k,
                    "phonetic": "",
                    "meaning": rest or "考纲收录词",
                    "level": level,
                }

    return [records[k] for k in sorted(records.keys())]


def fetch_url(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        return decode_smart(resp.read())


def main():
    parser = argparse.ArgumentParser(description="同步并编译 mahavivo 四级/六级/托福/纯托福四套考纲词表")
    parser.add_argument("--fetch", action="store_true", help="联网从 GitHub / jsDelivr 拉取最新词表")
    parser.add_argument("--local-dir", type=str, default="", help="从本地文件夹读取 CET4_edited.txt 等四个文件")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    decks = {}

    for key, (fname, lvl, urls) in FILES_SPEC.items():
        raw_txt = None
        if args.local_dir:
            candidate = Path(args.local_dir) / fname
            if candidate.exists():
                raw_txt = decode_smart(candidate.read_bytes())
                print(f"[LOCAL] 已读取 {candidate}")
        if raw_txt is None and args.fetch:
            for u in urls:
                try:
                    raw_txt = fetch_url(u)
                    print(f"[FETCH] 成功拉取 {fname} <- {u}")
                    break
                except Exception as exc:
                    print(f"[WARN] 拉取失败 {u}: {exc}")

        if raw_txt:
            parsed = parse_mahavivo_txt(raw_txt, lvl)
            decks[key] = parsed
            out_file = OUT_DIR / f"{key}.json"
            out_file.write_text(json.dumps(parsed, ensure_ascii=False), encoding="utf-8")
            print(f"[OK] {key}: 共解析去重 {len(parsed)} 词 -> {out_file}")

    if decks:
        # Inject compiled full decks directly into assets/seed_data.js so static deployment works with zero extra XHR!
        seed_js_path = REPO_ROOT / "assets" / "seed_data.js"
        if seed_js_path.exists():
            js_txt = seed_js_path.read_text(encoding="utf-8")
            marker = "// === AUTO-INJECTED MAHAVIVO FULL DECKS ==="
            payload = f"\n{marker}\nwindow.PREBAKED_MAHAVIVO_DECKS = Object.assign(window.PREBAKED_MAHAVIVO_DECKS || {{}}, {json.dumps(decks, ensure_ascii=False)});\n"
            if marker in js_txt:
                js_txt = js_txt.split(marker)[0] + payload
            else:
                js_txt = js_txt + payload
            seed_js_path.write_text(js_txt, encoding="utf-8")
            print(f"[OK] 已将全量词表静态烘焙进 {seed_js_path}（打开网页即 0 延迟秒载全量词库！）")


if __name__ == "__main__":
    main()
