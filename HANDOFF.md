# HANDOFF — 项目封存与恢复入口

> **封存时间**：2026-12-21 22:20（GMT+8）
> **封存起点 main commit**：`3d73c908ca818a2e38eb81b7f6aa8ee1a9368aa7`（封存前的最后一次开发提交）
> **封存包提交**：用 `git log -1` 查看（本文件所在提交）；机器可读信息在 `handoff/snapshot.json` 的 `repo.head_at_seal_start` 等字段
> **状态**：🔒 已封存（暂停开发，非终止）。所有资料都在本仓库，恢复时**只需读取本文件**即可继续。
> **封存范围**：P0–P3 的仓库内工作 + Issue #1/#3/#4/#5/#6/#7 全部完成；P4 真机安装及之后阶段未开始。

---

## 一句话现状

《腕上生命 Life on Wrist V1.0》已在 Mac 本地跑通 Band 10 Toolkit 全链路，完成四态数字生命视觉原型、V1.1 修订、Aware V1.2 中央生命布局，并把 Aware V1.0 测试表盘做成 GitHub Release 资产；**所有工作都是本地视觉/打包验证，从未连接或安装到真实手环**。真机阶段需要用户重新明确授权。

## 恢复时第一件事（按顺序执行）

```bash
# 1. 同步仓库（唯一事实来源）
cd /Users/leibao/LifeOnWrist/repo && git fetch origin && git status --short

# 2. 一键环境自检（只读，不改动任何东西）
bash handoff/scripts/resume-check.sh

# 3. 读取机器可读快照，确认与自检结果一致
cat handoff/snapshot.json
```

自检全部 `OK` 后，按 `handoff/05-resume.md` 的"恢复清单"和"后续路线图"挑下一步；不要跳过 `handoff/04-pitfalls.md` 的红线与已知坑。

## 阅读顺序（信息包目录）

| 文件 | 内容 | 什么时候读 |
|---|---|---|
| `HANDOFF.md` | 本文件：封存状态、恢复第一步、速查表、红线 | **第一个读** |
| `handoff/01-environment.md` | 机器/系统/工具链版本、所有绝对路径、凭据位置与认证方式、自动化配置 | 需要跑命令或重新配环境时 |
| `handoff/02-commands.md` | 全链路命令速查、生成/渲染脚本用法、GitHub API 写法、核验命令 | 每次动手前 |
| `handoff/03-state.md` | 阶段进度、Issue ↔ commit ↔ 回报评论映射、产物清单与哈希、证据与 Release | 需要知道"做到哪了" |
| `handoff/04-pitfalls.md` | 已知坑与解法、并发冲突、未验证项、安全红线 | 动手前必读 |
| `handoff/05-resume.md` | 恢复检查清单、待办清单、后续路线图、验收标准 | 决定下一步时 |
| `handoff/snapshot.json` | 机器可读快照（环境、commit、产物哈希、Issue、自动化、边界） | 想快速比对状态时 |
| `handoff/local-reports/` | P0 环境审计、P1 工具链报告、PROJECT_STATUS、CHANGELOG、P1 原始日志（原本只在本地 `~/LifeOnWrist`，封存时归档入库） | 需要历史细节时 |

## 关键事实速查

| 项 | 值 |
|---|---|
| 仓库 | `Jaco0820/LifeOnWrist`（public），https://github.com/Jaco0820/LifeOnWrist |
| 本地仓库 | `/Users/leibao/LifeOnWrist/repo` |
| 本地工作区 | `/Users/leibao/LifeOnWrist`（含 `band10-toolkit/`、`logs/`、`PROJECT_STATUS.md`、`CHANGELOG.md`） |
| 工具链 | `~/LifeOnWrist/band10-toolkit`，上游 `utsabfdahal/band10-toolkit`，commit `015545f7cacfe8904812da438b950933e3937b9a`，v0.1.0 |
| 系统 | macOS 12.7.6 / MacBookAir7,2 / Intel i5 / 8GB；Node v22.23.4 / npm 10.9.9 / git 2.37.1 / Python 3.13.12 |
| 画布 | 212×520 AMOLED，active + AOD 双主题，Magic `5aa53412` |
| GitHub 写凭据 | 细粒度 PAT 文件 `/Users/leibao/github_pat.txt`（**绝不入库、绝不打印内容**），权限 Contents/Issues 读写 |
| GitHub 身份 | 统一用 `Jaco0820`；旧 `leobao0820` 凭据已删除，不再使用 |
| git 提交身份 | `Jaco0820 <120322546+Jaco0820@users.noreply.github.com>`（仓库级 config） |
| 轮询自动化 | `LifeOnWrist Issues 定时检查（每小时）`，ID `7313afa9-ccef-4d7f-a8eb-6a359627634d`，`FREQ=HOURLY;INTERVAL=1`；**封存时已 PAUSED** |
| 当前原型 | `examples/life-core/`，五个状态目录：`dormant`、`aware`、`active`、`calm`（V1.1/锁定基线）、`aware-v12`（V1.2 新布局） |
| 唯一真机回退基线 | Release `life-core-aware-v1.0.0-test`（含 `life-core-aware-v1.0.0.face`，319874 B） |
| 唯一共享任务队列 | GitHub Issues；收件箱 `coordination/INBOX_WORKBUDDY.md`；进度 `progress/latest.md` |

## 封存时的红线（继续开发仍适用）

1. 不连接真实手环、不操作蓝牙、不安装/卸载手机 App、不读取或上传 AuthKey / 密码 / 验证码 / API Key。
2. 不解绑、不重置、不刷机、不降级、不执行 sudo、不升级系统，除非用户**逐项明确批准**。
3. 不在公开仓库提交任何密钥、个人隐私或真实健康数据；PAT 只放本机 `/Users/leibao/github_pat.txt`。
4. 不覆盖或改写已锁定的原版 Aware / Calm 资产与 V1.0 回退包；新版本一律用新目录、新文件名、新版本号。
5. 未实测的功能一律标注"未验证/计划中"，不虚报为已完成。
6. 每次提交前先 `git fetch origin`；处理 Issue 后在 Issue 留言给出 commit / 文件 / 命令 / 结果。

## 未完成的事（封存点之后）

- [ ] 用户对 `previews/aware-v12-side-by-side.png` 做视觉验收。
- [ ] 若验收通过，把 V1.2 布局系统推广到 Dormant / Active / Calm 三态。
- [ ] 状态机 / 实时状态切换（离线模拟，再谈设备端）。
- [ ] P4 真机安装测试（需用户重新明确授权；参考 `examples/life-core/aware-install-prep.md`）。
- [ ] P5 手机数据联动、P6 AI 交互原型。
- [ ] 工具链 `npm audit` 22 项漏洞评估；`WORKFLOW.md` 记 private 而仓库实为 public 的不一致待审查。
- [ ] 1–2 分钟轮询 / webhook 事件触发（当前只有每小时自动化，且已暂停）。

---

**恢复方式总结**：`git fetch origin` → `bash handoff/scripts/resume-check.sh` → 读 `handoff/05-resume.md` → 从待办清单里选一项，其余信息按需查阅本表。仓库就是全部记忆，本地路径可重建、可核验。


## 2026-12-21 用户最终封存决定（补充）

用户认为 Aware V1.2 动画视觉效果不理想，决定暂时停止，日后有空再继续。V1.2 代码、预览、构建日志和交接资料全部保留为历史实验档案，不视为视觉验收通过；不得自动推广到其余三态或安装到真机。GitHub Issue #7 已关闭（not planned），未来用户重新提出时再开新任务。

**真机事实更正**：Aware V1.0（Release `life-core-aware-v1.0.0-test`）已成功安装到用户的小米手环10；用户报告显示、动画及基本运行均正常。当前真机回退基线是已安装的 Aware V1.0，而不是“从未安装任何表盘”。
