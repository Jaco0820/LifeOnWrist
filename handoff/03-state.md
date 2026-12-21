# 03 · 项目状态与证据链（封存时）

> 数据截止：2026-12-21 22:18（GMT+8）；远端 main 当时为 `3d73c908ca818a2e38eb81b7f6aa8ee1a9368aa7`。封存包提交后，`git log -1` 即为封存 commit。

## 1. 阶段进度（真实状态，非计划表）

| 阶段 | 目标 | 状态 |
|---|---|---|
| P0 | Mac 环境只读审计 | ✅ 完成；报告 `handoff/local-reports/ENV_AUDIT.md` |
| P1 | 建立工作区与工具链 | ✅ 完成；clone + npm install + 全链路实测，报告 `handoff/local-reports/P1_workspace_toolchain.md` |
| P2 | 跑通示例、预览、验证和打包 | ✅ 已跑通并反复复用于四态/V1.2 构建 |
| P3 | 四种生命状态视觉设计 | ✅ 原型完成（Issue #3），并经 V1.1 修订（#4）、Aware V1.2 布局（#7） |
| P4 | 真实手环安装测试 | 🟡 **部分完成**：Aware V1.0 已由用户通过 Notify 安装到小米手环10，用户确认显示/动画/基本运行正常；V1.2 未安装。更高风险设备操作仍需逐项授权 |
| P5 | 手机数据联动可行性验证 | ⬜ 未开始 |
| P6 | AI 交互原型 | ⬜ 未开始 |

> 根 `README.md` 在封存时已同步修正（原先仍写"P0 待执行"，属过时描述）。

## 2. Issue ↔ commit ↔ 回报评论（全部已回报，Issue 仍 open 由审查方关闭）

| Issue | 标题 | 完成 commit | 回报 comment |
|---|---|---|---|
| #1 | [ChatGPT审查] 配置 WorkBuddy 任务轮询与进度上报闭环 | `c6ab48f`（另 `d1711d2`/`e036281` 为早期进度提交） | `7907058042`（另有 `7906908313`） |
| #2 | [测试][WorkBuddy闭环] 任务读取与回报验证 | 测试 Issue，已 closed | — |
| #3 | [P2/P3 开发] 创建 Life Core 四态数字生命视觉原型 | `dbc7411` | `7907476670` |
| #4 | [视觉修订] 重做 Dormant/Active，锁定原版 Aware/Calm | `c1b3c4f` | `7908146082` |
| #5 | [真机安装准备] 仅构建 Aware 测试表盘并核验安全安装路径 | `c21f3e7` | `7908455118` |
| #6 | [安装路径修正] 验证 Notify 临时卸载 Mi Fitness、安装后恢复官方管理的可行性 | `d484830` | `7908889664` |
| #7 | [视觉布局 V1.2] 中央生命动画 + 顶部/底部数据 + 独立 AOD | `3d73c90` | `7914959909` |

规范文档提交（ChatGPT 侧，非 WorkBuddy 回报）：`e606d9e`（V1 视觉方向）、`becf35a`（V1.1 定义）、`738ebdb`（V1.2 布局定义）。

## 3. 代码与资产结构

```
examples/life-core/
├── scripts/                            # 5 个生成/渲染脚本（权威副本，运行前 cp 到 toolkit）
├── states/
│   ├── dormant/   V1.1 凝聚态
│   ├── aware/     V1.0 原版锁定（真机基线）
│   ├── active/    V1.1 舒展态
│   ├── calm/      V1.0 原版锁定
│   └── aware-v12/ V1.2 中央生命布局（version 1.2.0，id 261201102）
├── previews/                           # 212×520 亮屏/AOD 预览 + 并排 + 安全边距检查图
├── _archive_v1/                        # 原版 Dormant/Active 备份（回滚用）
├── .aware-calm-baseline.sha256         # 92 个 Aware/Calm 源文件锁定哈希
├── .aware-v12.sha256                   # 54 个 aware-v12 源文件哈希
├── aware-calm-unchanged-evidence.md    # Issue #4 未改动三重证据
├── aware-install-prep.md               # Issue #5/#6 安装路径研究与最小风险流程
├── aware-v12-evidence.md               # Issue #7 证据与新旧回退说明
├── verification*.log                   # 各轮完整验证输出（5 个）
└── README.md
```

预览文件（其余同名规则见 `previews/`）：`dormant/aware/active/calm-{active,aod}.png`、`four-states-{active,aod}.png`、`aware-v12-{active,aod,side-by-side,safe-margin,safe-margin-active,safe-margin-aod}.png`。

## 4. 构建产物与哈希（本地已验证，产物本身不入库）

| 状态 | face 大小 | validate/build/package/inspect |
|---|---|---|
| dormant (V1.1) | 165016 B | 全 PASS |
| aware (V1.0 锁定) | 319874 B | 全 PASS |
| active (V1.1) | 239849 B | 全 PASS |
| calm (V1.0 锁定) | 335322 B | 全 PASS |
| aware-v12 (V1.2) | 451875 B（441.3 KiB） | 全 PASS，21 widgets / 51 assets |

关键哈希：
- `life-core-aware.face`（V1.0 回退基线）：`57c174b8c5cc732edd12d967e6b56ecf1561c39eb33bc02184972921ef0c761e`
- `life-core-aware-v12.face`（V1.2）：`464035115c69125c532caf628b276346c434a63f3109a7efa5911eb5636caffe`
- Aware/Calm 锁定基线校验：**92/92 OK，0 FAILED**（`.aware-calm-baseline.sha256`）
- aware-v12 源文件清单：54 项（`.aware-v12.sha256`）
- `.face` 与 `.bin` 内容一致；Magic `5aa53412`；V1.2 inspect：2 face records，亮屏 15 elements / AOD 6 elements。

## 5. GitHub Release（唯一真机回退基线）

- Tag：`life-core-aware-v1.0.0-test`，名称 `Life Core · Aware — 真机测试表盘（未经真机验证）`，prerelease。
- 资产：`life-core-aware-v1.0.0.face`（319874 B）、`aware-active-preview.png`（15167 B）、`aware-aod-preview.png`（5521 B）。
- 已做过下载回读 SHA-256 校验，与本地产物一致。
- **不要删除或覆盖**此 Release；V1.2 目前只有仓库内预览与产物，未发布新 Release。

## 6. 能力边界（不得虚报）

- **已验证**：静态预览、真实多帧循环动画（16–20 帧，160–260ms）、工具链 validate/build/package/inspect、本地 Vite 预览 HTTP 200、`.face` 结构 round-trip、下载回读一致性。
- **未验证**：真实 M2456B1 / 固件 3.1.33 上的显示；AOD 息屏亮度、动画流畅度、耗电、防烧屏；数据源在真机上的刷新；Notify 与 Mi Fitness 的实际权限/卸载切换；`.face` 与设备固件/地区兼容性；单个表盘内的实时状态切换。
- **未做**：连接手环、蓝牙操作、AuthKey 读取、sudo、刷机、解绑、重置、安装/卸载手机 App、安装 Dormant/Active/Calm 到设备。


## 用户封存决定补充（2026-12-21）

Aware V1.2 视觉效果被用户判定为不理想，当前暂停，不推广到其余三态、不安装真机。V1.2 只作为历史实验资料保存。Issue #7 已关闭（not planned），日后由用户重新提出再恢复。

真机状态：Aware V1.0 已在用户真实小米手环10安装成功，用户反馈显示、动画、基本运行正常；这是当前真机回退基线。V1.2 从未上表。
