#!/usr/bin/env python3
"""Read source material locally. Provides evidence and candidates, never a grading key."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import sys
import zipfile
from xml.etree import ElementTree as ET

from leaf.candidates import extract


def main():
    p = argparse.ArgumentParser(description="先提取原文和带页码的候选问答。须人工核对版面、分题和换行。")
    p.add_argument("source", type=Path)
    p.add_argument("-o", "--output", type=Path)
    a = p.parse_args()
    try:
        data = json.dumps(extract(a.source), ensure_ascii=False, indent=2)
        if a.output:
            if a.output.suffix.lower() != ".json" or a.output.resolve() == a.source.resolve():
                sys.exit("请用独立的 .json 路径。")
            a.output.write_bytes((data + "\n").encode("utf-8"))
        else:
            sys.stdout.buffer.write((data + "\n").encode("utf-8"))
    except (OSError, ValueError, zipfile.BadZipFile, ET.ParseError, KeyError) as exc:
        sys.exit(f"读取失败 · {exc}")


if __name__ == "__main__":
    main()
