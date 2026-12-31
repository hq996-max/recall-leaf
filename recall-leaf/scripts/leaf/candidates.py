"""Source-specific heuristics never silently become a marking key."""
import re
from .readers import pages


LABEL = re.compile(r"(?m)^[ \t　]*(原文(?:答案)?|参考答案|标准答案|答案|答[：:])(?:[ \t　]*[：:])?[ \t　]*")
STOP = re.compile(r"(?m)^[ \t　]*(?:记忆(?:口诀|顺序|逻辑|提示|法)|解析|讲解|思路|知识点|题目[：:]|问题[：:]|第.{1,5}题|[0-9]{1,3}[.、]\s|\s*$)")
STEM = re.compile(r"(?m)^(?:[ \t　]*(?:题目[：:]|问题[：:]|简述|试述|简答[：:]|论述|说明|如何|概述|简要|列举|解释|比较|分析|为什么|请简述|[0-9]{1,3}[.、]))")


def candidates(text):
    matches = list(LABEL.finditer(text))
    for i, marker in enumerate(matches):
        prev = text[matches[i - 1].end() if i else 0:marker.start()].rstrip()
        stems = list(STEM.finditer(prev))
        q = prev[stems[-1].start():] if stems else (prev.splitlines() or [""])[-1]
        raw = text[marker.end():matches[i + 1].start() if i + 1 < len(matches) else None]
        raw = raw.lstrip("\r\n")
        stop = STOP.search(raw)
        ans = raw[:stop.start() if stop else None].strip()
        yield {"question": q.strip(), "marker": marker.group(0).strip(), "answerLines": ans}


def extract(path):
    entries = []
    for page, text in pages(path):
        text = text.replace("\r\n", "\n").replace("\r", "\n")
        entries.append({"page": page, "checkVisual": len(text.strip()) < 16 or "�" in text,
                        "candidates": list(candidates(text)), "text": text})
    return {"file": path.name, "pages": entries}
