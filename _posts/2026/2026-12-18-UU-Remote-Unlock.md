---
layout:     post
title:      "逆向UU远程的会员锁"
subtitle:   "P2P 直连也要限制帧率和码率？"
description: "家里两台电脑用网易 UU 远程直连，调高帧率和码率也得开会员。我拿 4.50.0.6652 版做了几次测试，发现同时开着 Windows 远程桌面（RDP）也会影响串流。"
date:       2026-12-18
update:     2026-12-18
author:     "elmagnifico"
header-img: "img/head-2026-12-18-uu.jpg"
catalog:    true
mermaid:    false
tobecontinued: false
tags:
    - UU远程
    - Windows
    - Crack
    - AI
    - Cursor
---

## Foreword

![image-20261218164610651](https://img.elmagnifico.tech/static/upload/elmagnifico/20261218164620302.png)

UU远程好好的也开始收费了，原来串流能用的帧率、码率都给限制了。网上一堆UU收费了，拿什么替代，我是懒得弄以前那一套Moon，虽然也能用，但是UU确实更方便一些，我随便换台机器，扫个码立马就能连了。

我家里两台机器，一台主控一台被控，P2P直连，又不需要你中转。帧率高一点，码率大一点，多用的也是我自己的带宽，这个也要开会员就有点莫名其妙了。

前面刚好用AI逆向过AC，就想看看UU远程这个会员是怎么判断的。



## 浮窗

一开始各种Agent都不给我干活，GPT 6.3现在特别严格，我反正没绕过去，还要我去开DayBreak，有点麻烦。

这次前前后后用了好几个Agent。要是翻我和他们的聊天记录，会发现我让他们干了很多其他的活，比如最早我让Cursor给我写了个浮窗，显示实时FPS和码率，我只是想知道UU远程里的帧率、码率这两个数是从哪里来的，至于这个浮窗，我压根就没打算用。本质上就是让他找到内存里这部分内容的地址和相关内容，先开一个头，后续再给其他AI去接力

![image-20261218164502042](https://img.elmagnifico.tech/static/upload/elmagnifico/20261218164502060.png)

## 帧率和码率

![image-20261218164414401](https://img.elmagnifico.tech/static/upload/elmagnifico/20261218164421461.png)

我这里用的是4.50.0.6652，主控是 `GameViewer.exe`，被控是 `GameViewerServer.exe`。

一开始反复改帧率和码率，改了n个地方都不行，测试起来还很麻烦，两个机器来回复制粘贴。

后来发现一个问题，我为了方便复制粘贴，还额外开了windows RDP，而这个东西会影响到UU的正常远程码率和帧率，从而把情况搞复杂了。

后续直接放弃修改帧率、码率，我直接把会员权限的判断给他放开不就行了嘛。事实也是如此，直接开权限限制点，远比修改限制的地方简单，自上而下自然就通了。

后续又查了一下，目前uu的保护还是太弱了，对于软件内的检查还是非常少的，双端通信不过UU自己，没有后端权限控制，很难想象这个是已经公开测试了两三年的软件，签名是有，但是相关防护确实不够强，很轻松就能绕过了。

端到端用的protobuf通信，但是也没有做相关校验，还是能被绕过去。

![image-20261218164441785](https://img.elmagnifico.tech/static/upload/elmagnifico/20261218164441801.png)

## 自动更新

写这篇的时候官网已经是4.51.0了，我两台机器上装的还是4.50.0.6652。

本机安装目录、`%LOCALAPPDATA%\GameViewer`、下载目录都找了一遍，没找到安装包。联想应用商店倒是还挂着4.50.0.6652，94.9 MB，更新日期是2026-12-04，刚好能用。

刚好顺手把uu的自动更新给屏蔽掉，防止后续双端不一致，再把当前安装包留存下来，日后换机器随手一装就行了，还是比较方便的。



## Summary

新的GPT还是很强的，也发现了做逆向这里很容易出问题，现在基本逆向、Hook 这种词都看不得，代码也看不了，刚看1秒就给我弹退出了。不知道这个判断是模型的还是GPT客户端的，我怀疑是客户端单方面的，GPT自己的思考过程闪过一瞬间，我已经看到他打算干活了，但是被客户端强行跳了Daybreak阻拦。所以下一次打算用Cursor把GPT的检测给拦截了，再反过来用GPT把Cursor的安全检测给拦截了



## Quote

> https://uuyc.163.com/download/
>
> https://lestore.lenovo.com/detail/L117525
