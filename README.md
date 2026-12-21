# 腕上生命 Life on Wrist

小米手环 10 数字生命探索项目｜V1.0

**当前阶段：P0 环境审计待执行。** 项目仍处于方案与工具链验证阶段，尚未完成设备安装或 AI 联动。

## 项目目标
在小米手环 10 上呈现具有生命感的数字伙伴：可变化的视觉核心、休眠/感知/活跃/平静等状态，并逐步探索手机数据联动与 AI 交互。

## 设备
- MacBook Air 2017（Intel；历史记录 macOS 12.7，需实际核验）
- vivo S20
- Xiaomi Smart Band 10，屏幕 212 × 520

## 核心原则
1. 先验证表盘工具链，再设计并安装自定义表盘。
2. 普通表盘不等于可自由运行第三方 App；传感器、后台任务和 AI 能力必须分别验证。
3. AI 大脑优先运行在手机/云端，手环负责显示和有限交互。
4. 未经用户明确许可，不升级系统、不解绑/重置手环、不刷机、不读取或上传密钥与私人数据。
5. 所有未实测功能标记为“计划中”或“未验证”。

## 视觉方向
深色背景、青蓝主色、紫色与银白辅助色；半透明、有机形变的生命核心。四种状态：Dormant（休眠）、Aware（感知）、Active（活跃）、Calm（平静）。

## 开发阶段
| 阶段 | 目标 | 状态 |
|---|---|---|
| P0 | Mac 环境只读审计 | 待执行 |
| P1 | 建立工作区与工具链 | 待确认 |
| P2 | 跑通示例、预览、验证和打包 | 待执行 |
| P3 | 四种生命状态视觉设计 | 待执行 |
| P4 | 真实手环安装测试 | 待用户明确授权 |
| P5 | 手机数据联动可行性验证 | 待执行 |
| P6 | AI 交互原型 | 待执行 |

## 目录
- docs/PRODUCT_SPEC.md：产品需求
- docs/TECHNICAL_PLAN.md：技术路线和限制
- workbuddy/P0_ENV_AUDIT.md：第一条 WorkBuddy 任务
- collaboration/WORKFLOW.md：ChatGPT 与 WorkBuddy 协作流程
- logs/：任务报告、测试结果和故障记录
- design/reference/：效果图与视觉参考（待本地同步）

## 首要任务
只执行 P0 环境审计。检查系统版本、处理器、磁盘、Node/npm、Git、Python、浏览器和项目目录；不得安装软件或更改系统设置。

## 上游工具
- https://github.com/utsabfdahal/band10-toolkit
- https://github.com/utsabfdahal/band10-toolkit/blob/main/docs/installation.md

这是社区逆向工程工具，不是小米官方 SDK。所有能力以当前工具版本、手环固件和实测结果为准。