#!/usr/bin/env python3
"""從完整字型裡取出遊戲用得到的字，並重做簡體對照表。

台詞裡加了新的字以後才需要跑：
    python3 tools/font.py ZhuqueFangsong-Regular.ttf LXGWWenKaiTC-Regular.ttf

字型下載：
    朱雀仿宋     https://github.com/TrionesType/zhuque/releases
    霞鶩文楷 TC  https://github.com/lxgw/LxgwWenkaiTC/releases
"""

import re
import sys
from pathlib import Path

import opencc
from fontTools import subset

SITE = Path(__file__).resolve().parent.parent / "docs"
PUNCTUATION = "，。、；：？！「」『』《》〈〉（）…—／・0123456789０１２３４５６７８９"


def used_text():
    files = [SITE / "index.html"]
    files += [f for f in sorted((SITE / "js").glob("*.js")) if f.name != "zh.js"]
    return "".join(f.read_text(encoding="utf-8") for f in files)


def simplified_pairs(text):
    """繁體字和對應的簡體字，只留一個字對一個字的。"""
    convert = opencc.OpenCC("t2s").convert
    pairs = [(c, convert(c)) for c in sorted(set(re.findall(r"[\u3400-\u9fff]", text)))]
    return [(c, s) for c, s in pairs if s != c and len(s) == 1] + [("著", "着")]


def write_table(pairs):
    traditional = "".join(t for t, _ in pairs)
    simplified = "".join(s for _, s in pairs)
    (SITE / "js" / "zh.js").write_text(
        f"// 簡體對照，由 tools/font.py 產生\nconst ZH = [\n  '{traditional}',\n  '{simplified}',\n];\n",
        encoding="utf-8",
    )


def write_font(source, name, text):
    output = SITE / "fonts" / f"{name}.woff2"
    subset.main([source, f"--text={text}", "--flavor=woff2", f"--output-file={output}"])
    print(f"{output.name}　{output.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    page = used_text()
    table = simplified_pairs(page)
    write_table(table)
    characters = set(re.sub(r"[\x00-\x1f]", "", page)) | {s for _, s in table} | set(PUNCTUATION)
    for ttf, short in zip(sys.argv[1:], ("zq", "wk")):
        write_font(ttf, short, "".join(sorted(characters)))
