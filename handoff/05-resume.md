# 05 · 恢复清单与后续路线图

## A. 恢复检查清单（用户回来后按顺序做）

- [ ] 1. `cd /Users/leibao/LifeOnWrist/repo && git fetch origin && git status --short`
- [ ] 2. `bash handoff/scripts/resume-check.sh`，确认全部 `OK`（只读自检：环境、路径、凭据存在性、基线哈希、远端同步、无中间产物）
- [ ] 3. 读 `handoff/snapshot.json` 与 `handoff/03-state.md`，确认封存后仓库是否被他人/自动化改过（对比 `repo.head` 与 Issue 列表）
- [ ] 4. 读 `coordination/INBOX_WORKBUDDY.md` 和未关闭 Issues（用 `02-commands.md` §1 的命令），看有无新任务
- [ ] 5. 若需要重新派发定时检查：把自动化 `7313afa9-ccef-4d7f-a8eb-6a359627634d` 改回 ACTIVE（`automation_update mode=update`）；**若要人工开发，保持 PAUSED 以避免并发写冲突**
- [ ] 6. 从下面 B 节挑一项，读 `04-pitfalls.md` 后开始；完成后按 `PROTOCOL.md` 更新 `progress/latest.md` 并在对应 Issue 回报

> 若自检失败（例如 toolkit 丢失）：`git clone --depth 1 https://github.com/utsabfdahal/band10-toolkit.git ~/LifeOnWrist/band10-toolkit`（对齐 commit `015545f`）→ `npm install` → 用 `02-commands.md` §2 恢复 5 个自定义脚本。仓库是所有交付物的唯一来源，本地产物均可重建。

## B. 待办清单（封存点之后，按依赖排序）

| # | 事项 | 前置 | 需要用户批准 |
|---|---|---|---|
| 1 | 暂停 V1.2；用户已认为视觉效果不理想，未来重新开始时先讨论全新视觉方向 | 用户主动恢复项目 | 用户确认 |
| 2 | 仅在用户重新认可新视觉方向后，再考虑推广到 Dormant / Active / Calm | 用户重新确认方向 | 是 |
| 3 | 状态机 / 实时状态切换的离线模拟（先仓库内，不碰设备） | 2 | 否 |
| 4 | `npm audit` 22 项漏洞评估；`WORKFLOW.md` private/public 不一致修正 | 无 | 否（改依赖需确认） |
| 5 | P4 真机安装测试（含 Notify 卸载/重装流程、AuthKey、回退验证） | 用户明确授权 | **是，逐项** |
| 6 | 1–2 分钟轮询 / webhook 事件中继（当前只有 HOURLY 自动化） | 无 | 是（涉及服务部署） |
| 7 | P5 手机数据联动、P6 AI 交互原型 | 5 | 是 |

## C. 路线图与每步验收标准

**阶段 A：视觉方向重启（当前暂停）**

用户已明确认为 V1.2 动画效果不理想，暂不继续。未来恢复时不要直接按旧 V1.2 规范推广；先听取用户新的视觉想法，再决定是否复用布局代码。
- V1.2 仅作历史实验参考，不作为已验收设计；除非用户重新明确要求，否则不继续该方向。
- 每态：新目录/新版本号/新文件名；亮屏顶部电量+时间+日期、中央生命体、底部卡路里/步数/心率；AOD 静态黑底两行时间；生成单态亮屏/AOD/并排/安全边距预览；`validate/build/package/inspect` 全 PASS；记录产物大小与 SHA-256；再次校验 `.aware-calm-baseline.sha256` 92/92。
- 完成后更新 `examples/life-core/README.md`、`progress/latest.md`，提交并在 Issue 回报，然后**暂停等待验收**。

**阶段 B：状态机离线模拟**
- 明确"四态是四个独立 `.face` 项目"，实时切换尚未实现；先做仓库内状态定义/切换时序文档与模拟，不声称设备端可行。

**阶段 C：P4 真机**
- 严格按 `examples/life-core/aware-install-prep.md` 的最小风险一次性流程；出现 reset/pair as new/unbind/重新配对立即停止；V1.0 Release 为回退基线。
- 真机验收项：AOD 息屏亮度、动画流畅度、耗电、防烧屏、数据源刷新、`.face` 与固件 3.1.33 兼容性。

**阶段 D：P5/P6**
- 手机/云端做 AI 大脑，手环只负责显示与有限交互（`docs/TECHNICAL_PLAN.md` 的核心原则）；普通表盘 ≠ 可自由运行第三方 App，传感器/后台任务/AI 能力须分别验证。

## D. 谁决定什么

- **用户**：目标、视觉验收、方向批准、所有高风险设备/系统操作的逐项授权。
- **WorkBuddy**：本地执行、验证、证据、提交、Issue 回报。
- **ChatGPT**（通过 GitHub Issue）：审查方案/进度/证据、派发修正任务；不直接访问 Mac。
- **GitHub**：唯一共享任务队列与可追溯记录。

## E. 封存约定

- 封存 ≠ 终止：所有代码、脚本、预览、证据、日志、本地报告都在本仓库；本地 `~/LifeOnWrist` 只是可重建的运行环境。
- 封存期间每小时自动化已 PAUSED，不会自动产生新提交或并发写入。
- 恢复后若发现 `handoff/snapshot.json` 与现状不符，以**仓库当前 main 与 `git log`/自检输出**为准，并把差异写进新一轮 `progress/latest.md`。


## 当前暂停点（2026-12-21）

用户认为 V1.2 动画视觉效果不理想，决定有空再做。不要主动推广到其余三态，不要安装 V1.2。未来恢复必须先重新讨论视觉方向。Aware V1.0 已成功安装且用户确认正常，继续作为真机回退基线。
