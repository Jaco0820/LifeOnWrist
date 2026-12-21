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

## 3. Notify for Xiaomi 安装路径复核（未执行）

依据 Band 10 Toolkit `docs/installation.md` 的 Notify for Xiaomi 章节及社区资料：

1. Notify for Xiaomi（Android，`com.mc.xiaomi1`）支持安装本地 `.face`，可复用已有的 Mi Fitness 配对，**不需要重新配对**；同一时间只能有一个 App 持有手环蓝牙连接。
2. 保留 Mi Fitness 配对的前提：先用 Mi Fitness 配对并同步手环；Notify 初始化向导中选择 Xiaomi Smart Band 10，并选择“官方 App 已安装 / 保留 Mi Fitness 为主 App”的路线；用**同一个小米账号**自动获取 AuthKey。若选择“不通过 Mi Fitness 配对”，向导会重置手环并从小米账号解绑。
3. 每次安装时：先在 Mi Fitness 同步一次；临时撤销 Mi Fitness 的“附近设备”权限，给 Notify 授予“附近设备”权限并设为不受限制；在 Notify 内进入 Watchface → 自定义/本地文件选择 `.face`（从 App 内发起，不要依赖文件管理器关联），保持手机靠近手环直到 100%；完成后把权限恢复给 Mi Fitness。
4. **必须停止并报告的提示**：reset、pair as new、unbind、factory reset、连接新设备/重新配对等。出现任一提示即停止，不要确认。
5. 若手环当前与 iPhone 配对：Notify 仅支持 Android；社区做法是在 iPhone 上同步后彻底关闭 iPhone（仅关蓝牙开关不够），在 Android 上按上述方式用同一账号设置 Notify，装完关闭 Notify 再开启 iPhone 让手环回到 Mi Fitness。若 Notify 只提供重置/重新配对，停止。
6. 固件 3.1.33 与 Notify 当前版本的实际行为**未在本机核验**；Notify 为闭源广告应用，行为可能变化。工具链无法审计该 App，因此以上为“可尝试的路径”，不是成功保证。

参考来源：Band 10 Toolkit `docs/installation.md`（含 Xiaomi FAQ 与社区安装文章链接）、Notify 官方帮助页、AmazfitWatchFaces 上 Band 10 用户实测讨论。

## 4. 回退方式

- 在手环上长按主屏或进入 更多 → 表盘显示，切换回任意内置表盘。
- 若安装失败或表盘异常：先在 Notify 中删除同 ID 的旧版本表盘，再重试；最多保留 10 个自定义表盘。
- 恢复 Mi Fitness 接管：把“附近设备”权限从 Notify 撤回并恢复给 Mi Fitness，重新打开 Mi Fitness 同步。
- 恢复出厂设置会清除未同步的健康数据和所有非预装表盘；**不要**把恢复出厂设置当作常规回退手段。
- 没有找到可信的官方“救砖/刷机”方案，因此不声称存在；遇到问题优先切换内置表盘、删除自定义表盘并联系官方渠道。

## 5. 明确未完成 / 剩余风险

- 未在真实 M2456B1 / 固件 3.1.33 上安装或显示；未验证 AOD 息屏亮度、动画流畅度与耗电。
- 未验证蓝牙传输、AuthKey 获取、Notify 与 Mi Fitness 的实际权限切换是否成功。
- 未验证 `.face` 与当前设备固件/地区的兼容性；native 打包通过只代表结构正确。
- 未安装 Dormant / Active / Calm；本次只准备 Aware 单态。
- 未执行 sudo、系统升级、刷机、解绑、重置或任何设备端操作。

**等待用户在手机端确认后再进行任何真机安装。**
