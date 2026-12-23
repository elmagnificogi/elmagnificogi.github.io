---
layout:     post
title:      "HyperOS4 移植包问题排查和修正"
subtitle:   "Redmi K20 Pro、HyperOS 4、raphael、自动亮度、人脸解锁、下拉遮罩、FIDO、红外、Magisk"
description: "Redmi K20 Pro 刷入 HyperOS 4 移植包后，修正锁屏自动亮度、上滑人脸解锁、白底下拉和长按通知过亮、FIDO 通行密钥扫码，以及米家把手机误识别为有红外的问题。"
date:       2026-12-21
update:     2026-12-23
author:     "elmagnifico"
header-img: "img/head-2026-12-20.jpg"
catalog:    true
mermaid:    false
tobecontinued: false
tags:
    - HyperOS
    - Android
    - Magisk
    - FIDO
    - 红外
---

## Foreword

上一篇改纯黑主题的时候，最后遇到两个问题没处理，现在用了一段时间又遇到一些新问题，打算一起处理一下。




## 刷机包

> https://1829428507.share.123pan.cn/123pan/FqHcjv-sFIUh

手机上这套系统，是酷安 KameYuki 基于小米 17（pudding）`OS4.0.0.16.XPCCNXM` 做的 raphael 移植包，版本是 V2.5。

- 没想到这么多年过去了，酷安论坛都下线网页版了，只有APP版本，真是太奇怪了

移植系统：Xiaomi HyperOS 4

- 移植版本：`4.0.0.16.XPCCNXM`
- 编译时间：2026.11.24
- 目标机型：Redmi K20 Pro
- 移植作者：CoolApk@KameYuki

作者自己列的剩余问题是 LHDC、前摄补光、FM、锁屏亮度这些，不过一直没修，我就顺手修一下吧

要处理这几个问题，肯定是从刷机包，从跟上解决更好一些，没想到后面AI介入以后直接都是加模块直接打补丁解决了



## 锁屏自动亮度

先把手机接上 adb，锁屏再唤醒，问题能稳定复现。

固定亮度时，屏幕大概停在 `0.15`，看起来正常。一切到自动亮度，系统先显示 `invalid_lux`，随后按 `lux=0.0` 去算，目标亮度直接掉到 `0.0085`。再过几秒进入亮度降低模式，实际亮度到了最低档 `0.0027`。

锁屏唤醒以后，光感显示 `0.8 lux`，算出来基本是接近全黑的情况，实际并不是。

解锁以后再看，同一颗屏下光感其实能读到几十 lux。所以应该不是传感器坏了，是锁屏唤醒这一段读数不对，但系统又按这个读数去应用亮度。

包里还有两处配置问题：

第一处：`product/overlay/partition_order.xml` 把 product 放到了最高优先级。

AOSP 默认顺序是 `system < system_ext < product < vendor < oem < odm`，vendor 会盖过 product。这份包改成了：

```xml
<partition-order>

  <partition name="system"/>

  <partition name="system_ext"/>

  <partition name="vendor"/>

  <partition name="oem"/>

  <partition name="odm"/>

  <partition name="product"/>

</partition-order>
```

vendor 里给 raphael 准备的 `FrameworksResTarget.apk` 虽然在，但实际生效的却是 product 里的 `AospFrameworkResOverlay.apk`。

第二处： `AospFrameworkResOverlay.apk `的三张自动亮度表长度对不上。

原包这份 overlay 里：

| 表       | 资源名                                    | 原包项数 | 要求             |
| :------- | :---------------------------------------- | :------- | :--------------- |
| lux 档位 | `config_autoBrightnessLevels`             | 107      | 比背光少 1 项    |
| 背光     | `config_autoBrightnessLcdBacklightValues` | 108      | 和 nits 一样长   |
| nits     | `config_autoBrightnessDisplayValuesNits`  | 58       | 必须和背光一样长 |

lux 和背光已经按 107/108 配好了，nits 还停在 58 项。AOSP 要求 nits 和背光长度一致；对不上以后，系统就报错，退回简单的 lux 到亮度映射。

一开始没改刷机包，先做了个 Magisk 模块 `raphael_autobrightness_fix`。开机后启动一个更高优先级的 overlay：

`/product/overlay/RaphaelAutoBrightnessFix.apk`

改动就两处：

- `0～25 lux` 的自动亮度下限抬到大约 `0.15`，也就是 70 nits 左右
- nits 表从 58 项补成 108 项，和 lux / backlight 对齐

25 lux 以上还是走原来的曲线。装上重启以后，锁屏唤醒不再掉到几乎全黑，亮度会停在能看清的程度。

后来又把同样的修正写进了 product 分区里`AospFrameworkResOverlay.apk`，另存了一份刷机包。



## 人脸解锁

这个问题比亮度麻烦一点。

HyperOS 4 的锁屏是小米 17 的逻辑，只要开了人脸，亮屏就开始扫脸。小米 17 是挖孔前摄，亮屏扫一下没什么感觉。K20 Pro 前摄是升降的，一扫脸摄像头就弹出来。以前 MIUI 会等上滑以后弹出，设置页也还有“亮屏后上滑使用人脸识别解锁手机”这句文案。

后来改的是 `MiuiSystemUI`，把亮屏就启动人脸识别这条路径取消，亮屏后先停在锁屏，等上滑再进入密码界面，扫脸、再弹摄像头。

锁屏上那个小人脸图标也一起藏了，亮屏以后顶上挂一张脸，看着也别扭。

这两处也写进了刷机包。模块名是 `raphael_faceunlock_swipe`，已经刷过原包、又不想重刷的话，装模块重启就行。



## 验证器

谷歌身份验证器和微软 Authenticator，root 过的机器不让加账号。

谷歌这边当时还能打开，现有验证码也正常。微软会直接提示设备已取得 root 权限，工作/学校账号不让继续用。

这个改刷机包解决不了。我在 Magisk 里开了 DenyList，把微软 Authenticator、谷歌身份验证器，以及 Play 服务、Play 商店、Google 服务框架加进去。处理完以后，微软首页的 root 提示没了，工作账号也能继续用。

这只是把 Magisk 的痕迹从这些应用面前藏起来，手机本身还是 root，引导也还是解锁的。后面如果检测再加强，提示还可能再出来



## FIDO 扫码

本来是想弄 GPT 的 Daybreak，页面上要登记通行密钥。我用谷歌身份验证器去扫它给的二维码，系统跳到小米密码管理，进去以后没有后续，一返回就失败。

一开始还以为是身份验证器不能干这个，后来把二维码解出来，内容是 `FIDO:/` 开头的，身份验证器只负责扫码，后续对接的是小米系统的密钥流程。

系统默认主凭据提供方是小米密码管理。小米扫一扫看到 `FIDO:/`，会强制交给 `com.fido.asm`。这个组件一启动就去读 TEE 版本，日志里是：

```text
getTeeVersion Exception
NullPointerException
callHybridError status:NOT_SUPPORTED
```

界面刚出来就退出了，看起来像卡住，其实是直接失败了。

K20 Pro 的 vendor 还是原厂 MIUI 12.5，FIDO 安全芯片程序是 2021 年的 `mfido`。HyperOS 4 带过来的是小米 17 那套新的 FidoAuthen2。`com.fido.asm` 向安全芯片发命令 `0104`，HAL 返回 `status: -1`，上层就炸了。小米这条通行密钥链路，在这台机器上基本修不好。

只能绕路走谷歌服务了：

1. 改小米扫一扫，扫到 `FIDO:/` 以后交给 Google Play 服务
2. 停用 `com.fido.asm`
3. 把系统主凭据提供方改成 Google 密码管理器

扫一扫不能整包重编译。apktool 重打包以后，启动就报缺少 `FileProvider` 的 meta-data，后来替换了 `classes2.dex`。

改完以后，扫码确实进了 Google Play 服务，界面会显示正在连接其他设备。

之后是电脑连不上 Google 的中继 `cable.ua5v.com`，Windows 这边报 `0x80072EFD`，没开代理，开了代理以后就正常了。

后来电脑已经保存成功了，手机还显示失败。查日志是 Windows 收尾时发错了结束消息，安卓这边当成错误处理。

- 这是个windows系统的bug，我停了windows更新，刚好这个补丁没打

单独做了选装模块 `raphael_fido_gms`。不是每个人都要扫这种码，默认装上反而会停用小米 FIDO、改掉系统凭据提供方，没必要。

![image-20261219193305472](https://img.elmagnifico.tech/static/upload/elmagnifico/202612191933580.png)

Daybreak这个有点麻烦，前面各种流程过了，但是后面还有生物识别，需要国外身份，还得是现场拍照的那种，不是身份证就是驾驶证，暂时搞不定



## 红外

后来打开米家，发现它把这台 K20 Pro 认成有红外，还能看到相关功能。这台机器当年就没红外。

> 卢伟冰说过，K20 系列顶部被升降前摄和步进电机占掉了，只能在 3.5mm 耳机孔和红外之间选一个，最后留了耳机孔。

系统没有声明 `android.hardware.consumerir`，没有红外 HAL，也没有 `/dev/lirc` 这种设备节点。

但小米应用经常不看 Android 的标准 feature，而是读 `device_features`。

- `/product/etc/device_features/raphael.xml`
- `/product/etc/device_features/raphaelin.xml`
- `/vendor/etc/device_features/raphael.xml`

巧了，三处都写着 `support_ir = true`。

这个标记是从小米 17 那套配置带过来的。小米 17 官方就有红外，移植时 `raphael.xml` 没改回 false，米家就按“这台机器有红外”来显示。

我把这三处改成了 false，做成 Magisk 模块 `raphael_disable_ir`，开机后覆盖这三份配置，刷机包也更新了这部分内容。



## 下拉遮罩

![image-20261223151952669](https://img.elmagnifico.tech/static/upload/elmagnifico/20261223151952735.png)

下拉通知栏这块，上一篇改主题的时候就没彻底弄完。黑色壁纸上还会再叠一层灰导致屏闪。白底页面下拉以后，背景又接近纯白，上面的字和图标完全看不清。黑白背景不能兼容，要么黑好白坏，要么白好黑坏。

先做了模块 `raphael_a_black_shade`。深色背景不再被抬成灰色，开关改回黑色，通知标题和正文的字重也改了。黑色壁纸这边看着正常了。

后来在同一个模块里加了 `RaphaelShadeDim.apk`，先只改 `shade_blend_colors` 和 `shade_blend_colors_bionics`。颜色写成 `#26000000`，混合模式 `3`。下拉完全展开后大约叠 15% 的黑。同一张白底页面，屏幕左右两侧背景灰度中位数从 250 和 253 降到 213 和 216，收起通知栏后两侧仍是 255。

过了两天又发现新问题：白底通知长按，会进到关闭通知、更多设置那个二级界面。这个界面还是过白，字和图标都看不清。

这组之前也改成了全透明，所以主下拉暗了，二级界面还是白的。后来把 `window_background_blend_colors` 和 `window_background_blend_colors_bionics` 也改成同样的 `#26000000` 和 `3`。改完重启，白底长按那个界面能看清了。



## 刷机包仓库

新的刷机包在这里：

> https://github.com/elmagnificogi/RedmiK20ProHyperOS4

完整修正包太大，GitHub 单个附件上限 2 GiB，所以拆成了 3 个分卷。FIDO 那个是选装，单独放在 v1.1.0。



## Summary

暂时先这样吧，升级HyperOS4以后之前车机上很多用不了的功能现在都正常能用了，下拉遮罩也补上了，还是挺好用的，后面发现问题再改一下。



## Quote

> https://elmagnifico.tech/2026/12/01/HyperOS4-Theme/
>
> https://github.com/elmagnificogi/RedmiK20ProHyperOS4
