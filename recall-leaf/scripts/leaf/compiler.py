"""Pack styles, behavior and validated books without a remote runtime."""
import json
from pathlib import Path
from .course import deck_from
from .guards import check


ASSETS = Path(__file__).resolve().parents[2] / "assets"


def bundle():
    """Concatenate named components into a single private runtime, even on file://."""
    plan = json.loads((ASSETS / "bundle.json").read_bytes())
    def join(kind):
        files = plan[kind]
        check(len(set(files)) == len(files), f"{kind} 中存在重复组件")
        chunks = []
        for name in files:
            source = (ASSETS / name).resolve()
            check(source.is_relative_to(ASSETS) and source.suffix == "." + kind, f"非法组件 {name}")
            chunks.append(f"/* {name} */\n" + source.read_text(encoding="utf-8").strip())
        return "\n\n".join(chunks)
    style = "<style>\n" + join("css") + "\n</style>"
    script = "<script>\n(() => {\n'use strict';\n" + join("js") + "\n})();\n</script>"
    return style, script


def render(paths, output, linked=False):
    folder = output.resolve().parent if linked else None
    decks = [deck_from(p, folder) for p in paths]
    check(len({d["id"] for d in decks}) == len(decks), "多科目合订时每份 id 必须不同")
    template = (ASSETS / "page.html").read_text(encoding="utf8")
    style, script = bundle()
    data = json.dumps(decks, ensure_ascii=False, separators=(",", ":"))
    data = data.replace("<", r"\u003c").replace(">", r"\u003e").replace("&", r"\u0026")
    return template.replace("<!-- STYLE -->", style).replace("<!-- APP -->", script).replace("/* DECKS */", data)
