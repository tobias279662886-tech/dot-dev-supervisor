# Dot 开发监督

在支持 MCP Apps 的本地 Codex 桌面会话里查看项目进度、步骤和结语。面板每 1.5 秒检查一次；任务刚更新时不必手动刷新。进行中为蓝色、完成为绿色、待处理为琥珀色。

## 安装

1. 用有权访问此私有仓库的 GitHub 账号登录，确保本机的 Git 已认证。
2. 本机需要 Codex 和 Node.js 20 或更高版本。确认在终端运行 node --version 有结果。
3. 在终端执行：

       codex plugin marketplace add tobias279662886-tech/dot-dev-supervisor
       codex plugin add dot-dev-supervisor@dot-tools

   也可以添加来源后，在桌面应用的插件目录选 Dot Tools，再安装 Dot 开发监督。
4. 新开一个本地 Codex 会话，输入「打开 Dot 开发监督」。如果客户端只显示文字，请检查该会话是否支持 MCP Apps；不保证所有客户端都能显示内嵌面板。

## 记录步骤

初次打开面板没有历史数据，这是正常的。请在仓库目录下运行示例，看看步骤怎样显示：

    node plugins/dot-dev-supervisor/scripts/report.cjs examples/task.json

把 examples/task.json 复制到你自己的工作目录，保留相同的任务 id 再执行同一命令，会更新那条记录。每步都可以写状态和结语。如果不同人用同一个仓库安装插件，仍然只看得到各自电脑的记录。

## 可选：接入本地 Codex 会话事件

若要自动显示 Codex 会话开始、结束和中断，复制 examples/config.json 到用户目录的 .dot-dev-supervisor/config.json，把示例路径换成你明确要接入的项目绝对路径；随后按 Codex 提示审查和信任钩子。没配置项目、没授信时不会自动记录。

会话钩子只记录哈希后的会话编号、项目标签、事件状态和时间。Codex 一轮结束不代表任务验收完成，具体步骤仍需写入任务记录。

## 数据边界

安装包不包含个人任务快照、账号凭据或本机路径。数据默认保存在安装者的用户目录 .dot-dev-supervisor 中；运行时不把记录发送到 GitHub，也不读取聊天正文，不提供多人共看的服务。不要将自己的 config.json 或实际任务记录提交到仓库。