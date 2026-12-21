# Aware V1.2 新布局证据与回退说明（Issue #7）

> 生成时间：2026-12-21 22:12（GMT+8）｜对应 Issue #7「[视觉布局 V1.2] 中央生命动画 + 顶部/底部数据 + 独立 AOD」
> 本轮只在仓库内做视觉开发、预览、构建、打包和文档更新；**未连接手环、未操作蓝牙、未安装/卸载 App、未读取 AuthKey**。

## 1. 新版本与产物

- 新状态目录：`states/aware-v12/`（全新文件，未覆盖 `states/aware/` 或 `states/calm/`）
- Manifest：`id = 261201102`，`version = 1.2.0`，`output = life-core-aware-v12`
- 新文件名：`life-core-aware-v12.face` / `.bin`（本地构建产物，`states/*/dist/` 与 `build/` 不入库）
- 产物大小：451,875 B（441.3 KiB），`.face` 与 `.bin` 字节一致
- 产物 SHA-256：`464035115c69125c532caf628b276346c434a63f3109a7efa5911eb5636caffe`
- 源文件哈希清单：`.aware-v12.sha256`（54 个文件，含 16 帧核心、布局、资产、manifest）
- 完整命令与输出：`verification-v12.log`

## 2. 布局实现（212×520）

| 区域 | 实现 |
|---|---|
| 顶部 | 电量图标 + 百分比（y≈36–62）；大号时间 `hour:minute`（y=74–132）；日期 + 星期（y=138–166） |
| 中央 | 放大的生命核心：192×192 帧置于 (10,174)，16 帧循环、间隔 200 ms，成为视觉主体；沿用已验收 Aware 身份的青蓝主光、半透明有机体、波纹与粒子配色 |
| 底部 | 分隔线 y=372；卡路里 / 步数 / 心率图标 + 数值（y=384–410），对应真实数据源 `calories(0823)` / `steps(0821)` / `heartRate(0822)` |
| AOD | 纯黑静态；顶部电量；两行大号小时 / 分钟（y=150 / 214，28 px 七段字形）；下方日期 + 星期（y≈298–326）；无动画、无健康数据 |

数据绑定全部使用工具链已逆向确认的 source：`battery(0841)`、`hour(0811)`、`minute(1011)`、`day(1812)`、`weekday(2012)`、`calories(0823)`、`steps(0821)`、`heartRate(0822)`。`inspect` 输出逐项显示了这些绑定（亮屏 15 elements / AOD 6 elements）。**这不是真机实时联动证明**；真实设备显示、刷新与准确性仍待用户批准后实测。

安全边距：亮屏与 AOD 均生成叠加参考线 `x=12..200 / y=48..472` 的检查图（`aware-v12-safe-margin*.png`）。`validate` 无 `WIDGET_CLIPPED` / `WIDGET_OVERLAP` 警告，所有控件在 212×520 内无重叠、无裁切。顶部电量图标位于 y=40，略高于参考线上边界 y=48，但仍在 pill 安全区内，且工具链未报裁切。

## 3. 验证结果

| 命令 | 结果 |
|---|---|
| `npx tsx scripts/generate-life-core-v12.ts` | PASS，仅写入新目录 `aware-v12` |
| `npx tsx scripts/render-life-core-v12.ts` | PASS，输出亮屏 / AOD / 并排 / 安全边距预览 |
| `npx tsx cli/index.ts validate ../repo/examples/life-core/states/aware-v12` | PASS：`✓ No validation issues`，21 widgets / 51 assets / 716 KiB raw estimate |
| `npx tsx cli/index.ts build ../repo/examples/life-core/states/aware-v12` | PASS：preview / FPRJ / GMF 均生成 |
| `npx tsx cli/index.ts package ../repo/examples/life-core/states/aware-v12` | PASS：native 打包，451,875 B |
| `npx tsx cli/index.ts inspect .../dist/life-core-aware-v12.face` | PASS：Magic `5aa53412`，2 face records，亮屏 15 / AOD 6 elements |
| `shasum -a 256 -c .aware-calm-baseline.sha256` | PASS：92/92 OK，0 FAILED |

工具链版本：Node v22.23.4、sharp 0.34.5、Band 10 Toolkit `015545f`（`faces-2026-12` tag）。

预览文件：
- `previews/aware-v12-active.png`（亮屏，212×520）
- `previews/aware-v12-aod.png`（息屏，212×520）
- `previews/aware-v12-side-by-side.png`（亮屏 | AOD 并排）
- `previews/aware-v12-safe-margin*.png`（亮屏 / AOD 叠加安全边距参考线）

## 4. 原版锁定与回退

- Aware V1.0 与 Calm 的源文件未改动：`.aware-calm-baseline.sha256` 全部 92 项校验通过。
- V1.0 已安装/已验收的回退包仍为 GitHub Release：`life-core-aware-v1.0.0-test`（产物 `life-core-aware-v1.0.0.face`）。
- 回退步骤：停止使用 V1.2 新包 → 从上述 Release 下载原 `life-core-aware-v1.0.0.face` → 按 `aware-install-prep.md` 中用户已批准的流程由用户自行安装；仓库侧仅需忽略或移除 `states/aware-v12/` 与 `previews/aware-v12-*.png`，原 `states/aware/` 保持原样。
- 本轮没有覆盖任何 V1.0 文件，也没有删除 `_archive_v1/` 中的历史备份。

## 5. 未验证 / 待用户确认

- AOD 两行大号时间、低亮度与真实息屏触发行为仅在工具链渲染层验证，真实手环表现待实测。
- 卡路里/步数/心率等数据源绑定来自工具链逆向资料，未在真实设备上确认刷新与准确性。
- `native` 打包为结构正确且可 round-trip inspect，仍需真机安装验证。
- 本轮仅完成 Aware 新布局（第一阶段）；Dormant / Active / Calm 未推广同一布局系统。
- 按 Issue #7 要求，完成后暂停，等待用户视觉验收；未进行任何设备侧操作。
