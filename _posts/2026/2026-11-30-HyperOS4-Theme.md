---
layout:     post
title:      "HyperOS 自定义主题-纯黑"
subtitle:   "Redmi K20 Pro、MIUI 12、澎湃 OS 4、MTZ、MAML"
description: "Redmi K20 Pro 的纯黑混搭主题搬到澎湃 OS 4：修文件夹、通知、天气时钟和锁屏。"
date:       2026-12-01
update:     2026-12-19
author:     "elmagnifico"
header-img: "img/head-2026-11-30-hyperos4-theme.png"
catalog:    true
mermaid:    false
tobecontinued: false
tags:
    - HyperOS
    - MIUI
    - Android
    - MAML
---

## Foreword

红米 K20 Pro 以前一直用一套纯黑主题，图标都是黑色线框的显示模式，用了好多年了，整体风格也很耐看。

![image-20261130200741401](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130200748488.png)

最近手机屏碎了，K20又太老了，基本不可能换到新屏幕了，换也是指纹失效的屏幕，只能再买个二手。刚好淘到一个成色还不错的，他刷了澎湃OS4，于是迁移过来体验一下，没想到一试就发现这个主题完全不匹配，很多问题，还好还能从本地加载主题，就打算自己重做一下。



## 老主题兼容问题

![image-20261130201056092](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130201056123.png)

桌面的「系统工具」文件夹会有一块灰底；

![image-20261130201150330](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130201150355.png)

消息通知卡片圆得像个长药丸，单独看可能不明显，但是对比原来的主题，这里就很明显了。

小米主题设置里的备份当前主题功能也失效了，实际不会保存成一个新的主题，再加上本来这个主题我就是几个黑色的主题混搭了一下，本身就不统一。



## 主题包

一开始以为手机目录里能直接找到当年下载的 MTZ，结果主题管理器存的全是 UUID 命名的 `.mrm` 和 `.mrc`。`com.android.thememanager/files/MIUI/theme/.data/meta/theme` 里的 `.mrm` 可以查标题、作者和组件 ID，再用 ID 去 `content` 目录找对应的 `.mrc`。这些 `.mrc` 大部分就是 ZIP，改后缀或者直接解压都能看到里面的 XML 和图片。

翻完才发现我用的东西比主题混搭页面显示的还乱：

页面上桌面、图标、锁屏都叫「纯黑」，本地却有两个不同作者的「纯黑」；

桌面上那个带日期、天气的时钟，来源是 Arctic 的版本，不是魔鬼肌肉人（纯黑作者）的。

最后拼起来大概是这样：

- 桌面、图标：「纯黑」/ 魔鬼肌肉人
- 桌面时钟：「纯黑」/ Arctic
- 通知栏、短信、拨号与联系人：「至美 简约」/ EVO
- 锁屏：「地表最强 纯黑」/ 库克船长
- 字体：方正启体

把它们放进同一个 MTZ，外层文件名就是 `icons`、`com.miui.home`、`com.android.systemui`、`lockscreen`、`clock_2x4` 这些，系统按模块去读。这样至少不用每次应用完主题再挨个去混搭。作者也改成了 `elmagnifico`。



#### 文件夹

灰色文件夹先从图标包里找，里面有 `folder_bg_grid_four_reserved.png`、`icon_folder.png` 这类文件。我把几张文件夹底图换成了透明图片，还补了 `folder_bg_1x1.png` 等新文件名。图片没做成完全透明，alpha 留了 1/255，担心系统看到一张全空的图又去用默认背景。

前几版包打出来上手机一看，灰底还在，我还以为没找到 OS4 真正用的那张图。后来把 v9 整包重新应用，再看「系统工具」，灰底已经没了，终于和原来一样。具体是补的哪张图生效了没有单独试，反正这块现在正常了。



#### 通知栏

通知卡片这边，老的「至美 简约」状态栏包里内容很少，没找到能直接控制卡片形状的图。先在 `theme_values.xml` 加了 `notification_corner_radius=10dp` 等圆角值，又从原来的纯黑主题里取了通知背景 `.9.png` 放进去。v9 在手机上对照了一下，圆角也恢复正常了。

![image-20261130203350644](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130203350673.png)

通知栏的字看着异常地黑。颜色和字号调了好几轮，普通通知的标题、正文能分别取色，但合并消息不一定按标题和正文来显示，还是很难调得和 MIUI 12 一样。我在主题资源里也没找到能单独改通知字重的地方，现在只能先靠颜色和字号收一收。

![image-20261201202058762](https://img.elmagnifico.tech/static/upload/elmagnifico/20261201202058801.png)

后面发现这个消息为啥会改成胶囊状，是他为了适配那个挖孔的灵动岛，那里弹出来的通知，需要这种又窄又圆的通知。

但是这个消息改动，竟然是联动的，改了这里就会影响到灵动岛的消息形态，这里竟然没有做解耦合，很怪。



#### 桌面布局

![image-20261130203121419](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130203121443.png)

桌面分页点和下面四个常驻图标的距离，OS4 这里空了一大截，非常别扭，不知道怎么设计的。翻了桌面模块，也没找到明显控制这块间距的参数。这个估计得改桌面本身的布局，主题里改不动。



#### 桌面时钟

原本的时钟被我从桌面删了，重新应用主题竟然也不会回来。

- 我记得以前是会自动应用过来的，不然这个时钟不一致，主题很丑啊

后来找到 `clock_2x4` 才知道它是单独的桌面时钟组件，不是壁纸上的一部分。

`clock_2x4` 其实已经在主题包里，于是另外打了一个独立的 4×2 时钟包，手动加回桌面。OS4 把它放在「安卓小组件」的角落里，我找了半天。

![image-20261130203840980](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130203841011.png)

天气也是这个时钟的问题。刚迁过来时只显示 `0°C`，地区不见了。改了一次天气 Provider，结果后来连温度都没了，只剩一个空位。MAML 这边通过 `ContentProviderBinder` 取天气，旧主题查询的地址在新系统下显然拿不到原来那份数据。现在改成分别查天气和地区：

```text
content://weather/weatherData/4/1
content://weather/realtimeLocalWeatherData/4/1
```

温度、天气描述从前一个地址读，`city_name` 从后一个读；如果没有天气数据，就先把那一行藏起来，至少别再显示假的 `0°C`。

- 这个天气、位置信息是从官方的天气APP里拿的，如果这个APP没打开过也拿不到，必须要打开同意协议，给位置权限等，这个组件才能正常显示



#### 锁屏

锁屏原来也是「纯黑」，我又看中了「地表最强 纯黑」那版的纯黑布局，但是它的时钟显示太丑了，就把它当底子，原来那套横着排的数字时钟再搬过去。签名默认改成 `waiting for you`。

![image-20261130204117496](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130204117519.png)

锁屏设置里原作者的反馈群和邮箱也清掉了，只留了我的设计师 QQ。

![image-20261130204422279](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130204422308.png)

底部两个快捷键和系统对不上，系统里左边设置的是手电筒，但主题锁屏左边还是音乐，右边同理。

- 我这台机上，系统的左右快捷键设置管不到这套 MAML 锁屏，得在主题里单独做。

![image-20261130204459472](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130204459495.png)

目前手机的设置，左边手电筒，右边相机。相机点了确实能进相机，手电筒一开始没反应。回去看 v8 的 XML，手电筒沿用的是 [小米 MAML 文档](https://zhuti.designer.xiaomi.com/docs/grammar/index.html) 里的 `miui.intent.action.TOGGLE_TORCH` 广播，传参还写错了，在 OS4 下 `IS_ENABLE` 基本一直是 `true`，根本没按当前状态开关。改成先读 `torch_state`，点击时取反，再把广播明确发给 `com.android.systemui`，手电筒才可以正常开关了。

后续把这个选择做进主题设置里了，左右两边可以分别选关闭、手电筒、相机或者自选应用。

时钟的数字不是字体，是 `time3/time_0.png` 到 `time_9.png` 这些图片，MAML 的 `<Time>` 直接按时间拼图。字体和下面的日期总对不上。v18 换成了 MAML 的 `<DateTime>` 文字显示，不再指定字体，和日期走同一套默认字体。

锁屏通知也有问题：卡片是 `#222222`，正文却是 `#555555`，贴在一起几乎看不清。把正文提亮到 `#BDBDBD`，标题和时间原本就是白色，保持原样了。



#### 灰屏

![image-20261130205154315](https://img.elmagnifico.tech/static/upload/elmagnifico/20261130205154338.png)

显示与亮度之间还有一个高级材质的设置，这个东西对黑主题特别不好，比如切应用或者是窗口开关，都会先闪一下这个中间的高级材质，然后才切到另外一个画面，这个材质不是纯黑的，它是个灰色，每次都闪一下，很怪，昨天找了老半天都处理不掉，今天试了一下这个关闭，竟然好了。



#### 字体

方正启体是我之前付费买的，也把字体文件一起放进了主题包，省得每次还要单独选。



## 仓库

中间来回改了很多轮，手工解压打包太容易拿错版本，最后用 `tools/build_theme.py` 从整理好的素材目录读取各个 `.mrc`，改完图和 XML 再重组 MTZ；

独立时钟是另一个 `tools/build_standalone_clock_widget.py`。脚本会把外层包和里面的 ZIP 都读一遍，能查出压坏或者漏文件。

目前主包已经发到 v18，主题包和独立时钟都在 [Release](https://github.com/elmagnificogi/Black-Theme-HyperOS/releases/tag/v18)，仓库如下：

> https://github.com/elmagnificogi/Black-Theme-HyperOS

想自己改的话，仓库里留了素材、打包脚本和每处改动的说明。



## 遗留问题

有一个问题，锁屏以后，唤醒屏幕，亮度不正确，特别是如果是自动亮度，屏幕会先最亮，再切换到自动亮度，然后自动亮度非常暗，根本看不清，这个闪一下问题目前无法解决，不是主题的问题，官方主题也会出现这个问题

但是如果是固定亮度，唤醒屏幕看到的就是正确亮度，不会闪屏。



还有一个问题，以前K20的解锁设置里支持，你唤醒屏幕以后，上滑才会显示输入密码和激活前置摄像头进行扫脸，但是Hyper OS4里明显没有这个选项了，你只要启用了人脸解锁，就会在唤醒屏幕以后直接让摄像头弹起，这就很麻烦。

多数时候弹起摄像头，我都是指纹有点问题或者不方便的时候采用，解锁变成日常弹起很突兀，人多的时候很尴尬。



## Summary

基本改成了我理想中的样子



## Quote

> https://zhuti.designer.xiaomi.com/docs/grammar/index.html
