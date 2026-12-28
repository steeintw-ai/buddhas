#!/usr/bin/env python3
"""逐條核對各篇的引文。

用法：python3 tools/check.py avalokiteshvara
從 CBETA 的 XML 找出每一段引文，把卷次和行號寫回 data.json；
有任何一段和原文不符，就列出來並以錯誤結束。
XML 會下載到 tools/xml/（不放進版本控制）。
"""
import json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
XML = ROOT / "tools" / "xml"
BASE = "https://raw.githubusercontent.com/cbeta-org/xml-p5/master"
T, C, I = "{http://www.tei-c.org/ns/1.0}", "{http://www.cbeta.org/ns/1.0}", "{http://www.w3.org/XML/1998/namespace}id"


def source(name):
    f = XML / f"{name}.xml"
    if not f.exists():
        XML.mkdir(exist_ok=True)
        url = f"{BASE}/{re.match('[A-Z]+', name)[0]}/{name.split('n')[0]}/{name}.xml"
        f.write_bytes(urllib.request.urlopen(url, timeout=120).read())
    return ET.parse(f).getroot()


def chars(root):
    """回傳 [(字, 卷, 行)]。校勘註不收，夾注放在（）內，異讀取 CBETA 採用的字。"""
    rare = {}
    for c in root.iter(T + "char"):
        for m in c.iter(T + "mapping"):
            if m.get("type") == "unicode":
                rare[c.get(I)] = "".join(chr(int(h, 16)) for h in re.findall(r"U\+([0-9A-F]+)", m.text))
    out, at = [], ["000", "?"]
    canon = re.match("[A-Z]+", root.get(I))[0]

    def put(s):
        out.extend((ch, *at) for ch in s or "" if not ch.isspace())

    def walk(e):
        if not isinstance(e.tag, str):
            return
        if e.tag in (T + "rdg", T + "back", C + "mulu", C + "docNumber"):
            return
        if e.tag == T + "note":
            if e.get("place") == "inline":
                put("（"); inner(e); put("）")
            return
        if e.tag == T + "milestone" and e.get("unit") == "juan":
            at[0] = e.get("n").zfill(3)
        if e.tag == T + "lb" and e.get("type") != "old" and e.get("ed", canon) == canon:
            at[1] = e.get("n")
        if e.tag == T + "g":
            put(rare.get(e.get("ref", "")[1:], "□"))
            return
        inner(e)

    def inner(e):
        put(e.text)
        for c in e:
            walk(c)
            put(c.tail)

    walk(root.find(T + "text"))
    return out


def main(folder):
    works = json.loads((ROOT / "works.json").read_text("utf-8"))
    path = ROOT / folder / "data.json"
    data = json.loads(path.read_text("utf-8"))
    cache, bad, by_hand, n = {}, [], [], 0
    for sec in data["sections"]:
        for item in sec["items"]:
            for q in item["quotes"]:
                if "file" not in works[q["w"]]:
                    by_hand.append(f"{works[q['w']]['short']}　{item['title']}　{q['q']}")
                    continue
                n += 1
                name = works[q["w"]]["file"]
                if name not in cache:
                    cs = chars(source(name))
                    cache[name] = ("".join(c[0] for c in cs), cs)
                text, cs = cache[name]
                want = re.sub(r"\s", "", q["q"])
                i = text.find(want)
                if i < 0:
                    bad.append(f"{q['w']}　{item['title']}　{q['q']}")
                    continue
                a, b = cs[i], cs[i + len(want) - 1]
                q["juan"], q["from"], q["to"] = int(a[1]), a[2], b[2]
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"{folder}：{n} 段引文，{n - len(bad)} 段和 CBETA 原文一致")
    for b in by_hand:
        print("CBETA 沒有收錄，要人工核對：", b)
    for b in bad:
        print("找不到：", b)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(max(main(f.strip("/")) for f in sys.argv[1:]))
