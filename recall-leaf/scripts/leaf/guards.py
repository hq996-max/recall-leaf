"""Small validation primitives shared by all input adapters."""
import ipaddress
import re
import unicodedata
from urllib.parse import urlsplit, parse_qsl


def check(test, message):
    if not test:
        raise ValueError(message)


def fields(obj, keys, where):
    check(isinstance(obj, dict), f"{where} 必须是对象")
    for key in keys.split():
        value = obj.get(key)
        check(isinstance(value, str) and value.strip(), f"{where} 缺少非空文本 {key}")


def url(value, where):
    p = urlsplit(value)
    host = (p.hostname or "").rstrip(".").lower()
    try:
        public = ipaddress.ip_address(host).is_global
    except ValueError:
        public = ("." in host and not host.endswith((".local", ".localhost", ".internal", ".lan"))
                  and not re.fullmatch(r"[.0-9]+", host))
    check(public and not any(re.search(r"(token|secret|api[_-]?key|signature|password|credential)", k, re.I)
                             for k, _ in parse_qsl(p.query, keep_blank_values=True)),
          f"{where} 请换用无私密参数的公开来源")
    check(p.scheme == "https" and p.hostname and not p.username and not p.password
          and not re.search(r'[\s\\<>"]', value), f"{where} 需要公开 HTTPS 链接")


def sequence(obj, key, where, minimum=1):
    value = obj.get(key)
    check(isinstance(value, list) and len(value) >= minimum,
          f"{where}.{key} 至少需要 {minimum} 项")
    return value


def simple(value):
    return re.sub(r'\s+', '', unicodedata.normalize("NFC", value)).casefold()
