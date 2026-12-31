"""Verify the credits and file before embedding or linking. No downloads."""
import base64
import io
import os
from pathlib import Path
from urllib.parse import quote

from .guards import check, fields, url


FORMATS = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg",
           ".jpeg": "image/jpeg", ".gif": "image/gif", ".avif": "image/avif"}


def image_data(meta, folder, name, linked):
    where = f"配图 {name}"
    fields(meta, "src title author url license licenseUrl", where)
    for key in ("url", "licenseUrl"):
        url(meta[key], where)
    check(isinstance(meta.get("fit", False), bool), f"{where} fit 须为布尔值")
    check(isinstance(meta.get("change", ""), str), f"{where} change 须为文本")
    src = meta["src"]
    path = (folder / src).resolve()
    check(not Path(src).is_absolute() and path.is_relative_to(folder)
          and path.is_file() and path.suffix.lower() in FORMATS, f"{where} 缺失或越界 {src}")
    raw = path.read_bytes()
    mime = FORMATS[path.suffix.lower()]
    signatures = {
        "image/jpeg": raw.startswith(b'\xff\xd8\xff') and b'\xff\xd9' in raw[-1024:],
        "image/png": raw.startswith(b'\x89PNG\r\n\x1a\n') and raw[12:16] == b'IHDR' and b'IEND' in raw[-64:],
        "image/gif": raw[:6] in (b'GIF89a', b'GIF87a') and raw[-1:] == b';',
        "image/webp": raw[:4] == b'RIFF' and raw[8:12] == b'WEBP'
                      and int.from_bytes(raw[4:8], 'little') == len(raw)-8,
        "image/avif": raw[4:8] == b'ftyp' and b'avif' in raw[8:40] and b'mdat' in raw,
    }
    check(len(raw) > 20 and signatures[mime], f"{where} 数据损坏或格式与后缀不一致")
    try:
        from PIL import Image
    except ImportError:
        pass  # Browser decode is still required at acceptance.
    else:
        if mime != "image/avif" or ".avif" in Image.registered_extensions():
            try:
                with Image.open(io.BytesIO(raw)) as im:
                    im.load()
            except (OSError, ValueError, Image.DecompressionBombError) as e:
                raise ValueError(f"{where} 无法解码") from e
    if linked:
        meta["src"] = relative(path, linked)
    else:
        meta["src"] = f"data:{mime};base64," + base64.b64encode(raw).decode("ascii")


def relative(path, dest):
    return quote(Path(os.path.relpath(path, dest)).as_posix(), safe='/.-_')
