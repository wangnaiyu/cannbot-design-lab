"""从站点目录生成供 file:// 使用的首页数据，更新脚本缓存版本。"""

import argparse
import hashlib
import json
import re
from pathlib import Path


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
    version = hashlib.sha256((root / "_shared/site.js").read_bytes()).hexdigest()[:12]
    html, count = re.subn(
        r'(<script type="application/json" id="offlineCatalog">).*?(</script>)',
        lambda m: m[1] + data + m[2], old, flags=re.S,
    )
    html, scripts = re.subn(
        r'\./_shared/site\.js\?v=[a-f0-9]+', f'./_shared/site.js?v={version}', html,
    )
    if count != 1 or scripts != 1:
        raise SystemExit("首页缺少唯一的离线目录或站点脚本入口，请检查模板。")
    if html != old:
        if args.check:
            raise SystemExit("离线目录或脚本版本已过期，请运行 python3 tools/sync_catalog.py")
        index.write_text(html, encoding="utf-8")
    print("首页离线目录和脚本版本已同步。")


if __name__ == "__main__":
    main()
