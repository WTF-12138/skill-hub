#!/usr/bin/env bash
# 规范变更引用检测（ADR 0012 配套）
# 入参：刚被写入的文件绝对路径
# 触发条件：路径匹配 _global-exception-conventions.md / _global-tracking-conventions.md / _prd-writing-guide.md
# 行为：grep 所有 prd/features/**/*.md 中引用本规范的来源锚点，列出文件清单，stderr 提示作者评估同步
# 退出码：未命中 0；命中 2（非阻断但 Claude 可见，作为软通知）

set -u
FILE="${1:-}"
[ -z "$FILE" ] && exit 0
[ ! -f "$FILE" ] && exit 0

# 仅当被写入的是三份规范文件之一才工作
case "$FILE" in
  */prd/_global-exception-conventions.md|*\\prd\\_global-exception-conventions.md)
    SPEC_NAME="_global-exception-conventions.md"
    ;;
  */prd/_global-tracking-conventions.md|*\\prd\\_global-tracking-conventions.md)
    SPEC_NAME="_global-tracking-conventions.md"
    ;;
  */prd/_prd-writing-guide.md|*\\prd\\_prd-writing-guide.md)
    SPEC_NAME="_prd-writing-guide.md"
    ;;
  *)
    exit 0
    ;;
esac

# 定位 prd/features 目录（相对刚改文件向上一级）
PRD_DIR="$(dirname "$FILE")"
FEATURES_DIR="$PRD_DIR/features"
[ ! -d "$FEATURES_DIR" ] && exit 0

# 在 features 下递归 grep 引用本规范的文件（按文件名匹配，覆盖"来源：xxx"、"见 xxx"、纯锚点 "xxx §X.Y｜vN" 等所有引用形式）
HITS=$(grep -rln -F "$SPEC_NAME" "$FEATURES_DIR" 2>/dev/null || true)

if [ -n "$HITS" ]; then
  {
    echo "⚠️  规范文件已变更：$SPEC_NAME"
    echo "以下 PRD 引用了该规范，请评估是否需要同步内联文案与锚点版本号："
    echo "—— 引用 PRD 清单 ——"
    echo "$HITS"
    echo ""
    echo "评估方式："
    echo "1. 若本次变更修改了文案/字段定义 → 同步 PRD 内联副本，并升级锚点版本号"
    echo "2. 若仅章节调整无文案变化 → 仅升级 PRD 中的锚点版本号"
    echo "3. 若与 PRD 无关 → 忽略本提示"
    echo ""
    echo "本提示为软通知，不阻断写入；最终是否同步由作者判断（ADR 0012）。"
  } >&2
  exit 2
fi

exit 0
