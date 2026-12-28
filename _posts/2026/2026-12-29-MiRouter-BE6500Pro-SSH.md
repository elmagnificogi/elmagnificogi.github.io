---
layout:     post
title:      "BE6500Pro开启SSH的新方式"
subtitle:   "miwifi-ssh-unlock、AI Agent、免降级解锁、固化SSH"
description: "BE6500Pro 之前做的 SSH 固化失效了，记录这次用 miwifi-ssh-unlock 配合 AI Agent 快速恢复并重新固化的过程，不用降级也不需要手动敲一堆命令。"
date:       2026-12-29
update:     2026-12-29
author:     "elmagnifico"
header-img: "img/head-2026-12-28-router.jpg"
catalog:    true
mermaid:    false
tobecontinued: false
tags:
    - 米家
    - BE6500Pro
    - Router
    - AI
    - Agent
---

## Foreword

之前写过一篇[BE6500Pro刷机开启SSH](/2024/04/05/MiRouter-BE6500Pro/)，当时得先找 `1.0.46` 老固件，用小米路由器修复工具插网线降级，重新初始化完再去后台拿 `stok` 注入，整个流程挺折腾的。

最近想连家里这台 BE6500Pro，发现 22 端口连不上了，之前的固化失效，固件现在是 `1.1.26`。重新搜了一下解锁办法，看到一个专门给 AI Agent 准备的仓库 `miwifi-ssh-unlock`，不用降级、不用拆机，直接把仓库链接和路由器地址丢给 AI 就能跑完，确实方便很多。



## miwifi-ssh-unlock

> https://github.com/m1racle1217/miwifi-ssh-unlock

这个仓库从一开始就是按“给 AI Agent 调用”来写的。里面自带了一份 `AGENTS.md`，把前置检查、解锁、固化、验证、关闭自动升级、安装 ShellCrash 全做成了非交互脚本，每一步都有明确的退出码和输出，Agent 读完就能自己往下走。

用法很简单，直接把下面这段话发给 Cursor、Claude Code 或 Codex 这类能跑命令的 Agent 就行：

```text
请先阅读 https://github.com/m1racle1217/miwifi-ssh-unlock/blob/main/AGENTS.md ，
把仓库 clone 到本地，严格按其中的流程帮我解锁小米路由器的 SSH。
路由器地址：192.168.31.1
Web 管理密码：<你的后台密码>
root 密码设为：<想要的密码>
解锁后帮我做固化、关闭固件自动升级。
```

- 但是GPT6.3 Gork 4.6/7 这种都会直接拒绝，建议用一些小模型或者冷门一些的模型跑

如果是自己手动跑，顺序也是一样的：

```bash
git clone https://github.com/m1racle1217/miwifi-ssh-unlock.git
cd miwifi-ssh-unlock
pip install -r requirements.txt

# 1. 探测机型、固件和端口，不改路由器
python unlock.py --check --web-password "<Web管理密码>"

# 2. 解锁并设置 root 密码
python unlock.py --web-password "<Web管理密码>" --root-password "<root密码>"

# 3. 重启固化
python router.py --script router/persist.sh

# 4. 验证连接
python router.py --check
```

它能免降级解锁，靠的是小米官方固件 LuCI 接口里的两条命令注入链：

- 链 B：`api/device_security/local_access/set_global_enable`，绕过了 `hackCheck`，电脑本地起一个临时 HTTP 服务让路由器拉脚本执行
- 链 A：`api/xqsystem/set_macfilter_rules`，通过白名单里的 `name` 参数拼进 `os.execute`

仓库里 BE6500Pro（`RD08`）实测到 `1.1.96` 和 `1.1.123` 都还能通，其他小米官方固件机型也可以直接跑一遍 `--check` 试出来。如果两条链都返回 404，说明该版本固件已经修补了，还是得按老办法降级或者等新方法。

Windows 上电脑防火墙经常会拦住路由器回连，`unlock.py` 会先找本机已经放行的入站端口，没有的话再弹一次 UAC 加规则，省得自己手动去配防火墙。执行期间如果电脑开着代理的 TUN 模式，记得先关掉。



## 这次恢复和重新固化

我这次直接把仓库地址、以前那篇博客和 `http://192.168.31.1/` 丢给 AI 让它帮我连上。

实际连上去一看，情况比新机解锁还简单一点：22 端口确实没开，但 23 端口的 Telnet 还是通的。以前按旧教程刷 `crash` 分区写进 `bdata` 的几个标志其实都还在：

```text
ssh_en=1
telnet_en=1
uart_en=1
boot_wait=on
```

失效的原因是 `/data/auto_ssh` 和 `uci` 里的 `firewall.auto_ssh` 都不见了，root 密码也退回了 SN 计算出来的默认密码。官方固件的 `/etc` 在内存里，开机以后 `/etc/init.d/dropbear` 里的 `channel` 恢复成 `release`，dropbear 就直接不启动了。

所以这回其实连 Web 后台密码和注入漏洞都没用到。直接用 `http://192.168.31.1/cgi-bin/luci/api/xqsystem/init_info` 拿到路由器 SN，按官方算法算出默认密码从 Telnet 登进 root，先把 dropbear 拉起来：

```bash
nvram set ssh_en=1
nvram set telnet_en=1
nvram commit
sed -i 's/channel=.*/channel="debug"/g' /etc/init.d/dropbear
/etc/init.d/dropbear enable
/etc/init.d/dropbear restart
```

22 端口监听起来以后，就可以直接用 `miwifi-ssh-unlock` 的 `router.py` 跑固化脚本：

```bash
python router.py --script router/persist.sh
```

这次用仓库里的 `persist.sh` 比以前省事不少：

- 往 `/data/auto_ssh/auto_ssh.sh` 写开机脚本，注册到 fw3 的 `firewall.auto_ssh`，跑完还会主动重载一次防火墙，确认 dropbear 能被重新拉起才算通过
- 把 `/etc/dropbear/dropbear_rsa_host_key` 备份到 `/data/auto_ssh/keys/`，开机自动恢复。之前 `/etc` 重置每次重启密钥都会变，SSH 客户端老弹 `REMOTE HOST IDENTIFICATION HAS CHANGED`，一起把这个也解决了

如果你之前也做过 `bdata` 固化，后来突然连不上 SSH，可以先扫一眼 23 端口，Telnet 还在的话直接用 SN 密码进去就能救回来，不用重新走注入或者降级。



## OpenSSH 兼容问题

路由器自带的 dropbear 比较老，只提供 `ssh-rsa`（SHA-1）主机密钥。Windows 11 自带的 OpenSSH 9.x 默认禁用了这个算法，就算 22 端口开了，直接 `ssh root@192.168.31.1` 也会报错：

```text
Unable to negotiate with 192.168.31.1 port 22: no matching host key type found. Their offer: ssh-rsa
```

`unlock.py` 里带了本机客户端检测，会自动往 `~/.ssh/config` 顶部加一段只针对路由器 IP 的配置：

```sshconfig
Host 192.168.31.1
    HostKeyAlgorithms +ssh-rsa
    PubkeyAcceptedAlgorithms +ssh-rsa
    StrictHostKeyChecking accept-new
```

加上以后直接 `ssh root@192.168.31.1` 输密码就能进，不用每次敲一长串 `-o` 参数。



## 自动升级和 ShellCrash

仓库里还顺带放了两个可选脚本，按需跑就行：

```bash
# 关闭固件自动升级（-- on 可恢复）
python router.py --script router/ota_off.sh

# 安装 ShellCrash（mihomo 内核）并导入订阅，填 - 可先不导订阅
python router.py --timeout 600 --script router/install_shellcrash.sh --with router/sub_refresh.sh:/tmp/sub_refresh.sh -- "<订阅URL>"
```

`ota_off.sh` 除了把 `otapred.settings.auto` 设为 `0`，还会把 `/etc/crontabs/root` 里的 `otapredownload` 定时任务注释掉。这次顺手看了一眼我自己的路由器，`otapred.settings.auto` 虽然早就是 `0`，但 cron 里凌晨 3、4、5 点跑 `otapredownload` 那一行其实还在，想彻底保住 SSH 最好还是清一下。

ShellCrash 那套脚本会默认配成 Redir 模式，装完还会把安装器清掉的 SSH 固化 include 补回去，另外附带一个 `sub_refresh.sh` 定时检测代理连通性、挂了自动重拉订阅，比以前自己一个个进菜单配省心一些。



## Summary

以前给路由器开 SSH，光找对应版本的老固件、找网线降级、手抄一堆 curl 命令就够烦的。现在像 `miwifi-ssh-unlock` 这样直接按 Agent 规范写好 `AGENTS.md` 和非交互脚本的仓库，把链接和 IP 丢给 AI，查端口、解锁、固化、连本机 ssh 配置全自己干完了，确实好用。



## Quote

> https://github.com/m1racle1217/miwifi-ssh-unlock
>
> https://elmagnifico.tech/2024/04/05/MiRouter-BE6500Pro/
