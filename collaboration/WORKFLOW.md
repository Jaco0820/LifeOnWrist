# ChatGPT × WorkBuddy 协作流程

## 角色分工
- ChatGPT：产品规划、技术拆解、代码/方案审查、错误分析、验收标准和下一任务。
- WorkBuddy：Mac 本地文件操作、环境检查、编码、运行、测试、截图和日志。
- 用户：批准高风险操作、提供设备实测结果、决定产品方向。

## 每轮闭环
1. ChatGPT 提供一个边界清晰的任务。
2. 用户把任务交给 WorkBuddy。
3. WorkBuddy 执行并更新本地项目状态、日志和测试结果。
4. WorkBuddy 汇报修改文件、命令、输出、错误和 Git 状态。
5. 用户把报告/日志/截图交给 ChatGPT，或同步到本仓库。
6. ChatGPT 审查并生成下一条任务。

## GitHub 同步规则
- 仓库：Jaco0820/LifeOnWrist（private）。
- 不修改仓库根目录 README，除非用户另行要求。
- 不上传健康数据、通知内容、AuthKey、API Key、密码或验证码。
- 每次提交前检查 diff、密钥和个人数据。
- 不直接覆盖现有文件；先检查路径是否存在。
- 推送前向用户说明本次将同步哪些文件。

## 每次任务建议更新
- PROJECT_STATUS.md（项目状态）
- CHANGELOG.md
- logs/YYYY-MM-DD_task-name.md

报告包括目标、操作步骤、变更文件、运行命令、测试结果、错误、风险、Git 分支/提交 SHA 和下一步。

## 自动化联动的边界
当前先使用 GitHub 作为共享工作台，不假设 ChatGPT 可以直接访问 Mac 本地文件或 WorkBuddy 桌面。未来可研究 WorkBuddy Connector/MCP，但只开放最小权限；禁止把任意 shell、密钥读取或无确认删除权限暴露给外部服务。
