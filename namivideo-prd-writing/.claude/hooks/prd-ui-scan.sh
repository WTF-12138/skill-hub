#!/usr/bin/env bash
# PRD 视觉属性违规扫描（_prd-writing-guide.md §10.1 去 UI 化红线）
# 入参：PRD 文件绝对路径
# 命中视觉属性 → 输出违规行 + 退出码 2（非阻断但 Claude 可见）
# 允许区：变更历史 / 开发跳转清单 / 写作约束 / 术语表 章节 + 围栏代码块

set -u
FILE="${1:-}"
[ -z "$FILE" ] && exit 0
[ ! -f "$FILE" ] && exit 0

# 仅扫 prd/ 下的 md；其他文件直接放行
case "$FILE" in
  */prd/*.md) ;;
  *\\prd\\*.md) ;;
  *) exit 0 ;;
esac

TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT

# awk：给每行加标记 SKIP（允许区）或 NR:内容（正常区）
awk '
  BEGIN { allow=0; allow_level=0; in_fence=0 }
  /^```/ { in_fence = !in_fence; print "SKIP"; next }
  in_fence { print "SKIP"; next }
  /^>[[:space:]]+\*\*写作约束\*\*/ { print "SKIP"; next }
  /^#+[[:space:]]/ {
    match($0, /^#+/); lvl = RLENGTH
    if ($0 ~ /变更历史|开发跳转清单|写作约束|术语表/) {
      allow=1; allow_level=lvl; print "SKIP"; next
    }
    if (allow && lvl <= allow_level) { allow=0; allow_level=0 }
  }
  allow { print "SKIP"; next }
  { print NR ":" $0 }
' "$FILE" > "$TMP"

# 违规正则（Git Bash ERE）
PAT='[0-9]+px|#[0-9a-fA-F]{3,6}\b|rgba\(|backdrop-blur|opacity[[:space:]]*[0-9.]|border-radius|padding:|margin:|linear-gradient|[0-9]+[[:space:]]*×[[:space:]]*[0-9]+|PingFang|font-size|font-weight|[[:space:]](Medium|Regular|Semibold)[[:space:]]|圆角[[:space:]]*[0-9]|[[:space:]]圆[[:space:]]+[0-9]+'

HITS=$(grep -v '^SKIP$' "$TMP" | grep -E "$PAT" || true)

if [ -n "$HITS" ]; then
  {
    echo "❌ PRD 视觉属性违规（违反 _prd-writing-guide.md §10.1「去 UI 化」红线）"
    echo "文件：$FILE"
    echo "—— 违规行 ——"
    echo "$HITS" | head -30
    echo ""
    echo "修复：删除 px / 色值 / rgba / 透明度 / 圆角 / 字号 / padding / margin / linear-gradient / 尺寸乘号（数字×数字），替换为业务语言。"
    echo "允许区：变更历史 / 开发跳转清单 / 写作约束 / 术语表 章节 + 围栏代码块。"
  } >&2
  exit 2
fi

exit 0
