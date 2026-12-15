"""从站点目录生成离线首页数据，校验各页主题入口并刷新共享资源版本。"""

import argparse
import hashlib
import json
import re
from html import unescape
from pathlib import Path
from urllib.parse import urlencode


def check_path(page, html, entry, intents):
    """核对导航组内的可见文字、分隔符和每一级的首页筛选参数。"""
    intent = intents[entry["intent"]]
    home = "../../index.html"
    params = {"tab": intent["id"]}
    expected = [(home, "CANNBot Design Lab"), (home + "?" + urlencode(params), intent["label"])]
    if intent.get("subs"):
        subs = {s["id"]: s["label"] for s in intent["subs"]}
        if entry.get("sub") not in subs:
            raise SystemExit(f"{page} 的二级分类未在目录中定义。")
        params["sub"] = entry["sub"]
        expected.append((home + "?" + urlencode(params), subs[entry["sub"]]))

    groups = re.findall(r'<div\b[^>]*aria-label="对象路径"[^>]*>(.*?)</div>', html, re.S)
    if len(groups) != 1:
        raise SystemExit(f"{page} 需要唯一的顶部对象路径。")
    links = re.findall(r'<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>', groups[0], re.S)
    actual = [(unescape(url), unescape(re.sub(r"<[^>]*>", "", title)).strip()) for url, title in links]
    visible = " ".join(unescape(re.sub(r"<[^>]*>", "", groups[0])).split())
    label = " / ".join(title for _, title in expected)
    if actual != expected or visible != label:
        raise SystemExit(f"{page} 顶部应显示「{label}」，请检查分类文字和筛选链接。")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="仅检查首页是否已同步")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    index = root / "index.html"
    old = index.read_text(encoding="utf-8")
    catalog = json.loads((root / "_catalog.json").read_text(encoding="utf-8"))
    # 防止目录中的 HTML 文本提前关闭 script 标签。
    data = json.dumps(catalog, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    html, count = re.subn(
        r'(<script type="application/json" id="offlineCatalog">).*?(</script>)',
        lambda m: m[1] + data + m[2], old, flags=re.S,
    )
    if count != 1:
        raise SystemExit("首页需要唯一的离线目录。")
    intents = {it["id"]: it for it in catalog["vocabulary"]["intents"]}
    pages = {index: None}
    for entry in catalog["entries"]:
        page = root / entry["intent"] / entry["id"] / (entry["id"] + ".html")
        pages[page] = entry
    changes = {}
    for page, entry in pages.items():
        original = page.read_text(encoding="utf-8")
        content = html if page == index else original
        if entry:
            check_path(page, content, entry, intents)
        if content.count('id="themeToggle"') != 1:
            raise SystemExit(f"{page} 需要一个全站主题按钮。")
        assets = ["theme.css", "theme.js"]
        if page == index:
            assets += ["site.css", "site.js"]
        for name in assets:
            version = hashlib.sha256((root / "_shared" / name).read_bytes()).hexdigest()[:12]
            path = ("./" if page == index else "../../") + "_shared/" + name
            content, n = re.subn(
                re.escape(path) + r'(?:\?v=[a-f0-9]+)?(?=")', path + "?v=" + version, content
            )
            if n != 1:
                raise SystemExit(f"{page} 需要唯一的 {path} 引用。")
        if content != original:
            changes[page] = content
    if args.check and changes:
        raise SystemExit("离线目录或资源版本已过期，请运行 python3 tools/sync_catalog.py")
    for page, content in changes.items():
        page.write_text(content, encoding="utf-8")
    print(f"已核对 {len(pages)-1} 个内容页的顶部路径，离线目录和 {len(pages)} 个页面的共享资源版本已同步。")


if __name__ == "__main__":
    main()
