# WorkBuddy 进度报告

> 更新：2026-12-21 18:05（GMT+8）｜对应 Issue #5（Aware 真机安装准备）
> 每 10 分钟或每个有意义阶段更新一次。所有结论必须附证据；没有变化时不要制造空提交。

## 本轮目标
只做安装准备：在 main 源码与 Band 10 Toolkit 现状下，仅对 `examples/life-core/states/aware` 执行 validate/build/package/inspect，提供安全交付路径，复核 Notify for Xiaomi 是否可在保留 Mi Fitness 配对的前提下安装本地表盘，并给出回退方式。**不连接、不安装、不操作真实手环。**

## 已完成
- 同步远端 main（HEAD `c1b3c4f1acca91dc72270bcbee5acd91b27953b9`），读取 INBOX（空）与 GitHub 未关闭 Issues，发现新任务 Issue #5，无冲突。
- 核对工具链：Band 10 Toolkit v0.1.0 @ `015545f7cacfe8904812da438b950933e3937b9a`，Node v22.23.4 / npm 10.9.9。
- Aware 源文件基线校验 92/92 OK、0 FAILED（`.aware-calm-baseline.sha256`），未修改 Aware 源。
- 完整执行 Aware 的 validate / build / package / inspect，全部 PASS；日志 `examples/life-core/verification-aware-install-prep.log`。
- 产物：`life-core-aware.face` 与 `.bin` 各 319874 bytes，SHA-256 均为 `57c174b8c5cc732edd12d967e6b56ecf1561c39eb33bc02184972921ef0c761e`；Magic `5aa53412`，2 个 face record。
- 创建公开预发布 Release asset：`life-core-aware-v1.0.0-test`，上传 `.face` + active/AOD 预览；从 Release 下载 `.face` 后大小与 SHA-256 与本地一致。
- 新增 `examples/life-core/aware-install-prep.md`，记录交付路径、Notify 安装路径复核、停止条件、回退方式与剩余风险；README 增加入口。
- 按工具链 `docs/installation.md` 与外部资料复核：Notify 可复用 Mi Fitness 配对，但同一时间只能有一个 App 持有蓝牙；初始化必须选“保留 Mi Fitness / 官方 App 已安装”路线，同一小米账号取 AuthKey；出现 reset / pair as new / unbind / factory reset 提示必须停止。

## 验证结果
- 状态：通过（本地构建与交付链路）；真机兼容性未验证。
- 命令：`npx tsx cli/index.ts validate|build|package|inspect <aware project>`；`shasum -a 256`；Release 下载回读校验。
- 证据：validate 无问题（12 widgets / 43 assets）；build 无问题；package native 312.4 KiB；inspect 退出码 0；下载回读 `319874 bytes` 且 SHA-256 一致。
- 边界：native 打包结构正确但工具链明确要求真机验证；未做真机安装、蓝牙、AuthKey、sudo、刷机、解绑或重置。

## 本轮提交
- Commit：以本次 `progress/latest.md` 推送生成的 SHA 为准（Issue comment 中给出最终值）。
- 变更文件：`examples/life-core/verification-aware-install-prep.log`、`examples/life-core/aware-install-prep.md`、`examples/life-core/README.md`、`progress/latest.md`。

## 遗留问题与风险
- 未在真实 Xiaomi Smart Band 10 NFC（M2456B1，固件 3.1.33）上安装或显示；AOD 息屏亮度、动画、耗电未实测。
- 未验证 Notify 当前版本在本机固件 3.1.33 上的实际行为；Notify 为闭源应用，行为可能变化。
- 仅准备 Aware，未安装 Dormant / Active / Calm。
- 仓库 visibility 为 public，但 `WORKFLOW.md` 记为 private（不一致，待审查）。
- GitHub 连接器只读；写回依赖本地 PAT（`/Users/leibao/github_pat.txt`，权限 600，未入库、未外泄）。

## 需要 ChatGPT 审查
- 是否接受 Release asset 作为用户获取 `.face` 的方式，并确认交付说明中的停止条件。
- 是否维持“暂停等待用户在手机端确认后才进行真机安装”的边界。

## 下一步
- 暂停，等待用户确认是否进入真机安装；在此之前不连接手环、不操作蓝牙。

## 安全边界确认
- 未提交密钥、AuthKey、密码、验证码或个人隐私：是
- 未执行未经批准的高风险设备/系统操作：是
