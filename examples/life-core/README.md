# Life Core — 四态数字生命视觉原型

《腕上生命 V1.0》的第一个可见原型：在 Xiaomi Smart Band 10 的 **212×520** 画布上，呈现同一个数字生命的四种状态。

> 本目录包含本地视觉原型与打包验证。**Aware V1.0 已由用户通过 Notify 成功安装到真实小米手环10，用户确认显示、动画和基本运行正常；V1.2 仅构建验证，未安装到真机。** 本目录的构建脚本本身不连接蓝牙、不读取 AuthKey。

> **V1.1 修订（Issue #4）**：按用户确认的视觉方向，仅重做 **Dormant（凝聚态）** 与 **Active（舒展态）**；**Aware、Calm 完整保留原版**（字节级与输出均未变，见 `aware-calm-unchanged-evidence.md`）。原版 Dormant/Active 资产备份于 `_archive_v1/`。

## 四态

| 状态 | 视觉特征 | 版本 | 预览 |
|---|---|---|---|
| **Dormant** 休眠｜凝聚态 | 向内收拢的紧凑半透明体、微弱青蓝光核、低频呼吸、极少内部光流 | **V1.1 重做** | `previews/dormant-active.png` |
| **Aware** 感知 | 核心亮起、青蓝脉冲、少量感知波纹 | 原版锁定 | `previews/aware-active.png` |
| **Active** 活跃｜舒展态 | 同一核心向外舒展少量柔软弧线、更明亮青蓝核、缓慢环绕，无爆炸/高速粒子 | **V1.1 重做** | `previews/active-active.png` |
| **Calm** 平静 | 核心舒展、青蓝+银白过渡、缓慢呼吸 | 原版锁定 | `previews/calm-active.png` |

四态共享同一构图：顶部大号时间、下方状态标签、居中的有机生命核心、底部克制的电量。差异只来自核心的**姿态、亮度、内部光流/外层结构动态**，确保它们是"同一个生命体"的不同状态。每种状态另有独立的极简 AOD 预览：`previews/<state>-aod.png`。

另提供四态并排对比图：`previews/four-states-active.png`、`previews/four-states-aod.png`（用于验收"同一生命体、差异清晰克制"）。

## 目录结构

```
life-core/
├── scripts/                 # 生成脚本（在 toolkit 仓库内运行）
│   ├── generate-life-core-assets.ts      # V1.0 四态原始生成器
│   ├── generate-life-core-v11.ts         # V1.1 仅重做 dormant/active
│   └── render-life-core-screenshots.ts
├── states/
│   ├── dormant/{manifest.json,layout.json,assets/}   # V1.1 凝聚态
│   ├── aware/...                        # 原版锁定
│   ├── active/...                       # V1.1 舒展态
│   └── calm/...                         # 原版锁定
├── previews/                # 单态 212×520 预览 + 四态并排对比图
├── _archive_v1/             # 原版 Dormant/Active 备份（回滚用）
├── .aware-calm-baseline.sha256           # 修订前 Aware/Calm 源文件哈希
├── aware-calm-unchanged-evidence.md      # 未改动三重证据
├── verification.log         # V1.0 验证输出
├── verification-v11.log     # V1.1 验证输出（四态）
└── README.md
```

每个 `states/<state>/` 是一个独立的 Band 10 Toolkit face 项目（`manifest.json` + `layout.json` + `assets/`），可单独验证与打包。

## 素材来源与许可

- **生命核心视觉**：本项目原创设计，由 `scripts/generate-life-core-assets.ts` 用 SVG 径向渐变 + 图层程序化生成（光晕、核、波纹环、能量粒子），四态参数化。
- **时间数字字形**：七段式数字，脚本自绘（28×58 银白 / 14×26 青蓝），不依赖外部字体。
- **工具链**：Band 10 Toolkit（MIT，上游 `utsabfdahal/band10-toolkit`）；本项目遵循其 MIT 许可并保留结构参考（minimal-amoled / rlc-singularity / circuit-link 的布局、动画帧与 AOD 组织方式）。
- 无第三方图片、无字体文件入库。

## 运行命令

命令在 Band 10 Toolkit 仓库根目录执行（脚本用 `npx tsx`）：

```bash
# 1) V1.1 仅重做 Dormant/Active（不会触碰 Aware/Calm）
npx tsx scripts/generate-life-core-v11.ts

# 2) 生成 8 张单态 212×520 预览图（重渲染四态，写入本仓库 previews/）
npx tsx scripts/render-life-core-screenshots.ts

# 3) 对某一态执行工具链校验 / 构建 / 打包 / 检查
npx tsx cli/index.ts validate ../repo/examples/life-core/states/dormant
npx tsx cli/index.ts build    ../repo/examples/life-core/states/dormant
npx tsx cli/index.ts package  ../repo/examples/life-core/states/dormant
npx tsx cli/index.ts inspect  ../repo/examples/life-core/states/dormant/dist/life-core-dormant.face
```

> 注意：`package` 会清理上一次的 `build/` 中间目录。若遇到批量删除保护，先删除对应 `states/<state>/build/`（可重建、已 gitignore）再重试。

## 输出文件

- 单态预览：`previews/<state>-active.png`、`previews/<state>-aod.png`（均 212×520）
- 并排对比：`previews/four-states-active.png`、`previews/four-states-aod.png`
- 打包产物：`states/<state>/dist/life-core-<state>.face` 与 `.bin`（构建中间产物，不入库）
- 验证日志：`verification.log`（V1.0）、`verification-v11.log`（V1.1）
- 未改动证据：`aware-calm-unchanged-evidence.md` + `.aware-calm-baseline.sha256`

## V1.1 验证结果（Issue #4）

| 状态 | 版本 | validate | build | package | inspect | face 大小 |
|---|---|---|---|---|---|---|
| dormant | V1.1 凝聚态 | PASS | PASS | PASS | PASS | 165016 B |
| aware | 原版锁定 | PASS | PASS | PASS | PASS | 319874 B（未变） |
| active | V1.1 舒展态 | PASS | PASS | PASS | PASS | 239849 B |
| calm | 原版锁定 | PASS | PASS | PASS | PASS | 335322 B（未变） |

Aware/Calm 未改动的三重证据：源文件哈希 92/92 一致、预览 PNG 输出哈希 4/4 一致、打包产物大小与 V1.0 记录完全一致。详见 `aware-calm-unchanged-evidence.md`。

## 静态稿 / 帧动画 / 实时切换 —— 能力边界（重要）

- **静态视觉稿**：四张 active 预览 + 四张 AOD 预览，是工具链确定性渲染的 PNG 截图，每张代表该状态的一个视觉相位。
- **帧动画**：每个状态的状态核心是**真正的多帧循环动画**（16–20 帧，间隔 160–260ms），已写入 `layout.json` 的 `animation` widget，并通过 validate/build/package/inspect。这是工具链原生支持的动画形式。
- **实时状态切换**：**未实现、未验证**。四态目前是四个独立的表盘项目，并未在单个表盘内根据手环/手机状态实时切换。是否能在真实设备上实时切换，取决于表盘刷新机制与手机通信能力，属于后续验证项。
- **AOD**：每态提供独立极简 AOD（低亮度时间 + 核心轮廓，无动画、无秒）；原生运行时 opacity 支持不完整，已用低亮度素材规避，真实息屏效果仍需设备实测。

## 未验证项（不虚报）

- 未在真实 Xiaomi Smart Band 10 上安装或显示（需用户明确批准）。
- 未验证 `.face/.bin` 与本机/手环固件的实际兼容性（native 打包为结构正确，仍需真机）。
- 未验证心率/步数等数据联动与手机向手环推送状态。

## 提交与证据

见本 Issue #3 留言中的 commit SHA、预览图路径与 `verification.log` 内容。完成本地原型后**暂停**，不进入真实手环安装阶段。

## Aware 真机安装准备（Issue #5）

- 说明与交付路径：[`aware-install-prep.md`](aware-install-prep.md)（Issue #6 已按 Notify 官方指引修正安装路径：Mi Band 10 需临时卸载 Mi Fitness，绝不解绑）
- 完整验证日志：[`verification-aware-install-prep.log`](verification-aware-install-prep.log)
- 测试表盘 Release：https://github.com/Jaco0820/LifeOnWrist/releases/tag/life-core-aware-v1.0.0-test
- 仍然只是**安装准备**，没有连接或安装到任何真实设备；等待用户明确确认后再进入真机阶段。

## Aware V1.2 中央生命新布局（Issue #7）

按用户实拍参考图重构信息布局，**仅先完成 Aware 一态**作为第一阶段预览；原版 Aware V1.0 / Calm 未改动（基线 92/92 通过）。

- 新状态目录：`states/aware-v12/`（version `1.2.0`，id `261201102`，产物 `life-core-aware-v12.face`）
- 亮屏：顶部电量/时间/日期星期，中央放大生命体（192×192，16 帧），底部卡路里/步数/心率（真实数据源绑定）
- AOD：静态黑底，顶部电量 + 两行大号时间 + 日期星期，无动画/健康数据
- 预览：`previews/aware-v12-active.png`、`aware-v12-aod.png`、`aware-v12-side-by-side.png`、`aware-v12-safe-margin*.png`
- 证据与回退说明：[`aware-v12-evidence.md`](aware-v12-evidence.md)；源文件哈希：`.aware-v12.sha256`；完整验证输出：`verification-v12.log`
- 验证：validate/build/package/inspect 全 PASS，产物 451,875 B（SHA-256 `464035115c69…6caffe`）
- V1.0 回退包仍为 GitHub Release `life-core-aware-v1.0.0-test`；本轮未连接/安装任何真实设备，等待视觉验收。

## 项目封存与恢复（2026-12-21）

本目录所有产物已随项目封存入库。恢复开发请先读根目录 [`HANDOFF.md`](../../HANDOFF.md)，完整信息包在 [`handoff/`](../../handoff/)（环境、命令速查、状态与证据链、已知坑与红线、恢复清单、`snapshot.json`、只读自检脚本）。本目录 `scripts/` 是 5 个生成/渲染脚本的**权威副本**，运行前需复制到 `~/LifeOnWrist/band10-toolkit/scripts/`（见 `handoff/02-commands.md` §2）。原版 Aware/Calm 锁定基线（`.aware-calm-baseline.sha256`）与 V1.0 Release 回退包不得覆盖或删除。


## 用户封存决定（2026-12-21）

用户认为 Aware V1.2 动画视觉效果不理想，决定暂时停止，日后有空再继续。V1.2 作为历史实验版本保存，不代表视觉验收通过；不推广到其余三态、不安装到真机。未来恢复请先读根目录 `HANDOFF.md`。
