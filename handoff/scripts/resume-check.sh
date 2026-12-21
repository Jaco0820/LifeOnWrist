#!/usr/bin/env bash
# Life on Wrist — 恢复自检（只读）
# 用法: bash handoff/scripts/resume-check.sh
# 不修改工作区文件、不执行任何设备/系统操作、不打印凭据内容。

REPO=/Users/leibao/LifeOnWrist/repo
TK=/Users/leibao/LifeOnWrist/band10-toolkit
PAT=/Users/leibao/github_pat.txt
TOOLKIT_COMMIT=015545f7cacfe8904812da438b950933e3937b9a

PASS=0
FAIL=0
ok()  { echo "  OK    $1"; PASS=$((PASS+1)); }
bad() { echo "  FAIL  $1"; FAIL=$((FAIL+1)); }
info(){ echo "  INFO  $1"; }

echo "=== Life on Wrist 恢复自检 ==="
echo "时间: $(date '+%Y-%m-%d %H:%M:%S %z')"
echo

# 1. 路径
[ -d "$REPO/.git" ] && ok "仓库存在 $REPO" || bad "仓库缺失 $REPO"
[ -d "$TK/node_modules" ] && ok "工具链及依赖存在 $TK" || bad "工具链或 node_modules 缺失（参考 05-resume.md A 节重建）"
if [ -f "$PAT" ]; then
  SZ=$(wc -c < "$PAT" | tr -d ' ')
  if [ "$SZ" -gt 0 ]; then ok "PAT 文件存在且非空（$SZ bytes，内容不读取）"; else bad "PAT 文件为空"; fi
  PERM=$(stat -f '%Lp' "$PAT")
  [ "$PERM" = "600" ] && ok "PAT 权限 600" || info "PAT 权限为 $PERM（建议 chmod 600）"
else
  bad "PAT 文件缺失 $PAT（写回 GitHub 需要）"
fi

# 2. 运行时版本
NODE=$(node -v 2>/dev/null || echo none)
MAJOR=$(printf '%s' "$NODE" | sed 's/^v\([0-9]*\).*/\1/')
case "$NODE" in
  v*) if [ "$MAJOR" -ge 22 ] 2>/dev/null; then ok "Node $NODE (>=22)"; else bad "Node $NODE 低于 22"; fi ;;
  *) bad "Node 不可用" ;;
esac
info "npm $(npm -v 2>/dev/null) / git $(git --version 2>/dev/null) / python3 $(python3 --version 2>&1)"

# 3. 工具链版本
if [ -d "$TK/.git" ]; then
  C=$(git -C "$TK" rev-parse HEAD 2>/dev/null)
  [ "$C" = "$TOOLKIT_COMMIT" ] && ok "toolkit commit 对齐 ${C:0:7}" || info "toolkit commit ${C:0:7}（封存时为 ${TOOLKIT_COMMIT:0:7}，能力可能变化）"
else
  bad "toolkit 不是 git 仓库"
fi

# 4. 仓库同步（不 fetch，纯读）
if [ -d "$REPO/.git" ]; then
  LOCAL=$(git -C "$REPO" rev-parse HEAD 2>/dev/null)
  REMOTE=$(git -C "$REPO" ls-remote origin refs/heads/main 2>/dev/null | awk '{print $1}')
  if [ -n "$REMOTE" ] && [ "$LOCAL" = "$REMOTE" ]; then
    ok "本地 HEAD 与远端 main 一致 ${LOCAL:0:7}"
  elif [ -z "$REMOTE" ]; then
    info "无法读取远端 main（网络或凭据），本地 HEAD ${LOCAL:0:7}"
  else
    bad "本地/远端分叉：local ${LOCAL:0:7} / remote ${REMOTE:0:7}（先 git fetch origin）"
  fi
  DIRTY=$(git -C "$REPO" status --porcelain | wc -l | tr -d ' ')
  [ "$DIRTY" = "0" ] && ok "工作区干净" || info "工作区有 $DIRTY 项未提交改动（先确认来源）"
fi

# 5. 自定义脚本是否同步
MISSING=0
for f in generate-life-core-assets.ts generate-life-core-v11.ts generate-life-core-v12.ts render-life-core-screenshots.ts render-life-core-v12.ts; do
  if [ -f "$TK/scripts/$f" ]; then
    diff -q "$REPO/examples/life-core/scripts/$f" "$TK/scripts/$f" >/dev/null 2>&1 || MISSING=$((MISSING+1))
  else
    MISSING=$((MISSING+1))
  fi
done
[ "$MISSING" = "0" ] && ok "5 个自定义脚本与仓库权威副本一致" || bad "$MISSING 个自定义脚本缺失/不同步（见 02-commands.md §2）"

# 6. 哈希基线
LC="$REPO/examples/life-core"
if [ -f "$LC/.aware-calm-baseline.sha256" ]; then
  R=$(cd "$LC" && shasum -a 256 -c .aware-calm-baseline.sha256 2>&1)
  O=$(printf '%s\n' "$R" | grep -c 'OK$'); F=$(printf '%s\n' "$R" | grep -c 'FAILED')
  [ "$O" = "92" ] && [ "$F" = "0" ] && ok "Aware/Calm 锁定基线 $O/92 OK" || bad "Aware/Calm 基线异常 OK=$O FAILED=$F"
else
  bad "缺少 .aware-calm-baseline.sha256"
fi
if [ -f "$LC/.aware-v12.sha256" ]; then
  R=$(cd "$LC" && shasum -a 256 -c .aware-v12.sha256 2>&1)
  O=$(printf '%s\n' "$R" | grep -c 'OK$'); F=$(printf '%s\n' "$R" | grep -c 'FAILED')
  [ "$F" = "0" ] && ok "aware-v12 源文件清单 $O 项全部 OK" || bad "aware-v12 清单异常 OK=$O FAILED=$F"
else
  bad "缺少 .aware-v12.sha256"
fi

# 7. 无中间产物/密钥被跟踪
TRACKED=$(git -C "$REPO" ls-files 2>/dev/null)
N1=$(printf '%s\n' "$TRACKED" | grep -cE 'build/|dist/|\.face$|\.bin$')
[ "$N1" = "0" ] && ok "无构建中间产物被 git 跟踪" || bad "$N1 个中间产物被跟踪"
N2=$(printf '%s\n' "$TRACKED" | grep -ciE 'github_pat|_token|AuthKey|\.pem$|\.key$')
[ "$N2" = "0" ] && ok "无密钥类文件被 git 跟踪" || bad "$N2 个疑似密钥文件被跟踪"

# 8. 交接包完整性
NF=0
for f in HANDOFF.md handoff/01-environment.md handoff/02-commands.md handoff/03-state.md handoff/04-pitfalls.md handoff/05-resume.md handoff/snapshot.json handoff/scripts/resume-check.sh examples/life-core/aware-install-prep.md examples/life-core/aware-v12-evidence.md examples/life-core/previews/aware-v12-side-by-side.png; do
  [ -f "$REPO/$f" ] || { NF=$((NF+1)); info "缺失 $f"; }
done
[ "$NF" = "0" ] && ok "交接包关键文件齐全" || bad "交接包缺失 $NF 个文件"
python3 -m json.tool "$REPO/handoff/snapshot.json" >/dev/null 2>&1 && ok "snapshot.json 语法有效" || bad "snapshot.json 无法解析"

echo
echo "=== 结果: OK=$PASS  FAIL=$FAIL ==="
if [ "$FAIL" = "0" ]; then
  echo "环境具备继续开发条件。下一步：读 handoff/05-resume.md 的恢复清单与待办，"
  echo "先检查 coordination/INBOX_WORKBUDDY.md 与未关闭 Issues；人工开发期间保持每小时自动化 PAUSED。"
else
  echo "存在 FAIL 项，先按 handoff/01-environment.md 与 02-commands.md 修复后再开始开发。"
fi
exit 0
