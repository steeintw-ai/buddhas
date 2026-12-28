#!/usr/bin/env python3
"""產生資料來源校驗用的清單：python3 review/packet.py avalokiteshvara

每一段引文、每一張圖、每一部典籍都有編號，輸出到 review/<資料夾>/packet.md。
編號規則：vow-6-2 是「vow 段第 6 條的第 2 段引文」，form-1-img2 是「form 段第 1 條的第 2 張圖」。
內容改過以後重新執行，不要手動改 packet.md。
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KIND = {"sutra": "經文", "note": "論疏史傳"}


def main(folder):
    d = json.loads((ROOT / folder / "data.json").read_text("utf-8"))
    works = json.loads((ROOT / "works.json").read_text("utf-8"))
    used, pics, n = {}, [("cover-img1", d["image"])], 0
    out = [f"# {d['name']}：校驗清單", "", "由 `review/packet.py` 產生，請勿手動修改。規則見 [review/README.md](../README.md)。", "",
           "## 甲、引文與說明", ""]
    for s in d["sections"]:
        out += [f"### {s['id']}　{s['title']}", ""]
        for a, i in enumerate(s["items"], 1):
            out += [f"#### {s['id']}-{a}　{i['title']}", ""]
            if i.get("type") == "folk":
                out += ["來源標示：民間傳統", ""]
            if "lead" in i:
                out += [f"要義：{i['lead']}", ""]
            out += [f"說明：{i['text']}", ""]
            for b, q in enumerate(i["quotes"], 1):
                w, key = works[q["w"]], f"{s['id']}-{a}-{b}"
                n += 1
                used.setdefault(q["w"], []).append(key)
                if "file" in w:
                    at = f"卷 {q['juan']}　[{w['file']} {q['from']}–{q['to']}](https://cbetaonline.dila.edu.tw/zh/{w['file']}_p{q['from']})"
                else:
                    at = f"[{w['site']}]({w['url']})"
                out += [f"- **{key}**　{KIND[w['kind']]}　《{w['title']}》{q.get('at', '')}　{at}"]
                out += [f"  - 說者：{q['who']}"] if "who" in q else []
                out += [f"  - 原文：{q['q']}"]
                out += [f"  - 白話：{q['say']}"] if q.get("say") else []
            out.append("")
            pics += [(f"{s['id']}-{a}-img{c}", m) for c, m in enumerate(i.get("images", []), 1)]
    out += ["## 乙、典籍資料", "", "| 編號 | 書名 | 譯者或作者 | 卷數 | 出處 | 引用處 |", "| --- | --- | --- | --- | --- | --- |"]
    also = [t[0] for t in d["texts"]] + d.get("also", [])
    for k in list(used) + [k for k in dict.fromkeys(also) if k not in used]:
        w = works[k]
        src = f"{w['canon']}第 {w['vol']} 冊 No. {w['no']}，{w['file']}" if "file" in w else f"{w['site']} {w['url']}"
        out.append(f"| {k} | {w['title']} | {w['by']} | {w.get('extent', '')} | {src} | {'、'.join(used.get(k, [])) or '只列在相關經典或尚待查證'} |")
    out += ["", "## 丙、圖像", "", "| 編號 | 作品 | 作者與年代 | 收藏 | 圖說 | 圖檔 | 來源 |", "| --- | --- | --- | --- | --- | --- | --- |"]
    for key, m in pics:
        out.append(f"| {key} | {m['title']} | {m['by']} | {m['from']} | {m.get('note', '')} | `{folder}/{m['src']}` | {m['url']} |")
    out += ["", "## 丁、尚待查證", ""]
    out += [f"{k}. **doubt-{k}　{t}**：{x}" for k, (t, x) in enumerate(d["doubts"], 1)]
    p = ROOT / "review" / folder / "packet.md"
    p.parent.mkdir(exist_ok=True)
    p.write_text("\n".join(out) + "\n", "utf-8")
    print(f"{p.relative_to(ROOT)}：引文 {n} 段，典籍 {len(used) + len([k for k in dict.fromkeys(also) if k not in used])} 部，圖像 {len(pics)} 件，待查 {len(d['doubts'])} 處")


if __name__ == "__main__":
    for f in sys.argv[1:]:
        main(f.strip("/"))
