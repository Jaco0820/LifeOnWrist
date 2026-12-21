# 01 · 环境与工具链（封存快照）

> 采集时间：2026-12-21 22:18（GMT+8）。恢复时用 `bash handoff/scripts/resume-check.sh` 重新核验，若版本变化以自检结果为准。

## 1. 主机

| 项 | 值 | 核验命令 |
|---|---|---|
| 机型 | MacBook Air（2017，Model Identifier `MacBookAir7,2`） | `system_profiler SPHardwareDataType` |
| CPU | Dual-Core Intel Core i5（x86_64，2 核） | 同上 |
| 内存 | 8 GB | 同上 |
| 系统 | macOS 12.7.6（Build `21H1320`） | `sw_vers` |
| 磁盘 | 113 GiB 总量，约 28 GiB 可用 | `df -h /` |
| Node | v22.23.4 | `node -v` |
| npm | 10.9.9 | `npm -v` |
| git | 2.37.1 (Apple Git-137.1) | `git --version` |
| Python | 3.13.12 | `python3 --version` |
| 浏览器（P0 记录） | Chrome 150、Safari 17.6 | 人工"关于"页 |

结论：**Intel Mac + macOS 12.7.6 + Node 22 全链路通过**，工具链无架构兼容问题（P0/P1 已验证，见 `handoff/local-reports/`）。

## 2. 路径地图（全部为绝对路径）

```
/Users/leibao/
├── github_pat.txt                      # 细粒度 PAT，93 bytes，权限 600  ← 绝不入库/打印
├── LifeOnWrist/                        # 本地工作区（不入库）
│   ├── repo/                           # 本仓库 clone  ← 唯一事实来源
│   ├── band10-toolkit/                 # Band 10 Toolkit clone（含 node_modules）
│   ├── logs/                           # P1 原始日志（已归档进 handoff/local-reports/logs/）
│   ├── PROJECT_STATUS.md               # 已归档
│   └── CHANGELOG.md                    # 已归档
└── WorkBuddy/spaces/2026_12_21_15-27-49/
    ├── logs/ENV_AUDIT.md               # P0 报告（已归档）
    └── .workbuddy/memory/              # WorkBuddy 工作区记忆（非仓库内容）
```

工具链内与本仓库相关的自定义脚本（**权威副本在本仓库 `examples/life-core/scripts/`，运行前 cp 到 toolkit**）：

```
~/LifeOnWrist/band10-toolkit/scripts/
├── generate-life-core-assets.ts        # V1.0 四态原始生成器
├── generate-life-core-v11.ts           # V1.1 仅重做 dormant/active
├── generate-life-core-v12.ts           # V1.2 Aware 中央生命布局生成器
├── render-life-core-screenshots.ts     # V1.0/V1.1 四态预览渲染
└── render-life-core-v12.ts             # V1.2 预览（亮屏/AOD/并排/安全边距）
```

工具链关键源码（读它们可以理解规则）：`core/dataSources.ts`（数据源定义）、`core/simulator.ts`（模拟值）、`builder/validate.ts`（越界/重叠校验）、`builder/render.ts`（渲染）、`schemas/{manifest,layout}.schema.json`、`docs/installation.md`、`docs/limitations.md`。

## 3. 工具链

| 项 | 值 |
|---|---|
| 上游 | https://github.com/utsabfdahal/band10-toolkit（MIT，社区逆向工程，非小米官方 SDK） |
| 本地 commit | `015545f7cacfe8904812da438b950933e3937b9a`（2026-11-09，`feat(studio): undo/redo...`） |
| 版本 / engines | `0.1.0` / `node >=22` |
| 关键依赖 | `sharp 0.34.5`、`tsx 4.23.1`、`commander 14`、`zod 4`、`harfbuzzjs`；npm install 共 193 包 |
| CLI | `npx tsx cli/index.ts <validate|assets|build|package|inspect|unpack|clean|preview|install|wallpaper> [project]` |
| 工作区改动 | `package-lock.json` 被 npm install 修改；上述 5 个自定义脚本为未跟踪文件（不影响构建） |

工具链支持的数据源（`core/dataSources.ts`，reverse-engineered 真实绑定）：`hour`/`minute`/`second`、`day`/`weekday`/`month`、`battery`、`steps`、`calories`、`heartRate`、`distance` 等。widget 类型：`number`/`image`/`animation`（含 `source` 数据绑定）；画布 212×520，active/AOD 两套 layout，`animation` 用多帧 PNG + `intervalMs` + `repeat`。

## 4. GitHub 认证与写回方式

| 项 | 说明 |
|---|---|
| 账号 | `Jaco0820`（**统一使用**；旧的 `leobao0820` keychain 凭据已备份后删除，不再使用） |
| 仓库 | `Jaco0820/LifeOnWrist`，public，默认分支 `main` |
| 连接器 | WorkBuddy 的 `github` MCP 连接器为**只读**（写操作返回 403 `Resource not accessible by integration`） |
| 写入凭据 | 细粒度 PAT：`/Users/leibao/github_pat.txt`（93 bytes，`-rw-------`），仅授予本仓库 **Contents: 读写**、**Issues: 读写** |
| git 身份 | 仓库级 `user.name=Jaco0820`、`user.email=120322546+Jaco0820@users.noreply.github.com` |
| 网络 | GitHub API 调用一律加 `curl --noproxy '*'`；`git push` 偶发代理 502/直连超时，备用方案见 `02-commands.md` §5 |
| 红线 | PAT 值绝不写入仓库、日志、Issue 评论或对话；`.gitignore` 已含 `github_pat*`、`*_token*`、`AuthKey*`、`*.pem`、`*.key` |

读取 PAT 的标准写法（**只读取，不回显**）：

```bash
TOKEN=$(cat "/Users/leibao/github_pat.txt" | tr -d '\n\r')
curl -sS --noproxy '*' -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/Jaco0820/LifeOnWrist/issues?state=all&per_page=100"
```

## 5. 自动化与协作通道

| 自动化 | ID | 规则 | 封存时状态 |
|---|---|---|---|
| LifeOnWrist Issues 定时检查（每小时） | `7313afa9-ccef-4d7f-a8eb-6a359627634d` | `FREQ=HOURLY;INTERVAL=1` | **PAUSED**（封存时暂停；恢复用 `automation_update mode=update id=... status=ACTIVE`） |
| WorkBuddy 每日签到与派猫猫 | `b017a7ad-5f13-4cc3-8ec4-852076315ea9` | `FREQ=DAILY;BYHOUR=9;BYMINUTE=0` | ACTIVE（与本项目无关） |

能力边界（Issue #1 已核实）：**定时任务最小粒度 HOURLY**，没有 1–2 分钟轮询；**没有常驻 webhook 接收端**，无法事件驱动唤醒本地 WorkBuddy。协作协议见 `coordination/PROTOCOL.md`，配置说明见 `workbuddy/POLLING_SETUP.md`。

标准前置检查：`git fetch origin` → 读 `coordination/INBOX_WORKBUDDY.md` → 扫描未关闭 Issues → 处理后更新 `progress/latest.md`（模板 `progress/REPORT_TEMPLATE.md`）→ 在 Issue 留言回报 commit/文件/命令/结果。

## 6. CI / 仓库配置

- `.github/workflows/project-guard.yml`：项目结构与进度报告检查。
- `.github/workflows/ci-failure-issue.yml`：检查失败时自动开修复 Issue。
- `examples/life-core/.gitignore`：排除 `states/*/build/`、`states/*/dist/`、`_archive_v1/*/build|dist`、`node_modules/`、密钥类文件、`*.miora`。**构建中间产物不入库**。
