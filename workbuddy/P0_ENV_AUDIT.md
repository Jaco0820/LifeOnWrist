# WorkBuddy 任务 P0｜Mac 环境只读审计

你是《腕上生命 Life on Wrist V1.0》的 Mac 本地执行工程师。当前只授权执行环境审计，不授权安装或更改系统。

## 严格限制
- 不安装、升级、删除、覆盖软件或文件。
- 不修改系统设置。
- 不操作小米手环或手机蓝牙。
- 不读取、打印、保存或上传密码、AuthKey、API Key、验证码。
- 不执行 sudo，不执行清理或重置命令。
- 不登录或修改 GitHub 账户。

## 检查项目
1. Mac 型号、处理器架构、macOS 版本。
2. 可用磁盘空间。
3. node -v、npm -v、git --version、python3 --version。
4. 浏览器名称与版本（可读取时）。
5. ~/LifeOnWrist 是否存在；若存在，仅列目录结构和普通文件名，不打开疑似密钥文件。
6. GitHub 连通性（只做网络连通检查，不认证、不修改）。

## 建议只读命令
    sw_vers
    system_profiler SPHardwareDataType
    df -h /
    node -v
    npm -v
    git --version
    python3 --version
    ls -la "$HOME"
    test -d "$HOME/LifeOnWrist" && find "$HOME/LifeOnWrist" -maxdepth 2 -type d -print || echo "LifeOnWrist directory not found"

若某命令不存在，记录“未安装/不可用”，不要安装替代品。浏览器版本可通过浏览器“关于”页面人工确认。

## 兼容性核验
对照 Band 10 Toolkit 当前 README、installation 文档和 package.json，核对 Node.js 22+、macOS 12.7 与 Intel Mac 的兼容性。VS Code 仅为可选项，不要为了安装它升级系统。

## 交付报告
在本地项目中创建 logs/ENV_AUDIT.md，写明检查日期、设备与系统、工具版本、磁盘空间、项目目录状态、网络检查结果、兼容性判断与证据链接、风险和建议，并明确声明本次未安装软件、未改系统、未操作手环。

完成后停止，不要自动进入 P1。向用户汇报关键结果、报告路径、需要用户确认的下一步。
