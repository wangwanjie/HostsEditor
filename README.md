<p align="center">
  <img src="assets/icon-256.png" width="128" height="128" alt="HostsEditor 图标">
</p>

<h1 align="center">HostsEditor</h1>

<p align="center">
  macOS 上的 Hosts 文件编辑与方案切换工具：在多套 hosts 配置之间稳定切换，并通过特权 Helper 安全写回 <code>/etc/hosts</code>。
</p>

<p align="center">
  <a href="https://wangwanjie.github.io/HostsEditor/">主页</a> ·
  <a href="https://github.com/wangwanjie/HostsEditor/releases/latest">下载</a> ·
  <a href="https://github.com/wangwanjie/HostsEditor/issues">反馈</a>
</p>

![HostsEditor 主界面](assets/screenshots/home.png)

左侧选择要查看的内容，打开开关即可启用方案；右侧编辑，行号旁的圆点表示这条记录是否生效，点一下就能停用或启用。

## 下载

HostsEditor 为 Apple 芯片和 Intel 芯片分别提供安装包，需要 **macOS 13.0 或更高版本**。前往 [最新版本](https://github.com/wangwanjie/HostsEditor/releases/latest) 下载与你的 Mac 匹配的 DMG：

| 芯片 | 安装包 |
| --- | --- |
| Apple 芯片（M 系列） | `HostsEditor_V_<版本号>_arm64.dmg` |
| Intel 芯片 | `HostsEditor_V_<版本号>_x86_64.dmg` |

不确定是哪种芯片时，打开「苹果菜单 › 关于本机」，看「芯片」或「处理器」一栏。历史版本见 [Releases](https://github.com/wangwanjie/HostsEditor/releases)。

安装包均已通过 Apple 公证。打开 DMG，把 HostsEditor 拖进「应用程序」文件夹后打开即可。HostsEditor 内置自动更新（Sparkle），只会推送与本机芯片匹配的版本。

## 功能

**方案**

- 多套方案自由组合启用，拖动调整写入顺序；按住 Option 点击开关可只启用一个
- 远程方案：从 http / https 地址获取，可手动或定时刷新，拉取失败时保留原内容
- 拖入或导入 hosts 文件即成为方案，可导出、复制；可按名称、域名或 IP 筛选
- 菜单栏图标直接切换方案，可设置登录时启动

**编辑**

- 语法高亮、行号、每行生效状态，⌘/ 批量注释
- 实时检查：无效 IP、误写端口、通配符、重复和互相冲突的域名
- 查找替换支持区分大小写、全字匹配和正则；每个方案的撤销记录互相独立
- 10 万行的文件也能流畅编辑

**可靠**

- 只替换自己写入的内容块，系统自带和其他程序添加的记录原样保留
- 写入后立即校验；写入失败时方案状态不会改变
- 系统 hosts 被其他程序修改时会提示，可重新应用或以系统为准
- 每次修改前自动备份（保留最近 30 份），在「历史版本」中对比差异并恢复
- 域名查询：查看域名由哪个方案定义、系统现在解析到哪里，快速判断为什么没生效

界面支持简体中文、繁体中文、English，浅色和深色外观，均可随时切换。

## 适用场景

- 本地开发时频繁切换测试环境 / 预发环境 / 线上环境
- 保存多套常用 hosts 配置，免去反复手动注释
- 团队内部通过 URL 分发一份共享 hosts 配置
- 从菜单栏快速开关某个 hosts 方案

## 工作方式

HostsEditor 只改写自己管理的部分。由应用管理的内容会写成带标记的块：

```text
# HostsEditor:BEGIN:<profile-id>
...
# HostsEditor:END:<profile-id>
```

这样既能把多个启用方案组合写入系统 hosts，也能保留不属于 HostsEditor 管理的原始基础内容。

界面中的几个关键项含义如下：

- `当前生效`：系统 `/etc/hosts` 的完整内容，只读
- `基础内容`：不属于任何方案、始终生效的部分，可直接编辑
- `方案`：本地方案可编辑；远程方案（云朵图标）的内容来自 URL，只读

## 首次使用

1. 下载对应架构的 DMG，把 HostsEditor 拖入「应用程序」后打开
2. 首次读取或写入系统 hosts 时，应用会尝试注册特权 Helper
3. 如果系统要求授权，请输入管理员密码
4. 在较新的 macOS 上，如果出现“需要允许后台程序”，前往「系统设置 › 通用 › 登录项与扩展程序」，允许 HostsEditor 的后台程序后重新打开应用

## 使用说明

1. 点击左上角 `+` 新建方案、添加远程方案或导入文件
2. 编辑后按 ⌘S 保存；方案已启用时会同时写入系统
3. 打开方案右侧的开关即可生效

### 常用快捷键

| 快捷键 | 功能 |
| --- | --- |
| ⌘N / ⇧⌘N | 新建方案 / 添加远程方案 |
| ⌘O / ⇧⌘S | 导入 / 导出 |
| ⌘S | 保存并应用 |
| ⌘↩ | 启用或停用当前方案（列表中可按空格） |
| ⌘F / ⌘R | 查找 / 替换 |
| ⌘G / ⇧⌘G | 查找下一个 / 上一个 |
| ⌘/ | 注释或取消注释 |
| ⌘L | 域名查询 |
| ⌘Y | 历史版本 |
| ⌘+ / ⌘- / ⌘0 | 调整或恢复字号 |

## 权限与安全

编辑 `/etc/hosts` 需要管理员权限。HostsEditor 通过一个特权 Helper 完成实际读写：

- 主应用负责界面、方案管理、状态栏和远程拉取，本身不以 root 运行
- Helper 通过 `SMAppService` 注册为后台守护进程，主应用通过 XPC 与它通信
- 真正写入 `/etc/hosts` 的动作由 Helper 以高权限执行
- 首次安装或重新注册 Helper 时需要系统授权

## 常见问题

### 出现 “couldn’t communicate with a helper application”

通常是系统里残留了旧版本的后台任务记录。先退出 HostsEditor，然后在终端清理旧记录：

```bash
sudo launchctl bootout system/cn.vanjay.HostsEditor.Helper 2>/dev/null || true
sudo launchctl bootout system/cn.vanjay.HostsEditorHelper 2>/dev/null || true
```

确认 `/Applications`、`~/Applications` 里只有一份 `HostsEditor.app`，重新打开应用，点击一次「设置 › 后台程序」中的“修复”，再触发一次系统 hosts 的读取或写入。

### 提示“需要允许后台程序”

前往「系统设置 › 通用 › 登录项与扩展程序」，允许 HostsEditor 的后台程序后，重新启动应用。

## 系统要求

- macOS 13.0 或更高版本
- Apple 芯片（arm64）或 Intel 芯片（x86_64）

## 反馈

遇到问题或有功能建议，欢迎在 [Issues](https://github.com/wangwanjie/HostsEditor/issues) 中反馈。本仓库只用于发布安装包与更新信息，不包含源代码。

## Star 趋势

[![Star History Chart](https://api.star-history.com/svg?repos=wangwanjie/HostsEditor&type=Date)](https://star-history.com/#wangwanjie/HostsEditor&Date)

Copyright © 2026 VanJay. All rights reserved.
