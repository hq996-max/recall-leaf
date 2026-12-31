"""Read a subject, validate every item, then resolve shared images once."""
import hashlib
import json
import re
from pathlib import Path

from .guards import check, fields, sequence
from .lesson import parse_item
from .media import image_data


def deck_from(path, linked=None):
    path = Path(path).resolve()
    raw = path.read_bytes()
    deck = json.loads(raw.decode("utf-8-sig"), parse_constant=lambda v: check(False, f"非法数值 {v}"))
    fields(deck, "id title", path.name)
    check(re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,59}", deck["id"]),
          "题库 id 需为小写英文、数字、- 或 _")
    if "notice" in deck:
        fields(deck, "notice", path.name)
    items = sequence(deck, "items", deck["title"])
    images = deck.setdefault("images", {})
    check(isinstance(images, dict), "images 必须是对象")
    for n, item in enumerate(items, 1):
        parse_item(item, n, images)
    used = {c["image"] for item in items for c in item["cards"] if "image" in c}
    check(not set(images).difference(used), "请移除未使用的图片记录")
    for name, meta in images.items():
        image_data(meta, path.parent, name, linked)
    deck["version"] = hashlib.sha256(raw).hexdigest()[:12]
    return deck
