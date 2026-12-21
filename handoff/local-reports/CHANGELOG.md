# 变更日志｜Life on Wrist

## 2026-12-21
### P1 — 建立工作区与工具链（完成）
- 建立本地工作区 `~/LifeOnWrist`。
- clone Band 10 Toolkit（commit `015545f`）到 `~/LifeOnWrist/band10-toolkit/`。
- 执行 `npm install`：193 包安装成功。
- 本地全链路实测通过：`generate:assets` / `validate` / `build:example` / `package` / `inspect` / `preview`。
- 产物：`carbon-signal.face` / `.bin`（各 53056 字节，SHA-256 一致）；预览 212×520，HTTP 200。
- 处理 safe-delete 批量删除保护：清理可重建中间产物后重试成功。
- 新增：PROJECT_STATUS.md、CHANGELOG.md、logs/2026-12-21_P1_workspace_toolchain.md。
- 未推送 GitHub；未安装系统软件；未改系统设置；未操作手环/蓝牙。

### P0 — Mac 环境只读审计（完成）
- 只读检查设备、系统、工具版本、磁盘、浏览器、目录、网络。
- 报告：`logs/ENV_AUDIT.md`（当前 WorkBuddy 工作区）。
