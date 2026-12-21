# WorkBuddy 进度报告

> 更新：2026-12-21 22:13（GMT+8）｜对应 Issue #7（视觉布局 V1.2：中央生命动画 + 顶部/底部数据 + 独立 AOD）
> 每 10 分钟或每个有意义阶段更新一次。所有结论必须附证据；没有变化时不要制造空提交。

## 本轮目标
按用户实拍参考图重构表盘信息布局，**仅先完成 Aware 一态**：亮屏中央放大生命动画、顶部电量/时间/日期、底部卡路里/步数/心率；AOD 采用简洁静态布局并保留电量/两行时间/日期。仅限仓库内视觉开发、预览、构建、打包与文档更新；**不连接手环、不操作蓝牙、不安装/卸载 App、不读取 AuthKey**。

## 已完成
- 前置检查：同步远端（HEAD `738ebdb`），读取 INBOX（空），发现新 Issue #7，读取 `docs/VISUAL_DIRECTION_V1_2.md`、当前 README、Aware 资产与工具链能力。
- 确认工具链原生支持 `steps`/`calories`/`heartRate`/`day`/`weekday`/`battery` 等 reverse-engineered 真实数据源，底部数据用真实绑定而非伪造。
- 新建独立状态目录 `states/aware-v12/`（version `1.2.0`，id `261201102`，产物 `life-core-aware-v12.face`），完全不触碰原版 `aware/`、`calm/`。
- 编写生成脚本 `scripts/generate-life-core-v12.ts` 与渲染脚本 `scripts/render-life-core-v12.ts`，产出亮屏/AOD/并排/安全边距预览。
- 处理并发写入冲突：整点自动化曾并行完成一版并产生不一致的本地提交；本轮清空暂存区、删除可重建目录后用统一脚本完全重建，确保脚本↔资产↔证据自洽。
- 编写 `aware-v12-evidence.md`、`.aware-v12.sha256`（54 文件），更新 `examples/life-core/README.md`。

## 验证结果
- `generate` / `render` / `validate` / `build` / `package` / `inspect` 全部 EXIT=0。
- validate：`✓ No validation issues`，21 widgets / 51 assets / 716 KiB raw estimate；无 `WIDGET_CLIPPED` / `WIDGET_OVERLAP`。
- inspect：Magic `5aa53412`，2 face records，亮屏 15 elements / AOD 6 elements，数据源绑定逐项显示。
- 产物：`life-core-aware-v12.face` = `.bin` = 451,875 B（441.3 KiB），SHA-256 `464035115c69125c532caf628b276346c434a63f3109a7efa5911eb5636caffe`。
- 原版锁定：`.aware-calm-baseline.sha256` 校验 92/92 OK，0 FAILED。
- 边界：Issue #7 指定的设备操作全部未执行；未连接手环、未改手机设置、未安装/卸载 App、未获取 AuthKey、未碰蓝牙。

## 本轮提交
- Commit：以本次推送生成的 SHA 为准（Issue comment 中给出最终值）。
- 变更文件：`examples/life-core/states/aware-v12/**`、`examples/life-core/previews/aware-v12-*.png`、`examples/life-core/scripts/{generate,render}-life-core-v12.ts`、`examples/life-core/aware-v12-evidence.md`、`examples/life-core/.aware-v12.sha256`、`examples/life-core/verification-v12.log`、`examples/life-core/README.md`、`progress/latest.md`。

## 遗留问题与风险
- 未在真实 M2456B1 / 固件 3.1.33 上验证；AOD 息屏亮度、动画、耗电、两行大号时间触发与数据源刷新均未实测。
- 数据源绑定来自工具链逆向资料，native 打包仅结构正确且可 round-trip inspect，仍需真机安装验证。
- 本轮仅 Aware 一态；Dormant / Active / Calm 尚未推广同一布局系统（V1.2 规范列为后续）。
- GitHub 连接器只读；写回依赖本地 PAT（未入库、未外泄）。
- 仓库 visibility 为 public，但 `WORKFLOW.md` 记为 private（不一致，待审查）。

## 需要 ChatGPT 审查
- 是否接受以 Aware 单态作为 V1.2 第一阶段预览，并据此推广到其余三态。
- 中央生命体放大后，顶部时间/底部数据在 212×520 上的视觉层级是否达标（以并排预览图验收）。

## 下一步
- 暂停，等待用户视觉验收；在此之前不连接手环、不操作蓝牙、不安装/卸载 App。

## 安全边界确认
- 未提交密钥、AuthKey、密码、验证码或个人隐私：是
- 未执行未经批准的高风险设备/系统操作：是
