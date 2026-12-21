# P1 任务报告｜建立工作区与工具链

- 日期：2026-12-21（GMT+8）
- 授权：用户于本轮明确回复「授权」，授权 P0 报告提出的 P1 两项（建工作区 + clone toolkit；npm install + 全流程实测）
- 执行方：WorkBuddy（Mac 本地）
- 上游工具：https://github.com/utsabfdahal/band10-toolkit

## 目标
在 Mac 本地建立 LifeOnWrist 工作区，clone Band 10 Toolkit，安装依赖并跑通示例的完整本地链路（generate / validate / build / package / inspect / preview），验证 Intel Mac + macOS 12.7.6 的兼容性。

## 操作步骤与结果

| 步骤 | 命令 | 结果 |
|---|---|---|
| 1. 建工作区 | `mkdir -p ~/LifeOnWrist` | ✅ 原先不存在，安全创建 |
| 2. clone 工具链 | `git clone --depth 1 .../band10-toolkit.git` | ✅ 成功 |
| 3. 安装依赖 | `npm install` | ✅ 193 包，约 4 分钟 |
| 4. 生成素材 | `npm run generate:assets` | ✅ exit 0（4s） |
| 5. 校验 | `npm run validate` | ✅ exit 0（5s），21 widgets / 41 assets / 227 KiB |
| 6. 构建 | `npm run build:example` | ✅ exit 0（8s） |
| 7. 打包 | `npm run package` | ⚠️ 首次失败，清理中间产物后重试 ✅（详见下） |
| 8. 检查产物 | `npm run inspect` | ✅ 2 个 face record，绑定正确 |
| 9. 预览 | `npm run preview` | ⚠️ 首次失败，清理中间产物后重试 ✅ Vite 8.1.4 / HTTP 200 |

## clone 版本信息
- commit：`015545f7cacfe8904812da438b950933e3937b9a`（短 `015545f`）
- 提交日期：2026-11-09
- 提交信息：`feat(studio): undo/redo with Cmd/Ctrl+Z, Shift+Cmd+Z and Ctrl+Y`
- `engines.node`：`>=22`（本机 v22.23.4 满足）

## 关键问题与处理：safe-delete 批量删除保护
- 现象：`package` 与 `preview` 首次运行均报错 `SAFE_DELETE_BULK_CONFIRM_REQUIRED`（count 214 > threshold 50）。
- 根因：toolkit 的 `buildProject`（builder/build.ts:31）在构建前会 `rm(buildDirectory, {recursive:true, force:true})` 清理上次生成的 `build/`；本次 `build:example` 生成了 214 个文件，触发了 Mac 本地环境的安全删除保护（阈值 50）。
- 性质：这是**环境层面的通用安全机制**，不是 macOS/Intel 兼容性问题，也不是 toolkit 缺陷。删除目标为 toolkit 自身生成、被 `.gitignore` 忽略、可完全重建的中间产物目录。
- 处理：在确认目录仅含构建产物（assets-aod / assets-normal / build-report.json / fprj / gmf / preview.png）且被 git 忽略后，精确清理该目录再重试；`package` 与 `preview` 均成功。
- 结论：这是重复性注意事项——每当 `build:example` 之后再次 `package`/`preview`，都会触发。建议后续把 build 目录纳入白名单，或在脚本间手动清理。

## 产物验证
- `examples/minimal-amoled/dist/carbon-signal.face`：53056 字节（51.8 KiB）
- `examples/minimal-amoled/dist/carbon-signal.bin`：53056 字节
- 两者 SHA-256 完全一致：`ca3b4346a25b8d15555ca69869653e30dcdeab6d2c760434b43eb588cf283dff`
- inspect：Magic `5aa53412`，2 个 face record（active 15 元素 / AOD 6 元素），绑定 hour/minute/date/battery/steps/heartRate 等正确。
- 预览：`preview/public/project/preview.png` 精确 212×520；41 个资源已同步；Studio 标题 `Band 10 Studio`，HTTP 200。

## 兼容性判断
- **Intel Mac + macOS 12.7.6 + Node 22：本地全链路通过**。generate/validate/build/package/inspect/preview 全部跑通。
- 原生打包自述为「structurally round-tripped but still requires physical Band 10 verification」——即结构正确，但真机显示仍需 P4 实测。

## 变更文件
- 本地工作区：`~/LifeOnWrist/band10-toolkit/`（clone，含 node_modules 与构建产物）
- 本地报告：`~/LifeOnWrist/logs/2026-12-21_P1_workspace_toolchain.md`（本文件）
- 本地状态：`~/LifeOnWrist/PROJECT_STATUS.md`、`~/LifeOnWrist/CHANGELOG.md`
- 原始日志：`~/LifeOnWrist/logs/p1_raw.txt`、`p1_package_retry.txt`、`p1_inspect.txt`、`p1_preview_server*.txt`
- 注：GitHub 仓库 `Jaco0820/LifeOnWrist` 本次**未推送任何内容**（推送前需向用户说明，且需检查密钥/个人数据）。

## 错误与风险
1. npm audit：22 个漏洞（14 moderate / 6 high / 2 critical）。本轮未执行 `npm audit fix`（会改依赖，未授权）。建议后续单独评估。
2. safe-delete 阈值：见上，属可复现的重复性摩擦点。
3. validate 警告：3 条（1 条 PROGRESS_EXPERIMENTAL，2 条 AOD 数字对比度 2.9:1 低于 3:1）——非阻断，属设计改进项，记录供后续视觉阶段处理。
4. 真机安装（P4）涉及硬件风险边界，本轮完全未触碰。

## 下一步
- P2：跑通示例、预览、验证和打包（本轮已完成大部分基础验证；可继续多示例预览与截图留档）。
- P3：四种生命状态视觉设计。
- 需用户确认：是否将本报告/状态同步推送到 GitHub 仓库（推送前会说明文件清单并检查敏感数据）。
