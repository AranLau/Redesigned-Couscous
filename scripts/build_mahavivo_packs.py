#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Redesigned-Couscous V4 — mahavivo/english-wordlists 词表拉取与静态更新脚本
仅依赖 Python 3.9+ 标准库，无需安装第三方包。

用法：
  # 1. 联网从 jsDelivr / GitHub 拉取最新四套词表并更新 assets/seed_data.js：
  python3 scripts/build_mahavivo_packs.py --fetch

  # 2. 从本地已下载的词表文件夹离线更新 assets/seed_data.js：
  python3 scripts/build_mahavivo_packs.py --local-dir /path/to/english-wordlists
"""

import argparse
import json
import re
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "data" / "compiled"

FILES_SPEC = [
    ("cet4", "CET4_edited.txt", 1, [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET4_edited.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET4_edited.txt",
    ]),
    ("cet6", "CET6_edited.txt", 2, [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/CET6_edited.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/CET6_edited.txt",
    ]),
    ("toefl", "TOEFL.txt", 4, [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL.txt",
    ]),
    ("toefl_pure", "TOEFL_delete_CET4+6.txt", 8, [
        "https://cdn.jsdelivr.net/gh/mahavivo/english-wordlists@master/TOEFL_delete_CET4%2B6.txt",
        "https://raw.githubusercontent.com/mahavivo/english-wordlists/master/TOEFL_delete_CET4%2B6.txt",
    ]),
]


def decode_smart(raw: bytes) -> str:
    for enc in ("utf-8-sig", "gb18030", "latin-1"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


def parse_mahavivo_txt(text: str, level_label: str) -> list[dict]:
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
                    "level": level_label,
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
                    "level": level_label,
                }

    return [records[k] for k in sorted(records.keys())]


def fetch_url(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)"
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return decode_smart(resp.read())


def merge_decks_to_master_tuples(decks: dict[str, list[dict]]) -> list[list]:
    """Merges parsed decks into [[word, phonetic, meaning, bitmask], ...] matching app.js."""
    merged = {}
    mask_map = {"cet4": 1, "cet6": 2, "toefl": 4, "toefl_pure": 8}
    for key in ("cet4", "cet6", "toefl", "toefl_pure"):
        bit = mask_map[key]
        for item in decks.get(key, []):
            k = item["wordLower"]
            if k not in merged:
                merged[k] = [item["word"], item["phonetic"], item["meaning"], bit]
            else:
                if not merged[k][1] and item["phonetic"]:
                    merged[k][1] = item["phonetic"]
                if (not merged[k][2] or merged[k][2] in {"考纲核心词", "考纲收录词"}) and item["meaning"]:
                    merged[k][2] = item["meaning"]
                merged[k][3] |= bit
    return [merged[k] for k in sorted(merged.keys())]


def update_seed_data_js(seed_js_path: Path, master_tuples: list[list]) -> None:
    js_txt = seed_js_path.read_text(encoding="utf-8")
    # Remove any legacy PREBAKED_MAHAVIVO_DECKS tail if present
    legacy_marker = "// === AUTO-INJECTED MAHAVIVO FULL DECKS ==="
    if legacy_marker in js_txt:
        js_txt = js_txt.split(legacy_marker)[0].rstrip() + "\n"

    payload_json = json.dumps(master_tuples, ensure_ascii=False, separators=(",", ":"))
    new_line = f"window.PREBAKED_MASTER_WORDS = {payload_json};"

    pattern = re.compile(r"^window\.PREBAKED_MASTER_WORDS\s*=\s*\[.*\];?\s*$", re.MULTILINE)
    if pattern.search(js_txt):
        js_txt = pattern.sub(lambda _: new_line, js_txt, count=1)
    else:
        js_txt = js_txt.rstrip() + "\n\n" + new_line + "\n"

    seed_js_path.write_text(js_txt, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description="拉取并更新 assets/seed_data.js 中的 PREBAKED_MASTER_WORDS 静态词库")
    parser.add_argument("--fetch", action="store_true", help="联网从 jsDelivr / GitHub 拉取四套词表")
    parser.add_argument("--local-dir", type=str, default="", help="从本地文件夹读取 CET4_edited.txt 等四个文件")
    parser.add_argument("--seed-out", type=str, default="", help="可选：指定输出的 seed_data.js 路径（默认更新 assets/seed_data.js）")
    args = parser.parse_args()

    if not args.fetch and not args.local_dir:
        parser.error("请指定 --fetch（联网拉取）或 --local-dir <目录>（本地读取）")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    decks = {}

    for key, fname, _bit, urls in FILES_SPEC:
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
                    print(f"[FETCH] 已拉取 {fname} <- {u}")
                    break
                except Exception as exc:
                    print(f"[WARN] 拉取失败 {u}: {exc}")

        if raw_txt:
            parsed = parse_mahavivo_txt(raw_txt, key.upper())
            decks[key] = parsed
            out_file = OUT_DIR / f"{key}.json"
            out_file.write_text(json.dumps(parsed, ensure_ascii=False), encoding="utf-8")
            print(f"[OK] {key}: 解析去重 {len(parsed)} 词 -> {out_file}")

    if not decks:
        raise SystemExit("[ERR] 未读取到任何词表文件，assets/seed_data.js 未修改。")

    master_tuples = merge_decks_to_master_tuples(decks)
    target_seed = Path(args.seed_out) if args.seed_out else (REPO_ROOT / "assets" / "seed_data.js")
    if not target_seed.exists():
        raise SystemExit(f"[ERR] 找不到目标文件: {target_seed}")

    update_seed_data_js(target_seed, master_tuples)
    print(f"[OK] 已写入 {len(master_tuples)} 条合并词条至 {target_seed} (window.PREBAKED_MASTER_WORDS)")


if __name__ == "__main__":
    main()
