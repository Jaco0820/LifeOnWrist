# P0 环境审计报告｜Mac 只读审计

> 任务来源：`LifeOnWrist/workbuddy/P0_ENV_AUDIT.md`
> 检查日期：2026-12-21（GMT+8）
> 审计性质：**只读审计**。本次未安装任何软件、未修改系统设置、未操作小米手环或手机蓝牙、未读取或上传任何密钥/凭证、未执行 sudo、未登录或修改 GitHub 账户。

## 1. 设备与系统
| 项目 | 结果 |
|---|---|
| 机型 | MacBook Air（MacBookAir7,2，2017 年初款） |
| 处理器架构 | Intel x86_64（Dual-Core Intel Core i5 @ 1.8 GHz，2 核） |
| 内存 | 8 GB |
| macOS 版本 | 12.7.6（Build 21H1320） |
| 采集命令 | `sw_vers`、`uname -m`、`system_profiler SPHardwareDataType` |

结论：与 `docs/PRODUCT_SPEC.md` 记录的「MacBook Air 2017 Intel，macOS 12.7」相符，架构为 Intel，非 Apple Silicon。

## 2. 工具版本
| 工具 | 版本 | 是否满足上游要求 |
|---|---|---|
| node | v22.23.4 | ✅ 满足 Node.js 22+ |
| npm | 10.9.9 | ✅ |
| git | 2.37.1 (Apple Git-137.1) | ✅ |
| python3 | 3.13.12 | ✅（上游未强制要求） |

采集命令：`node -v`、`npm -v`、`git --version`、`python3 --version`。

## 3. 磁盘空间（`df -h /`）
- 总量 113 Gi，已用 14 Gi，**可用 30 Gi**，占用率 33%。
- 空间充足，足以支撑后续 clone 仓库与 `npm install`（Band 10 Toolkit 含 sharp 等依赖）。

## 4. 浏览器（只读读取 Info.plist）
| 浏览器 | 版本 |
|---|---|
| Google Chrome | 150.0.7871.125 |
| Safari | 17.6 |

均为现代浏览器，可满足 Toolkit 预览工作室（默认 `http://localhost:5173`）的需求。注：其他浏览器（Edge/Firefox）未安装或不在标准路径，记为「未安装/不可用」；如需精确核对可用浏览器「关于」页面人工确认。

## 5. 项目目录状态
- `$HOME/LifeOnWrist`：**不存在**（命令返回 `LifeOnWrist directory not found at $HOME`）。P1 建立工作区时再创建。
- 当前工作区：`/Users/leibao/WorkBuddy/spaces/2026_12_21_15-27-49`，初始为空。
- 审计报告目录：`logs/`（本报告所在）。
- 严格遵循限制：未打开、未读取任何疑似密钥文件。

## 6. GitHub 连通性（仅网络检查，未认证、未修改）
| 端点 | 结果 |
|---|---|
| https://github.com | HTTP 200（连接 0.0005s，总耗时 2.34s） |
| https://api.github.com | HTTP 200（总耗时 0.51s） |

网络连通正常。本次未进行任何登录、认证或账户修改；仓库文件的读取通过已授权的 GitHub 连接器完成，属于只读操作。

## 7. 兼容性核验（对照 Band 10 Toolkit 上游当前文档）
上游来源：`utsabfdahal/band10-toolkit`
- README：https://github.com/utsabfdahal/band10-toolkit/blob/main/README.md
- installation：https://github.com/utsabfdahal/band10-toolkit/blob/main/docs/installation.md
- package.json：https://github.com/utsabfdahal/band10-toolkit/blob/main/package.json

| 核验项 | 上游要求 | 本机实际 | 判定 |
|---|---|---|---|
| Node.js | README/Quick start 明确 Node.js 22+；package.json `engines.node >= 22` | v22.23.4 | ✅ 满足 |
| npm | 需要 npm | 10.9.9 | ✅ 满足 |
| 操作系统 | installation：macOS / Linux / Windows 均可 | macOS 12.7.6 | ✅ 满足（上游未设 macOS 最低版本门槛） |
| CPU 架构 | 文档未限定架构；描述渲染「identical on macOS, Linux, and Windows」；上游自测在 macOS 完成 | Intel x86_64 | ✅ 一般兼容；依赖多为跨平台 JS/wasm，sharp 有 x64 预编译包。但上游未在文档中单独声明已在 Intel Mac 实测，标记为「高度可能兼容，待 P1 实测」 |
| VS Code | 可选项 | 记：可选 | ⚠️ 不为安装 VS Code 升级系统 |

说明：
- `package.json` 的 `engines` 仅要求 `node >= 22`，无 `os` / `cpu` 字段限制；核心依赖为 TypeScript + tsx + sharp + harfbuzzjs + zod + commander，跨平台。
- macOS 12.7 的兼容性关键约束来自 Node.js 22 本身（本机已成功运行 `node -v`，说明 Node 22 在该系统可正常启动）。
- 真机安装（P4）涉及固件/地区差异与 Notify/Gadgetbridge 硬件风险边界，与本机环境无关，需在用户明确授权后单独验证。
- 本次未执行 `npm install` / `npm run build` 等，因此「安装后能否全部通过编译/测试」属于 P1 待实测项，此处仅做文档层面的兼容核对。

证据链接：
- https://github.com/utsabfdahal/band10-toolkit
- https://github.com/utsabfdahal/band10-toolkit/blob/main/docs/installation.md
- https://github.com/utsabfdahal/band10-toolkit/blob/main/package.json

## 8. 风险与建议
1. **Node 版本临界**：本机 Node v22.23.4 刚好满足 `>=22` 下限，后续 `npm install` 若个别依赖要求更高小版本，以实测为准；如出现 engines 警告，优先报告而非强行升级。
2. **Intel Mac 未在文档单独实测**：上游虽跨平台，但未声明已在 Intel Mac 完整跑通 build/preview；P1 应重点验证 `npm install`、示例生成、预览与打包全流程。
3. **磁盘空间**：可用 30 Gi 足够，但如果未来做视频背景表盘（ffmpeg → 逐帧 PNG）会占用更多空间，届时再评估。
4. **真机风险边界**：Notify/Gadgetbridge 安装、AuthKey、解绑/重置、刷机均属高风险动作，必须在用户逐项明确授权后执行；本次完全未触碰。
5. **VS Code**：仅为可选编辑器，不建议为它升级 macOS。

## 9. 声明
本次审计**未安装软件、未修改系统、未操作手环或蓝牙、未读取/上传密钥凭证、未执行 sudo、未登录或修改 GitHub 账户**。所有操作均为只读检查与只读网络获取。

**状态：P0 完成。已停止，未自动进入 P1。**

## 10. 待用户确认的下一步（P1，需授权后才执行）
- 是否授权在 `~/LifeOnWrist` 建立工作区并 clone Band 10 Toolkit？
- 是否授权执行 `npm install` 及示例的 generate/validate/build/preview/package/inspect 全流程实测（验证 Intel Mac + macOS 12.7 兼容性）？
