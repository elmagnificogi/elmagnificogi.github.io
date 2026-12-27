---
layout:     post
title:      "逆向、破解和AI安全模型"
subtitle:   "DeepSeek Security、OpenAI Daybreak、GPT-6.2 Cyber"
description: "逆向UU远程时GPT 6.3老是跳Daybreak，为了申请又折腾了一遍K20 Pro的通行密钥。最近拿到了DeepSeek的安全模型，顺便说一下deepseek-flash-security的申请条件、保证金和Daybreak Blue、Red的区别。"
date:       2026-12-28
update:     2026-12-28
author:     "elmagnifico"
header-img: "img/head-2026-12-27-security.jpg"
catalog:    true
mermaid:    false
tobecontinued: false
tags:
    - AI
    - Security
    - DeepSeek
    - GPT
    - Crack
---

## Foreword

新的模型写代码确实越来越好用了，但是逆向、破解这方面越来越难用，经常不响应。

上次[逆向UU远程](/2026/12/18/UU-Remote-Unlock/)，我只是想知道帧率、码率这两个数是从哪里来的，前前后后用了好几个Agent。特别是GPT 6.3，刚看了一眼代码，直接给我弹了个Daybreak出来。我当时还怀疑是客户端给我拦了，毕竟思考过程都闪出来了，我已经看到他准备干活了。

后来翻了一下[GPT-6.3 Astra的System Card](https://deploymentsafety.openai.com/gpt-6-3-astra)，里面有一节`2.2.4.2 Misuse Monitoring`。除了模型本身会拒答，OpenAI还有一套独立的[安全检查](https://help.openai.com/en/articles/20001259-daybreak-trusted-access-troubleshooting)。

GPT还在生成回答的时候，分类器就能根据模型内部的激活值判断接下来的内容有没有风险，必要时会暂停输出，交给另一个模型审核。审核通过了就接着输出，否则直接中断。

 

## Daybreak

前几天给[Redmi K20 Pro修FIDO扫码](/2026/12/21/HyperOS4-Fix/)，就是为了申请Daybreak。

当时在电脑上登记通行密钥，拿手机一扫二维码，小米密码管理就闪退。好不容易把这个问题解决了，后面还有生物识别。我这里需要国外的身份证或者驾驶证，还得现场拍照，暂时搞不定。

Codex里也有个[Daybreak插件](https://openai.com/zh-Hans-CN/daybreak/access/)，装上就能扫代码、修漏洞，这个不用申请。我这里要开的是Trusted Access，分Blue和Red两种。

### Blue

[个人可以申请Blue](https://chatgpt.com/cyber)，开通以后可以在ChatGPT和Codex里用，API用不了。

- 年满18岁，居住在支持的地区，有符合条件的个人付费账号，比如Plus、Pro
- 通过身份验证，开启高级账号安全保护
- 至少有一把经过认证的FIDO2实体安全密钥，另外再准备一把密钥或者通行密钥做备份

按现在的[申请条件](https://help.openai.com/en/articles/20001734-openai-daybreak-trusted-access-requirements)，我前面折腾了半天的手机通行密钥，只能用来做备份。

申请Blue可以减少部分模型的拒答。看了一下[权限表](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access)，GPT-6 Sol在Blue下面写的是`Reduced refusals`，GPT-6.3 Astra写的却是`Standard safeguards*`。再看星号对应的说明，得公司先开通Red，再给我分配Blue权限，GPT 6.3才会减少拒答。

让我去开Daybreak的刚好就是GPT 6.3，结果我个人申请个Blue，就算通过了，回来用GPT 6.3还是和原来一样。

### Red

Red目前是邀请制，只对组织开放。公司先做企业认证，申请Blue，通过以后再联系OpenAI，说明要测什么、谁授权的、为什么需要Red。

公司得有SOC 2 Type II报告、ISO 27001证书或者OpenAI认可的同等证明。员工的电脑有没有统一管理、加密，账号被滥用了怎么发现，员工离职以后怎么回收权限，这些也都要审。

- 登录要求SSO或者抗钓鱼的多因素认证，短信和身份验证器里的动态码都不行。

到了Red才可以用GPT-5.6 Cyber、GPT-6 Cyber这些安全模型。最新的[GPT-6.2 Cyber](https://developers.openai.com/api/docs/models/gpt-6.2-cyber)还得单独申请。



## 安全模型

之前[公司网站被入侵](/2026/11/05/Web-Safe-Confrontation/)，我们自己翻日志，让AI帮忙分析对方是怎么进来的。等我把漏洞修了，自然还想让他按原来的方式再试一下，看看还能不能进来。问题是我让他验证一下漏洞修好了没有，和别人让他来入侵我们的网站，做的事情可能完全一样。

GPT-6.2 Cyber就是在GPT-6.2 Astra的基础上，针对漏洞分析、补丁验证等做了专项训练。比较厉害的是没有源码，只有编译好的程序，也能直接改，改完还能在真机或者模拟器上验证。[OpenAI给的例子](https://openai.com/index/introducing-gpt-6-2-cyber/)里就有直接修改路由器固件的。

类似的还有Anthropic的[Claude Mythos](https://www.anthropic.com/claude/mythos)、Google的[Gemini Titanium](https://deepmind.google/fairwind-program/)，国内的DeepSeek最近也出了一个。



## DeepSeek Security

Daybreak没申请下来，倒是拿到了DS的安全模型。

这个模型是基于[DeepSeek Flash](https://news.smm.cn/live/detail/QHEBUSBJZCA4BXOKT6G7ELL3TG6JQUO73SVUO4Y)做的，API里的名字是`deepseek-flash-security`。

### 申请条件

[申请入口](https://platform.deepseek.com/usage/model-application)在DeepSeek开放平台，目前只接受有网络安全需求的企业和机构申请，部分账号看不到这个入口。

有人把[申请须知](https://linux.do/t/topic/3396117)贴出来了，第一条是这么写的

> 申请企业的实缴注册资本原则上不低于 1000 万元人民币

这里要求的是**实缴**，注册公司的时候填个1000万没用。

除了写明用途，还要提交公司的内控制度、IT系统建设情况等材料。比如公司里几十个人都能调这个API，怎么做实名，出了问题能不能查到当时是谁调的，怎么防止账号外借、转售，这些都得写清楚。

填完申请，确认承诺函和使用守则，提交审核。审核通过以后还要交**10万元保证金**。

后面不用了，关闭API权限，核验完保证金原路退回。如果账号外借、转售，或者没落实实名制，DS有权扣除保证金，发现有风险也可以直接收回权限。

这里申请的是API。申请页面上还提了一句，Security模型面向高可信机构定向开源，至于什么样的机构能拿到权重，没细说。

### API

一个主体只能申请一个Security账号，最多可以开50个Security API Key。新建或者编辑Key的时候可以单独设置Security权限，所有Security Key加起来总并发上限5000。思维链也做了加密。

保证金这么贵，实际调用倒是很便宜，和普通的[deepseek-flash](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)一个价。空闲时段每100万Token输入1块钱，输出4块钱，高峰时段翻倍。

比如输入10万Token，输出1万Token，按输入全部没命中缓存来算，GPT-6.2 Cyber标准价要6美元，DS高峰期2毛8。今天刚好周日，全天都是空闲时段，只要1毛4。



## Summary

单说逆向，DS的安全模型比普通Flash强多少，这个还不好说。上次弄UU远程，AI分析错了我还能自己测，测完了告诉他哪里不对，接着改。GPT-6.3 安全有点太严格了，我让他给我改一下root，隐藏一下root权限，直接就不能操作了，甚至过分的是我让他改一下破解逆向的文章，他都不操作，这也太离谱了。

现在拿到了DS的安全模型，后续再弄逆向、破解这些东西就没这么困难了。



## Quote

> [DeepSeek网络安全模型申请须知](https://linux.do/t/topic/3396117)
>
> [OpenAI Daybreak Trusted Access](https://help.openai.com/en/articles/20001258-openai-daybreak-trusted-access)
>
> [GPT-6.2 Cyber System Card](https://deploymentsafety.openai.com/gpt-6-2-cyber)
