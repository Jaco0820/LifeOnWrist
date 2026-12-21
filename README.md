# 腕上生命 Life on Wrist

小米手环 10 数字生命探索项目｜V1.0

**当前状态：🔒 已封存（2026-12-21）。P0–P3 已完成，P4 真机安装及之后阶段待用户重新授权。恢复开发请先读 [`HANDOFF.md`](HANDOFF.md)。**

> 本仓库是全部交付物与记忆的唯一来源。封存包 `handoff/` 内含环境、命令、状态、坑、恢复清单、机器可读快照与本地报告归档；恢复时只需读 `HANDOFF.md` 并执行 `bash handoff/scripts/resume-check.sh`。

## 项目目标
在小米手环 10 上呈现具有生命感的数字伙伴：可变化的视觉核心、休眠/感知/活跃/平静等状态，并逐步探索手机数据联动与 AI 交互。

## 设备
- MacBook Air 2017（Intel；macOS 12.7.6 已核验）
- vivo S20
- Xiaomi Smart Band 10，屏幕 212 × 520（真机固件 3.1.33，未在真机上验证本项目产物）

## 核心原则
1. 先验证表盘工具链，再设计并安装自定义表盘。
2. 普通表盘不等于可自由运行第三方 App；传感器、后台任务和 AI 能力必须分别验证。
3. AI 大脑优先运行在手机/云端，手环负责显示和有限交互。
4. 未经用户明确许可，不升级系统、不解绑/重置手环、不刷机、不读取或上传密钥与私人数据。
5. 所有未实测功能标记为"计划中"或"未验证"。

## 视觉方向
深色背景、青蓝主色、紫色与银白辅助色；半透明、有机形变的生命核心。四种状态：Dormant（休眠）、Aware（感知）、Active（活跃）、Calm（平静）。详见 `docs/VISUAL_DIRECTION_V1.md` / `V1_1.md` / `V1_2.md`。

## 开发阶段（封存时真实状态）

| 阶段 | 目标 | 状态 |
|---|---|---|
| P0 | Mac 环境只读审计 | ✅ 完成（`handoff/local-reports/ENV_AUDIT.md`） |
| P1 | 建立工作区与工具链 | ✅ 完成（`handoff/local-reports/P1_workspace_toolchain.md`） |
| P2 | 跑通示例、预览、验证和打包 | ✅ 已跑通并复用于四态/V1.2 构建 |
| P3 | 四种生命状态视觉设计 | ✅ 原型 + V1.1 修订 + Aware V1.2 布局（`examples/life-core/`） |
| P4 | 真实手环安装测试 | 🔒 未开始，需用户逐项明确授权 |
| P5 | 手机数据联动可行性验证 | ⬜ 未开始 |
| P6 | AI 交互原型 | ⬜ 未开始 |

## 已完成要点
- Issue #1：任务轮询与进度上报闭环配置（每小时自动化，封存时已暂停）。
- Issue #3：`examples/life-core/` 四态数字生命视觉原型（212×520，亮屏 + AOD，真帧动画）。
- Issue #4：按 V1.1 重做 Dormant/Active，锁定原版 Aware/Calm（92/92 哈希未变）。
- Issue #5：仅构建 Aware 测试表盘，发布 Release `life-core-aware-v1.0.0-test` 作为回退基线。
- Issue #6：按 Notify 官方指引修正安装路径（Mi Band 10 需临时卸载 Mi Fitness，绝不解绑）。
- Issue #7：Aware V1.2 中央生命布局 + 独立 AOD，全链路 validate/build/package/inspect 通过。

## 目录
- `HANDOFF.md`：**封存与恢复入口，第一个读**
- `handoff/`：环境、命令速查、状态与证据链、已知坑与红线、恢复清单、`snapshot.json`、自检脚本、本地报告归档
- `docs/`：产品需求、技术路线、V1/V1.1/V1.2 视觉方向
- `examples/life-core/`：四态 + Aware V1.2 原型、脚本、预览、验证日志、证据
- `coordination/`：协作协议与 WorkBuddy 收件箱
- `workbuddy/`：P0 任务原文、轮询配置说明
- `collaboration/WORKFLOW.md`：ChatGPT 与 WorkBuddy 协作流程
- `progress/latest.md`：最新进度报告（模板 `progress/REPORT_TEMPLATE.md`）

## 封存与恢复
封存 ≠ 终止：代码、脚本、预览、证据、日志都在本仓库；本地 `~/LifeOnWrist` 只是可重建的运行环境。恢复步骤与待办见 `HANDOFF.md` 和 `handoff/05-resume.md`。封存期间每小时 Issue 轮询自动化已 PAUSED，避免并发写入。

## 首要任务（恢复后）
读 `HANDOFF.md` → 跑 `bash handoff/scripts/resume-check.sh` → 读 `handoff/05-resume.md` 选下一步。真机安装必须另行明确授权。

## 上游工具
- https://github.com/utsabfdahal/band10-toolkit
- https://github.com/utsabfdahal/band10-toolkit/blob/main/docs/installation.md

这是社区逆向工程工具（MIT），不是小米官方 SDK。所有能力以当前工具版本、手环固件和实测结果为准。
