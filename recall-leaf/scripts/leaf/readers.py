"""Read PDF by page, DOCX in body order, text verbatim."""
import sys
import zipfile
from xml.etree import ElementTree as ET


def pages(path):
    ext = path.suffix.lower()
    if ext == ".pdf":
        try:
            import pymupdf
        except ImportError:
            sys.exit("读取 PDF 需 PyMuPDF。可用 python -m pip install pymupdf 或使用本地 PDF 工具。")
        with pymupdf.open(path) as pdf:
            if pdf.needs_pass:
                sys.exit("PDF 受密码保护，请让资料提供者先解锁。")
            for page in pdf:
                yield str(page.number + 1), page.get_text("text")
    elif ext == ".docx":
        with zipfile.ZipFile(path) as doc:
            root = ET.fromstring(doc.read("word/document.xml"))
        ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        paragraphs = ["".join(t.text or "" for t in p.iter(ns + "t")) for p in root.iter(ns + "p")]
        yield "正文", "\n".join(paragraphs)
    elif ext in (".md", ".txt"):
        yield "正文", path.read_text(encoding="utf-8-sig")
    else:
        raise ValueError("支持 PDF、DOCX、TXT 或 Markdown，图片和扫描页请先识别并复核。")
