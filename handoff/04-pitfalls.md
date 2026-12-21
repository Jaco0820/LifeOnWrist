# 04 · 已知坑、解法与红线（动手前必读）

## 1. 环境与网络

| 现象 | 原因 | 解法 |
|---|---|---|
| `package`/`preview` 报 `SAFE_DELETE_BULK_CONFIRM_REQUIRED`（count 214 > threshold 50） | toolkit `builder/build.ts` 构建前 `rm(buildDirectory,{recursive:true})`，触发本机 safe-delete 批量删除保护 | 确认目录仅含可重建、已 gitignore 的 `build/` 后精确 `/bin/rm -rf "$P/build"` 再重试。**不要**对 `~/LifeOnWrist` 或仓库做递归删除 |
| GitHub API 走代理失败 | 本机代理配置 | 所有 API 调用加 `curl --noproxy '*'` |
| `git push` 代理 502 / 直连超时 | 网络链路 | 用 REST git-data API 建 blob→tree→commit→`PATCH /git/refs/heads/main`（见 `02-commands.md` §7），Issue #4 曾成功 |
| `git push` non-fast-forward | rebase 失败后 commit 基于旧父节点 | 软重置到共同祖先（当时 `becf35a`）后重提 |
| 首个 PAT 写操作 403 `Resource not accessible by personal access token` | 细粒度 PAT 权限误配 | 在本仓库上勾选 **Contents: 读写**、**Issues: 读写** 后重新生成 |
| 写操作 403 `Resource not accessible by integration` | WorkBuddy 的 GitHub 连接器只读 | 用 PAT 走 REST API，别用连接器写 |
| push denied（旧账号） | keychain 里残留 `leobao0820` 凭据 | 已备份后删除，统一用 `Jaco0820` |

## 2. 文件与构建

- **大小写**：macOS 文件系统大小写不敏感，Linux CI 敏感。曾出现 `cORE` 目录，已改成 `core`。新增目录一律小写。
- **大数字越界/重叠**：45×88 数字触发 `WIDGET_OVERLAP`/`WIDGET_CLIPPED` 警告；改成 28×58 七段数字后零警告。校验器会检查越界、重叠与 pill 圆角两侧边距，改动布局后必须重跑 `validate`。
- **中间产物不入库**：`states/*/build|dist/`、`_archive_v1/*/build|dist/`、`*.miora`（WorkBuddy 本地媒体预览元数据）已加入 `examples/life-core/.gitignore`。提交前用 `02-commands.md` §8 自检。
- **npm audit**：安装时有 22 项漏洞（14 moderate / 6 high / 2 critical），**未执行 `npm audit fix`**（会改依赖，需单独评估）。
- **P1 validate 警告**：3 条非阻断（1 条 PROGRESS_EXPERIMENTAL，2 条 AOD 对比度 2.9:1 < 3:1），属视觉改进项。
- **数据源是逆向工程**：`core/dataSources.ts` 的 `steps`/`calories`/`heartRate` 等绑定来自社区逆向，native 打包只证明结构正确，不保证真机取数正确；固件升级可能失效。
- **Notify for Xiaomi 是闭源广告应用**：行为可能随版本变化，官方兼容性矩阵对 Mi Band 10 标注 `Official app: Must Uninstall`（见 `examples/life-core/aware-install-prep.md`）。

## 3. 并发写入冲突（最需要警惕）

**已发生**：整点触发的每小时自动化曾与当前会话**并行处理同一 Issue #7**，双方都写 `examples/life-core/`，导致：
- 一版脚本（180×174 帧 / id `261201012`）的证据与另一版资产（192×192 / id `261201102`）互相矛盾；
- 产生不自洽的本地提交 `4d05d4c`（后被重置掉，未在远端 main）。

**本轮解法（可复用的协调流程）**：`git reset -q HEAD` 清空暂存区 → 删除可重建目录/预览/日志/证据 → 以**唯一权威脚本**为准完整重建（generate→render→validate→build→package→inspect）→ 重新生成哈希清单与证据 → 一次性提交并核验 `git rev-list --left-right --count HEAD...origin/main` 为 `0 0`。

**预防**：恢复开发前先把每小时自动化设为 PAUSED（封存时已暂停）；开工前 `git fetch origin`；发现非本会话写入的新文件时先读它的 evidence/README 判断意图，不要直接覆盖；提交前对比脚本与资产参数是否一致。

## 4. 文档/流程不一致（待审查）

- `collaboration/WORKFLOW.md` 记仓库为 private，实际仓库为 **public**。
- 根 `README.md` 在封存前仍写"P0 环境审计待执行"，封存时已同步为真实进度。
- `progress/latest.md` 里"每 10 分钟更新"是协议目标，实际按有意义阶段更新；自动化最小粒度只有 HOURLY。
- 没有 1–2 分钟轮询、没有常驻 webhook 接收端；不要假设 ChatGPT 能远程唤醒本地 WorkBuddy。

## 5. 真机阶段的停止条件（P4 授权后仍适用）

按 `examples/life-core/aware-install-prep.md`：Mi Fitness 先同步确认云端 → **只卸载手机上的 Mi Fitness 应用本体，绝不在 App 内解绑/移除设备** → Notify 选 "Without official app" → App 内安装 `.face` → 停止 Notify → 重装 Mi Fitness 同账号 → 验证原绑定与同步。

出现以下任一提示**立即停止并报告**：`reset`、`pair as new`、`unbind`、`remove device`、`factory reset`、要求重新配对；或重装 Mi Fitness 后不显示原设备。数据风险：卸载会删本地 App 数据；手环同步后清空已同步历史，第二个 App 无法再下载（官方云历史保留）。

## 6. 通用红线汇总

1. 不打印、不入库 PAT/AuthKey/密码/验证码；PAT 只在 `/Users/leibao/github_pat.txt`。
2. 不覆盖锁定资产与 V1.0 回退 Release；新版本用新目录/文件名/版本号。
3. 未经用户逐项明确批准：不接触手环/蓝牙、不 sudo、不刷机/降级/解绑/重置、不升级系统、不安装/卸载手机 App。
4. 未实测一律标"未验证"；结论必须附文件路径、哈希、日志或 commit。
5. 每次提交前同步远端；处理 Issue 后在 Issue 留言回报 commit/文件/命令/结果。
