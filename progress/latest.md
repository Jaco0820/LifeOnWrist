# WorkBuddy 进度报告

> 更新：2026-12-21 18:25（GMT+8）｜对应 Issue #6（安装路径修正：Notify 临时卸载 Mi Fitness 与恢复官方管理）
> 每 10 分钟或每个有意义阶段更新一次。所有结论必须附证据；没有变化时不要制造空提交。

## 本轮目标
仅研究与文档修订：复核 Notify 官方 Mi Band 10 兼容性矩阵、官方卸载/重连说明与 Gadgetbridge 官方要求；把 Issue #5 的“共存/权限交接”路径修正为官方“临时卸载 App、绝不解绑手环”路径；给出最小风险流程、数据风险、恢复条件与失败停止条件。**不连接手环、不修改手机设置、不安装/卸载 App、不获取 AuthKey、不操作蓝牙或真实设备。**

## 已完成
- 前置检查同步远端（HEAD `c21f3e74bcd11b6247fa75ed9f69b52544919158`），读取 INBOX（空），发现新 Issue #6，无冲突。
- 查证官方来源：
  - Notify 兼容性矩阵：Mi Band 10 → Notify for Xiaomi，Official app = **Must Uninstall**（https://mibandnotify.com/xiaomi-mi-band/）。
  - Notify 连接冲突指南：一个 App 同时连接；官方 App 后台重连；**“Never un-pair your watch from the official app!”** → 卸载官方 App → 在 Notify 重连 → **“You can reinstall later; you will not need to re-pair the watch.”**（https://mibandnotify.com/help/help_xiaomi_fw_encrypt_limitation.php）。
  - Notify 官方 FAQ / 支持中心：DO NOT un-pair；uninstall official app；选择 “Without official app”；新设备需要 AuthKey；同步后手环会清空已同步历史，第二个 App 无法再下载（https://forum.mibandnotify.com/discussion/20108/official-mi-fit-zepp-xiaomi-wearable-app-is-required ；https://www.mibandnotify.com/support）。
  - Gadgetbridge 官方配对页与 Huami/Xiaomi 服务端配对页：建议从手机蓝牙取消配对并卸载厂商 App；Mi Band 10 需要首次官方配对与 AuthKey；厂商 App 内解绑会使 AuthKey 失效，硬重置也会失效（https://www.gadgetbridge.org/basics/pairing/ ；https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/）。
- 修订 `examples/life-core/aware-install-prep.md`：明确更正 Issue #5 的共存建议；区分“官方可证实事实”与“未验证推断”；新增最小风险一次性流程、卸载/数据风险、恢复条件、失败停止条件、Gadgetbridge 评估。
- 更新 `examples/life-core/README.md` 的 Issue #5 入口说明。

## 验证结果
- 状态：通过（研究/文档修订）；设备侧未执行。
- 证据：官方页面原文引用与链接已写入 `aware-install-prep.md`；关键词 “Must Uninstall”“Never un-pair”“You can reinstall later; you will not need to re-pair the watch” 均来自官方页面。
- 边界：Issue #6 指定的设备操作全部未执行；未连接手环、未改手机设置、未安装/卸载 App、未获取 AuthKey、未碰蓝牙。

## 本轮提交
- Commit：以本次 `progress/latest.md` 推送生成的 SHA 为准（Issue comment 中给出最终值）。
- 变更文件：`examples/life-core/aware-install-prep.md`、`examples/life-core/README.md`、`progress/latest.md`。

## 遗留问题与风险
- “重装 Mi Fitness 无需重新配对”是 Notify 官方声明，未在 M2456B1 / 固件 3.1.33 / 当前 Notify 版本实测；不能宣称无风险。
- 卸载 Mi Fitness 会移除本地 App 数据；同步后手环清空已同步历史， Notify 无法再下载同一批数据；官方云历史保留。
- Gadgetbridge 路线涉及厂商 App 卸载、系统蓝牙取消配对、AuthKey，超出授权，仅记录官方文档要求。
- 仓库 visibility 为 public，但 `WORKFLOW.md` 记为 private（不一致，待审查）。
- GitHub 连接器只读；写回依赖本地 PAT（未入库、未外泄）。

## 需要 ChatGPT 审查
- 是否接受以“官方临时卸载路径”取代 Issue #5 的“权限交接共存路径”。
- 是否确认在用户手机端执行前仍需单独授权（当前保持暂停，不执行设备操作）。

## 下一步
- 暂停，等待用户/ChatGPT 确认；在此之前不连接手环、不操作蓝牙、不安装/卸载 App。

## 安全边界确认
- 未提交密钥、AuthKey、密码、验证码或个人隐私：是
- 未执行未经批准的高风险设备/系统操作：是
