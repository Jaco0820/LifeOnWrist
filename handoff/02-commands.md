# 02 · 命令速查（可直接复制执行）

> 约定：`REPO=/Users/leibao/LifeOnWrist/repo`，`TK=/Users/leibao/LifeOnWrist/band10-toolkit`。
> 所有命令在对应仓库根目录执行；`npx tsx` 依赖 `TK/node_modules`（已 npm install）。

## 1. 每次开工的前置检查

```bash
cd "$REPO" && git fetch origin && git status --short && git log -1 --oneline HEAD && git log -1 --oneline origin/main
TOKEN=$(cat "/Users/leibao/github_pat.txt" | tr -d '\n\r')
curl -sS --noproxy '*' -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/Jaco0820/LifeOnWrist/issues?state=open&per_page=100" \
  | python3 -c 'import sys,json; d=json.load(sys.stdin); [print("#%d %s comments=%d" % (i["number"],i["title"],i["comments"])) for i in d]'
# 再读 coordination/INBOX_WORKBUDDY.md 与 progress/latest.md
```

## 2. 恢复工具链自定义脚本（若 toolkit 里缺失或不同步）

```bash
cd "$REPO" && for f in generate-life-core-assets.ts generate-life-core-v11.ts generate-life-core-v12.ts render-life-core-screenshots.ts render-life-core-v12.ts; do
  cp -f "examples/life-core/scripts/$f" "$TK/scripts/$f"
done
diff -q "$REPO/examples/life-core/scripts/generate-life-core-v12.ts" "$TK/scripts/generate-life-core-v12.ts" && echo "scripts SAME"
```

> 脚本必须在 `TK/` 下运行（`npx tsx` 解析 node_modules），但它们把资产/预览写入 `REPO/examples/life-core/`。

## 3. 生成资产与预览

```bash
cd "$TK"
npx tsx scripts/generate-life-core-assets.ts          # V1.0 四态原始生成器（谨慎：会重写四态资产）
npx tsx scripts/generate-life-core-v11.ts              # V1.1 仅重做 dormant/active，不碰 aware/calm
npx tsx scripts/generate-life-core-v12.ts              # V1.2 仅写 states/aware-v12/
npx tsx scripts/render-life-core-screenshots.ts        # 四态 8 张单态预览 + 并排图
npx tsx scripts/render-life-core-v12.ts                # V1.2 亮屏/AOD/并排/安全边距预览
```

## 4. 单态全链路（以 aware-v12 为例）

```bash
cd "$TK" && P="$REPO/examples/life-core/states/aware-v12"
npx tsx cli/index.ts validate "$P"
npx tsx cli/index.ts build "$P"
# package 会清理 build/，若触发批量删除保护，先精确删可重建的 gitignored 中间目录：
[ -d "$P/build" ] && /bin/rm -rf "$P/build"
npx tsx cli/index.ts package "$P"
npx tsx cli/index.ts inspect "$P/dist/life-core-aware-v12.face"
shasum -a 256 "$P/dist/life-core-aware-v12.face" "$P/dist/life-core-aware-v12.bin"
stat -f '%N %z bytes' "$P/dist/life-core-aware-v12.face"
```

各态产物名：`life-core-{dormant,aware,active,calm,aware-v12}.face`。批量循环：

```bash
cd "$TK" && for st in dormant aware active calm aware-v12; do
  P="$REPO/examples/life-core/states/$st"
  echo "=== $st ==="
  npx tsx cli/index.ts validate "$P" || exit 1
  [ -d "$P/build" ] && /bin/rm -rf "$P/build"
  npx tsx cli/index.ts package "$P" || exit 1
  npx tsx cli/index.ts inspect "$P/dist/life-core-$st.face" || exit 1
done
```

其他有用命令：`npx tsx cli/index.ts preview "$P"`（React 实时编辑器，Vite，HTTP 200 已验证）、`npx tsx cli/index.ts unpack <file> <dir>`（反编译 .face）、`npx tsx cli/index.ts clean "$P"`。

## 5. 锁定基线与证据核验

```bash
cd "$REPO/examples/life-core"
shasum -a 256 -c .aware-calm-baseline.sha256 2>&1 | awk '/FAILED/{f++; print} /OK$/{o++} END{printf "baseline OK=%d FAILED=%d\n",o,f+0}'
shasum -a 256 -c .aware-v12.sha256 2>&1 | awk '/FAILED/{f++; print} /OK$/{o++} END{printf "aware-v12 OK=%d FAILED=%d\n",o,f+0}'
shasum -a 256 previews/*.png | head -20
```

重新生成某版本源文件哈希清单（写回仓库前先确认内容自洽）：

```bash
cd "$REPO/examples/life-core" && find states/aware-v12 -type f \( -name '*.svg' -o -name '*.png' -o -name '*.json' \) \
  ! -path '*/build/*' ! -path '*/dist/*' | sort | xargs shasum -a 256 > .aware-v12.sha256
```

## 6. GitHub API 写回（PAT，勿回显令牌）

```bash
TOKEN=$(cat "/Users/leibao/github_pat.txt" | tr -d '\n\r')
# 读单个 Issue / 评论
curl -sS --noproxy '*' -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/Jaco0820/LifeOnWrist/issues/7/comments"
# 在 Issue 留言（body 写成 JSON 文件，避免转义问题）
curl -sS --noproxy '*' -o /tmp/result.json -w '%{http_code}\n' -X POST \
  "https://api.github.com/repos/Jaco0820/LifeOnWrist/issues/7/comments" \
  -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  -H "Content-Type: application/json" --data-binary @/tmp/comment.json
```

创建 Release / 上传资产（Issue #5 已验证的写法）：

```bash
curl -sS --noproxy '*' -X POST "https://api.github.com/repos/Jaco0820/LifeOnWrist/releases" \
  -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  -H "Content-Type: application/json" --data-binary @/tmp/release.json   # 取返回 upload_url 去掉 {?...}
curl -sS --noproxy '*' -X POST "$UP?name=<asset-name>" \
  -H "Authorization: Bearer $TOKEN" -H "Accept: application/vnd.github+json" \
  -H "Content-Type: application/octet-stream" --data-binary @"$FILE"
```

## 7. 提交与推送

```bash
cd "$REPO" && git config user.name "Jaco0820" && git config user.email "120322546+Jaco0820@users.noreply.github.com"
git add <具体文件> && git diff --cached --name-only | grep -E 'build/|dist/|\.face$|\.bin$|github_pat' || echo "clean"
git commit -m "..." && git fetch origin && git rev-list --left-right --count HEAD...origin/main
git push origin main
```

**push 备用方案**（若代理 502 / 直连超时）：用 REST git-data API 依次 `POST /git/blobs`（逐个文件）→ `POST /git/trees`（基于远端 main 的 tree，带上新 blob）→ `POST /git/commits`（parent 为远端 main SHA）→ `PATCH /git/refs/heads/main`，最后 `git fetch origin` 对齐本地。Issue #4 曾用此法成功（远端 tree 312 blobs 与本地一致）。

## 8. 提交前敏感信息自检

```bash
cd "$REPO" && git diff --cached | grep -niE 'github_pat_[A-Za-z0-9]{20}|ghp_[A-Za-z0-9]{20}|Bearer [A-Za-z0-9_]{40}|AuthKey|密码|验证码' || echo "no secrets"
git status --short | grep -E 'build/|dist/|\.face$|\.bin$' || echo "no build artifacts"
```
