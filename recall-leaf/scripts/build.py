#!/usr/bin/env python3
"""Build a single HTML file, with local or embedded images."""
import argparse
from pathlib import Path
import sys

from leaf.compiler import ASSETS, render
from leaf.guards import check


def main():
    p = argparse.ArgumentParser(description="BeBayKa · 一份或多份题库生成单个离线网页")
    p.add_argument("decks", type=Path, nargs="+", help="UTF-8 JSON，按输入顺序合订")
    p.add_argument("-o", "--output", type=Path, help="输出 .html，默认与首份题库同名")
    p.add_argument("--linked", action="store_true", help="站点构建，使用本地图片相对链接，仍内嵌界面与逻辑")
    p.add_argument("--check", action="store_true", help="仅校验，不写文件")
    args = p.parse_args()
    out = args.output or args.decks[0].with_suffix(".html")
    try:
        check(out.suffix.lower() == ".html" and out.resolve() not in [d.resolve() for d in args.decks]
              and not out.resolve().is_relative_to(ASSETS), "输出须为独立的 .html 文件")
        html = render(args.decks, out, args.linked)
        if args.check:
            print(f"通过校验 · {len(args.decks)} 份题库")
        else:
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(html.encode("utf8"))
            print(f"已生成 {out} · {len(args.decks)} 份题库 · {out.stat().st_size // 1024} KiB")
    except (ValueError, OSError, TypeError, KeyError) as exc:
        sys.exit(f"构建失败 · {exc}")


if __name__ == "__main__":
    main()
