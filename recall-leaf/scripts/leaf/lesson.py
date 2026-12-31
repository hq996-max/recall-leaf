"""Validate each exercise and derive exact, sequential gaps."""
import unicodedata

from .guards import check, fields, sequence, simple, url


def parse_item(item, n, images):
    where = f"第 {n} 题"
    fields(item, "title question answer scene note memory kind", where)
    check(item["kind"] in ("原文", "拟答"), f"{where} kind 只能用 原文 或 拟答")
    page = item.get("page", "")
    check(isinstance(page, str) or (type(page) is int and page > 0), f"{where} page 需要正整数或短标签")
    if item["kind"] == "原文":
        check(str(item.get("page", "")).strip(), f"{where} 原文须标明页码或出处")
    check(isinstance(item.get("strict", False), bool), f"{where} strict 须为布尔值")
    answer = item["answer"]
    prefix = item.get("prefix", "")
    check(isinstance(prefix, str) and answer.startswith(prefix) and len(prefix) < len(answer),
          f"{where} prefix 只能是原有的题签")
    cursor = len(prefix)
    parts = []
    for i, blank in enumerate(sequence(item, "blanks", where, 2), 1):
        place = f"{where} 第 {i} 空"
        fields(blank, "text cue tip", place)
        right = blank["text"]
        wrong = sequence(blank, "wrong", place, 2)
        check(2 <= len(wrong) <= 3 and all(isinstance(s, str) and s.strip() for s in wrong),
              f"{place} 需要 2 到 3 个近似干扰项")
        comparable = [unicodedata.normalize("NFC", s) if item.get("strict") else simple(s)
                      for s in [right, *wrong]]
        check(len(set(comparable)) == len(comparable),
              f"{place} 选项重复")
        start = answer.find(right, cursor)
        if "at" in blank:
            start = blank["at"]
        check(type(start) is int and start >= cursor and answer.startswith(right, start),
              f"{place} “{right}” 未按顺序逐字匹配原答案")
        parts.append(answer[cursor:start])
        cursor = start + len(right)
    parts.append(answer[cursor:])
    item["parts"] = parts
    for card in sequence(item, "cards", where):
        fields(card, "label text", where + " 图解")
        if "image" in card:
            fields(card, "image alt", where + " 配图")
            if "view" in card:
                dims = card["view"]
                check(isinstance(dims, list) and len(dims) == 6 and
                      all(type(n) is int and n >= 0 for n in dims), f"{where} view 须为 6 个非负整数")
                x, y, w, h, width, height = dims
                check(w*h > 0 and x+w <= width and y+h <= height, f"{where} 图片选区越界")
            check(card["image"] in images, f"{where} 未登记配图 {card['image']}")
    for source in sequence(item, "refs", where):
        fields(source, "title url", where + " 参考")
        url(source["url"], where)
    if not any('image' in c for c in item['cards']):
        fields(item, "visualNote", where + " 缺图须说明替代图解的理由")
    return item
