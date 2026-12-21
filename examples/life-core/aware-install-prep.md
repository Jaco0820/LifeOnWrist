# Aware 真机安装准备（Issue #5）

> 本文件只记录**安装准备**。没有连接、操作或安装到任何真实手环，也没有触碰蓝牙配对、AuthKey 或设备凭据。

## 1. 交付物

| 项目 | 值 |
|---|---|
| 表盘 | Life Core · Aware（原版锁定，未修改源文件） |
| 目标设备 | 小米手环 10 NFC（M2456B1，固件 3.1.33，212×520） |
| 文件 | `life-core-aware-v1.0.0.face` |
| 大小 | 319874 bytes |
| SHA-256 | `57c174b8c5cc732edd12d967e6b56ecf1561c39eb33bc02184972921ef0c761e` |
| `.bin` 别名 | `states/aware/dist/life-core-aware.bin`，与 `.face` 字节完全相同（同一 SHA-256） |
| 来源 commit | `c1b3c4f1acca91dc72270bcbee5acd91b27953b9` |
| 工具链 | Band 10 Toolkit v0.1.0 @ `015545f7cacfe8904812da438b950933e3937b9a`；Node v22.23.4 / npm 10.9.9 |
| 完整日志 | `verification-aware-install-prep.log` |

### 安全获取方式（GitHub Release asset）

- Release 页面：https://github.com/Jaco0820/LifeOnWrist/releases/tag/life-core-aware-v1.0.0-test
- 直接下载 `.face`：https://github.com/Jaco0820/LifeOnWrist/releases/download/life-core-aware-v1.0.0-test/life-core-aware-v1.0.0.face
- 预览图（active / AOD）：同 Release 下的 `aware-active-preview.png`、`aware-aod-preview.png`
- 下载后校验：`shasum -a 256 life-core-aware-v1.0.0.face`，应等于上表 SHA-256。已实测从 Release 下载后大小与哈希一致。
- Release 中**没有**任何 token、AuthKey、账号密码、验证码或设备凭据。

## 2. 验证结果

`validate` / `build` / `package` / `inspect` 全部退出码 0；`inspect` 显示 Magic `5aa53412`、2 个 face record（active 8 元素 / AOD 4 元素），ID `261201002`。打包后端为 native，工具链明确提示：native o66 打包只是结构正确，**仍需在真实 Band 10 上验证**。

构建命令（在 `band10-toolkit` 根目录执行）：

```bash
P=/Users/leibao/LifeOnWrist/repo/examples/life-core/states/aware
npx tsx cli/index.ts validate "$P"
npx tsx cli/index.ts build "$P"
npx tsx cli/index.ts package "$P"
npx tsx cli/index.ts inspect "$P/dist/life-core-aware.face"
```

`package` 前仅清理过可重建、已 gitignore 的 `states/aware/build/`；Aware 源文件基线校验 92/92 OK、0 FAILED。

## 3. Notify for Xiaomi 安装路径复核（Issue #6 修订，未执行）

> **重要更正**：Issue #5 版本建议“保留 Mi Fitness 安装、仅临时交接‘附近设备’权限”的共存路径。该建议来自 Band 10 Toolkit 引用的社区文章；Notify 官方兼容性矩阵对 **Mi Band 10** 的 Official app 列明确标注 **Must Uninstall**，官方新固件说明也指出官方 App 会后台自动重连、抢占唯一蓝牙连接。因此共存路径在本修订中降级为**未验证、不推荐**；主路径改为官方的“临时卸载官方 App、不解除绑定”方案。

### 3.1 可证实事实（官方来源，2026-12-21 查证）

| 事实 | 来源 |
|---|---|
| Mi Band 10 使用 Notify for Xiaomi；Official app 栏为 **Must Uninstall** | Notify 官方兼容性矩阵：https://mibandnotify.com/xiaomi-mi-band/ |
| 新设备同一时间只允许一个 App 持有蓝牙连接；官方 App 会后台自动重连；临时方案是强制停止或拒绝其“附近设备”权限 | Notify 官方《Why Notify Can’t Stay Connected When the Mi Fitness official App Is Running》：https://mibandnotify.com/help/help_xiaomi_fw_encrypt_limitation.php |
| 官方“干净断开”原文：**“Never un-pair your watch from the official app!”** → **“Uninstall the official app from your phone.”** → **“Reconnect your band in Notify.”** → **“You can reinstall later; you will not need to re-pair the watch.”** | 同上页面 |
| 官方 FAQ：移除官方 App 的正确步骤是 **DO NOT un-pair band from official app** → uninstall official app → 在 Notify 中选择 “Without official app”；较新设备需要 AuthKey | Notify 官方论坛 FAQ：https://forum.mibandnotify.com/discussion/20108/official-mi-fit-zepp-xiaomi-wearable-app-is-required |
| 官方安装指南：先确保官方 App 已配对且工作正常，然后 **uninstall official app without un-pairing your smartwatch** | Notify 支持中心：https://www.mibandnotify.com/support |
| 手环会在同步后被 App 清空本机历史数据，第二个 App 无法再下载同一批历史；官方云端历史会在同步后保留 | Notify 官方连接冲突页 FAQ 与论坛 FAQ（同上链接） |
| Band 10 Toolkit 的 Notify 章节可安装本地 `.face`，但明确声明 Notify 是闭源/广告应用、行为可能变化、工具链无法审计 | `docs/installation.md`（上游 https://github.com/utsabfdahal/band10-toolkit ） |
| Gadgetbridge 官方配对页建议在添加设备前把设备从手机蓝牙取消配对并卸载厂商 App；Huami/Xiaomi 服务端配对页列出 Mi Band 10，要求首次用官方 App 配对并取 AuthKey，且**不要在厂商 App 内解绑**（会使 AuthKey 失效），硬重置也会使密钥失效 | https://www.gadgetbridge.org/basics/pairing/ ；https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/ |

### 3.2 未验证 / 推断（不得当作事实）

- “重装 Mi Fitness 后无需重新配对”是 **Notify 官方声明**，但**未在 M2456B1 / 固件 3.1.33 / 当前 Notify 版本上实测**；本项目仅记录该声明，不保证成立。
- Issue #5 的“权限交接共存”做法对 Band 10 是否有效**未验证**，且与官方 Must Uninstall 指引冲突，故不作为推荐路径。
- 官方 App 后台重连、MIUI 权限自动恢复、地区/固件差异可能导致行为与文档不符。
- 项目不读取、不导出、不分享 AuthKey；任何密钥获取都由用户在 Notify 内按官方教程自行完成。

### 3.3 最小风险一次性流程（仅文档，未执行）

1. **前置确认**：使用 Android 手机；Mi Fitness 已配对手环且可同步；在手环电量 >30% 时操作（Notify 修复指南建议）。在 Mi Fitness 内主动同步一次，确认步数/睡眠等已上传到账号云端；如有导出功能先备份。卸载会删除手机本地 App 数据，未同步数据可能丢失。
2. **绝不做的动作**：不在 Mi Fitness 内点“解除绑定 / 移除设备 / 更换设备 / 恢复出厂”；不在手机系统蓝牙里“忽略此设备”；不重置手环。只卸载手机上的 Mi Fitness 应用本体（Android 设置 → 应用 → Mi Fitness → 卸载）。
3. **安装 Notify**：从 Google Play 安装 Notify for Xiaomi（`com.mc.xiaomi1`）。初始化时选择 Xiaomi Smart Band 10 / “Official app not installed / Without official app”路线。Mi Band 10 需要 AuthKey；按 Notify 官方自动方式用**同一个小米账号**在 App 内获取，本项目不接触该密钥。
4. **安装表盘**：在 Notify 内进入 Watchface → 自定义/本地文件，选择 `life-core-aware-v1.0.0.face`；从 App 内发起，不要依赖文件管理器关联；保持手机贴近手环直到 100%。
5. **交还连接**：在 Notify 中停止/退出或强制停止 Notify，使其释放蓝牙；不要在 Notify 内删除设备或取消配对。
6. **恢复官方 App**：重新安装 Mi Fitness，登录**同一个小米账号**。按 Notify 官方说法无需再次配对； verification 标准是 Mi Fitness 能显示原绑定设备并完成同步，且手环仍显示 Aware 表盘。若它要求重新配对/扫描新设备，停止并报告，不要确认。
7. **回退表盘**：在手环上长按主屏或进入 更多 → 表盘显示，切换回内置表盘；安装失败时在 Notify 中删除同 ID 旧表盘后重试，最多保留 10 个自定义表盘。恢复出厂设置会清除未同步健康数据和非预装表盘，不作为常规回退。

### 3.4 失败停止条件（出现任一即停止并报告）

- 任何提示：reset / factory reset / pair as new / unbind / remove device / replace device / 连接新手机 / 重新配对。
- Mi Fitness 重装后不显示原绑定设备，或要求重新绑定、扫码、确认配对码。
- Notify 要求硬重置手环、解绑官方 App，或无法在 App 内取得 AuthKey 而要求第三方密钥来源。
- 卸载 Mi Fitness 前未完成云端同步确认。
- 表盘传输中断、手环显示错误/更新图标，或 Notify 反复掉线。

### 3.5 Gadgetbridge 替代路线评估（仅评估，不执行）

- Gadgetbridge 官方配对页明确建议：添加设备前把设备从手机蓝牙取消配对，并卸载厂商 App；Huami/Xiaomi 服务端配对页将 **Mi Band 10** 列为需要服务端配对的设备，要求先用官方 App 完成首次配对并提取 AuthKey，并强调**不要在厂商 App 内解绑**（会使 AuthKey 失效）、硬重置也会使密钥失效、排障时确保设备未与手机蓝牙配对。
- 因此 Gadgetbridge 路线在本项目阶段**不可取**：它涉及切换配对、系统蓝牙取消配对、AuthKey 获取/迁移，均超出 Issue #5/#6 授权与安全边界。这里仅记录官方文档要求，不给出操作指引，不导出或分享任何 AuthKey。

## 4. 回退方式

- 表盘层面：手环上长按主屏或 更多 → 表盘显示，切换内置表盘；Notify 中删除同 ID 旧表盘后重试。
- App 层面：重装 Mi Fitness 并登录原账号；若出现重新配对提示，停止而不是确认。
- 恢复出厂设置会清除未同步的健康数据和所有非预装表盘；**不要**把恢复出厂设置当作常规回退手段。
- 没有找到可信的官方“救砖/刷机”方案，因此不声称存在；遇到问题优先切换内置表盘、删除自定义表盘并联系官方渠道。

## 5. 明确未完成 / 剩余风险

- 未在真实 M2456B1 / 固件 3.1.33 上安装或显示；未验证 AOD 息屏亮度、动画流畅度与耗电。
- 未验证 Notify 当前版本、Mi Fitness 重装恢复、AuthKey 自动获取、蓝牙传输的实际结果；官方“重装无需重新配对”的声明尚未在本项目设备上实测。
- 未验证 `.face` 与当前设备固件/地区的兼容性；native 打包通过只代表结构正确。
- 未安装 Dormant / Active / Calm；本次只准备 Aware 单态。
- 未执行 sudo、系统升级、刷机、解绑、重置、手机 App 安装/卸载、蓝牙操作或任何设备端操作。
- 数据风险：卸载 Mi Fitness 会移除本地 App 数据；同步后手环会清空已同步的历史数据， Notify 无法再下载同一批数据；官方云端历史在同步后保留。

**等待用户在手机端确认后再进行任何真机安装。**
