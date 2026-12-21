# WorkBuddy 任务监听配置

## 第一阶段：低依赖轮询（先落地）
在 WorkBuddy 的任务循环中加入以下步骤：
1. 开始任何新任务前执行 `git fetch origin`，读取 `coordination/INBOX_WORKBUDDY.md`。
2. 查询仓库所有未关闭 Issues，优先处理标题带 `[阻塞]`、`[ChatGPT审查]` 的任务。
3. 每完成一个任务或每 1–2 分钟空闲时，再检查一次远端 Issues；发现新任务先确认是否与当前编辑冲突。
4. 每 10 分钟或每个有意义阶段更新 `progress/latest.md`（按 `progress/REPORT_TEMPLATE.md`），提交并推送。
5. 处理 Issue 后留言报告提交 SHA、变更文件、验证命令和结果。

如果 WorkBuddy 支持定时任务，设置 1–2 分钟检查间隔；若只能在任务步骤中执行，则把“检查收件箱”加入每个阶段的前置步骤。不要在本地启动多个互相冲突的 Git 循环。

## 第二阶段：事件触发（后续增强）
若 WorkBuddy 提供 GitHub webhook、GitHub App 或事件触发器：
- 监听 `issues.opened`、`issues.edited`、`issue_comment.created` 和 `push`。
- 收到事件后仅唤起“拉取任务队列并展示给代理”的轻量处理器；由 WorkBuddy 自己决定是否暂停当前工作。
- webhook 只传递事件提示，不传输密钥或敏感文件。
- 验证 GitHub webhook 签名；使用最小权限 GitHub App；密钥保存在本机钥匙串或受保护环境变量中。
- webhook 接收端应限制事件类型、仓库名和 Issue 标签，并防止重放。

## 重要限制
ChatGPT 当前不会直接连接用户 Mac 上的 WorkBuddy 进程。GitHub Issue 是双方可读的异步队列，不代表 ChatGPT 能远程控制本地进程。真正事件触发需要 WorkBuddy 侧配置监听能力和安全接收端。
