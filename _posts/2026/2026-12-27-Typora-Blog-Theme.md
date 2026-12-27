---
layout:     post
title:      "Typora主题自定义"
subtitle:   "Markdown、Jekyll、自定义主题、Typora插件"
description: "在Typora里直接看我blog的排版，用CSS调整正文宽度，写个插件把Jekyll的标题、副标题、标签和header-img显示出来。附主题和插件源码。"
date:       2026-12-27
update:     2026-12-27
author:     "elmagnifico"
header-img: "img/head-2026-12-27.jpg"
catalog:    true
mermaid:    false
tobecontinued: false
tags:
    - Typora
    - Markdown
    - Blog
    - Jekyll
---

## Foreword

当年从Atom换到[Typora](/2019/08/08/Typora-markdown/)，有一个原因就是Atom写个Markdown，还得分半个屏幕出来预览，Typora直接就能看到效果了。

之前还用过一些别人的主题，试了一下发现，审美严重有点问题，那主题看着花里胡哨，用起来哪哪细节都不达标，很是难受，最后一直用的Github的主题

用了这么多年，突然想到一个问题，Typora本身就支持自定义主题，那我直接把我blog的主题拿过来用不就行了，写的时候就能看到我blog的排版了。



## Typora主题

我这里用的是Windows，Typora 1.10.8

在`文件`、`偏好设置`、`外观`里找到`打开主题文件夹`，就能看到自带的几个主题了，一个css就是一个主题。

```
%APPDATA%\Typora\themes
```

把blog里对应的css扒出来，原来是`.post-container`的地方，换成Typora的`#write`，字体、行距、标题、表格之类的就比较简单了。

本来是想看看Typora的宽度要设置成多少，结果发现我自己的blog有问题。

比如之前写的[AC自主驾驶与AI车手](/2026/11/18/AC-AI-Drive/)，注意看最后一个“的”。

![同一句话，原来窗口从1199px拉到1200px，最后一个“的”就掉到了第二行，修改后两个宽度下都能写在一行](https://img.elmagnifico.tech/static/upload/elmagnifico/202612271446840.png)

1199px的时候一行刚好能写完，窗口往右拉了一个像素，最后一个字跑到第二行去了。窗口变宽了，正文反而短了，很奇怪。

翻了一下我blog的`_layouts/post.html`，原来正文的宽度是这么写的

```html
<div class="
    col-lg-8 col-lg-offset-2
    col-md-10 col-md-offset-1
    post-container" data-pagefind-body>
```

Bootstrap把一行分成12列，1199px的时候用的是`col-md-10`，正文占10列。到了1200px就用`col-lg-8`了，虽然一行从970px加到了1170px，但是只给了正文8列。

左右还有个`padding`，左边15px，右边5%，这个5%还得按一整行的宽度算。

```
1199px    970 × 10 / 12 - 15 -  970 × 5% ≈ 744.83px
1200px   1170 ×  8 / 12 - 15 - 1170 × 5% = 706.5px
```

之前用[Obsidian](/2023/02/27/Obsidian-trial/)的时候还吐槽过带鱼屏上两边空得太多，结果我自己的blog也差不多。

最开始给Typora写了好几个`@media`，连这个变窄的效果也照搬过来了。想了一下，干脆把blog也改了。

```css
.post-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) min(100%, clamp(800px, 600px + 100vw / 6, 900px)) minmax(0, 1fr)
}

.post-grid > .post-column {
  grid-column: 2;
  position: relative;
  min-width: 0;
  padding: 0 25px
}
```

正文放中间，剩下的地方左右平分。现在再从1199px拉到1200px，右边多了个目录，正文还是750px，最后这个“的”也就不用单独占一行了。

Typora里直接把中间这列的宽度拿过来用就行了

```css
#write, #elm-blog-header .elm-info {
  max-width: clamp(800px, 600px + 100vw / 6, 900px);
}
```

比如我这里窗口宽1440px，算出来就是840px，左右各留25px，实际写字的地方是790px。到了1800px，正文就是850px，再拉宽就不变了。

拿前几天写的[HyperOS 4](/2026/12/21/HyperOS4-Fix/)里的一段对比了一下，左边是blog的样式，右边是Chrome里模拟的Typora编辑区，连换行的地方都一样了。

![HyperOS文章在blog和模拟的Typora编辑区里的排版](https://img.elmagnifico.tech/static/upload/elmagnifico/202612271446061.png)



## 主题图片

实际换上主题一看，元数据没有渲染，主题图片也没显示。

还是上面那篇AC自主驾驶与AI车手，去掉几个没用到的字段，文章开头是这样的

```yaml
---
layout:     post
title:      "AC自主驾驶与AI车手"
subtitle:   "Assetto Corsa，CSP，Custom AI，自动测试"
date:       2026-11-18
update:     2026-11-18
author:     "elmagnifico"
header-img: "img/head-2026-11-18-ai-drive.jpg"
tags:
    - Xiaomi
    - Su7 Ultra
    - AC
    - Mod
---

## Foreword
```

正文第一行就已经是`## Foreword`了，标题根本没写在正文里，车的图片也只有`header-img`这么一个路径。

在blog里是Jekyll把上面这些内容填到`_layouts/post.html`里。Typora里这一整块就是一个`pre.md-meta-block`，改这里的css，给这几行YAML换个字体、背景色，`header-img`还是一行字。



### Typora插件

看了一下[Typora Community Plugin的安装方式](https://github.com/typora-community-plugin/typora-community-plugin/blob/main/docs/zh-cn/user-guide/1a-installation.md)，可以直接在Typora的`window.html`里加一个js，那就好办了。

我这里是`D:\Typora\resources\window.html`，在最后的`</body>`前面加上

```html
<script type="module" src="typora://app/userData/elmagnifico-blog/post-header.js"></script>
```

如果直接往Markdown里插一张标题图，等Jekyll再生成一次，发出来就有两张了。

所以让Codex写了个小插件，读一下上面的YAML，按照我blog的样子，单独做一个div放在`#write`前面，下面的Markdown不用动。

```javascript
const post = parsePost(text);
if (!post) {
  header?.remove();
  header = null;
  return;
}
if (!header) header = createHeader();
render(header, post);
if (header.nextElementSibling !== write) write.before(header);
```

上面这篇文章放在`_posts/2026/`下面，直接按文章的相对路径去找图，找的就是`_posts/2026/img/`，根本没有这个目录。

干脆在插件目录下面给`img`做一个目录联接，直接指向blog的`img`，以后新加的图也不用再复制一份了。安装脚本里对应的就是这几行

```powershell
$userData = Join-Path $env:APPDATA 'Typora'
$extension = Join-Path $userData 'elmagnifico-blog'
$images = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\img')).Path
$link = Join-Path $extension 'img'
New-Item -ItemType Junction -Path $link -Target $images | Out-Null
```

这样js里直接相对于自己找图就行了

```javascript
if (name) cover.src = new URL("img/" + encodeURIComponent(name), import.meta.url).href;
```

同样拿上面那篇文章，在Chrome里加载主题和插件，显示效果如下

![用AC自主驾驶与AI车手的元数据和原图渲染出来的文章头部](https://img.elmagnifico.tech/static/upload/elmagnifico/202612271446200.png)

和blog比，右下角多了一个`编辑 YAML`，点一下就能看到原来的内容了。用`MutationObserver`监视这部分的变化，下面改标题，上面的标题也跟着变，换图同理。

```css
#elm-blog-header:not(.elm-editing) + #write > .md-meta-block { display: none; }
```

这样就算插件没加载，前面没有`#elm-blog-header`，原来的YAML也还在。

post-header.js 完整代码：

```javascript
// Read only the flat fields and tag lists used by this blog. Never interpret YAML
// as HTML, executable code, or a URL supplied by the document.
function scalar(value) {
  const raw = value.trim();
  if (raw.startsWith('"') && raw.endsWith('"')) {
    try { return JSON.parse(raw); } catch { return raw.slice(1, -1); }
  }
  if (raw.startsWith("'") && raw.endsWith("'")) return raw.slice(1, -1).replaceAll("''", "'");
  return raw.replace(/\s+#.*$/, "").trim();
}

export function parsePost(text) {
  const data = { tags: [] };
  let inTags = false;
  for (const line of text.replace(/[\u200b\ufeff]/g, "").split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const tag = inTags && line.match(/^\s*-\s+(.+)/);
    if (tag) {
      data.tags.push(scalar(tag[1]));
      continue;
    }
    const field = line.match(/^(layout|title|subtitle|author|date|update|header-img|header-mask|tags):\s*(.*)$/);
    inTags = field?.[1] === "tags";
    if (!field) continue;
    if (inTags) {
      const list = field[2].trim().replace(/^\[|\]$/g, "");
      data.tags = list.split(",").map(scalar).filter(Boolean);
    } else {
      data[field[1]] = scalar(field[2]);
    }
  }
  return data.layout === "post" && data.title ? data : null;
}

export function formatDate(value) {
  const m = value?.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return value || "";
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
}

export function coverName(path) {
  return (path || "img/home-bg.jpg").match(/^\/?img\/([\p{L}\p{N} _.-]+\.(?:jpe?g|png|webp|gif|avif))$/iu)?.[1];
}

function element(type, className, text) {
  const node = document.createElement(type);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createHeader() {
  // Sibling of #write, so Typora never saves the preview into the document.
  const header = element("div", "");
  header.id = "elm-blog-header";
  header.contentEditable = "false";
  const cover = element("img", "elm-cover");
  cover.alt = "";
  cover.draggable = false;
  const info = element("div", "elm-info");
  const status = element("span", "elm-missing");
  const toggle = element("button", "elm-toggle", "编辑 YAML");
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.onclick = () => {
    const open = header.classList.toggle("elm-editing");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "收起 YAML" : "编辑 YAML";
  };
  header.append(cover, info, status, toggle);
  cover.onerror = () => {
    cover.hidden = true;
    status.textContent = "未找到题图 · " + cover.dataset.name;
  };
  return header;
}

function render(header, post) {
  const cover = header.querySelector(".elm-cover");
  const name = coverName(post["header-img"]);
  const status = header.querySelector(".elm-missing");
  if (name !== cover.dataset.name) {
    cover.dataset.name = name || "";
    cover.hidden = !name;
    status.textContent = name ? "" : "题图需使用 img/ 目录下的图片";
    if (name) cover.src = new URL("img/" + encodeURIComponent(name), import.meta.url).href;
    else cover.removeAttribute("src");
  }
  const opacity = Math.min(1, Math.max(0, Number(post["header-mask"]) || 0));
  header.style.setProperty("--elm-mask", opacity);
  const info = header.querySelector(".elm-info");
  const tags = element("div", "elm-tags");
  for (const tag of post.tags) tags.append(element("span", "elm-tag", tag), " ");
  info.replaceChildren(tags, element("div", "elm-title", post.title),
    element("div", "elm-subtitle", post.subtitle));
  if (post.update) info.append(element("div", "elm-meta", "Updated on " + formatDate(post.update)));
  const author = post.author || "Elmagnifico's Blog";
  const date = post.date ? " on " + formatDate(post.date) : "";
  info.append(element("div", "elm-meta", "Posted by " + author + date));
}

function mount(write) {
  let meta, header, lastText, timer;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(refresh, 75);
  };
  const yamlObserver = new MutationObserver(schedule);

  function refresh() {
    const enabled = getComputedStyle(write).getPropertyValue("--elm-blog").trim() === "1";
    const current = enabled && write.querySelector(":scope > .md-meta-block");
    if (current !== meta) {
      yamlObserver.disconnect();
      meta = current;
      lastText = null;
      header?.remove();
      header = null;
      if (meta) yamlObserver.observe(meta, { childList: true, characterData: true, subtree: true });
    }
    if (!meta) return;
    // Typora can split a line across spans and use <br> while editing.
    const source = meta.cloneNode(true);
    for (const br of source.querySelectorAll("br")) br.replaceWith("\n");
    for (const row of source.querySelectorAll("div")) row.prepend("\n");
    const text = source.textContent;
    if (header?.isConnected && text === lastText) return;
    lastText = text;
    const post = parsePost(text);
    if (!post) {
      header?.remove();
      header = null;
      return;
    }
    if (!header) header = createHeader();
    render(header, post);
    if (header.nextElementSibling !== write) write.before(header);
  }

  // Only observe top-level block replacement, YAML edits and theme changes.
  new MutationObserver(schedule).observe(write, { childList: true });
  new MutationObserver(schedule).observe(document.head, {
    childList: true, subtree: true, attributes: true, attributeFilter: ["href", "disabled"]
  });
  document.addEventListener("load", e => { if (e.target.tagName === "LINK") schedule(); }, true);
  window.addEventListener("load", schedule);
  refresh();
}

if (typeof document !== "undefined") {
  const write = document.getElementById("write");
  if (write) mount(write);
}
```



## 安装脚本

[](/downloads/typora-blog.zip)

只想用正文的排版，把`elmagnifico-blog.css`丢到前面说的主题文件夹里，重启Typora，主题里选`Elmagnifico Blog`就行了。

要显示标题图的话，把压缩包里的`.typora`整个放到blog根目录下，我这里的目录结构如下

```
elmagnificogi.github.io
├── .typora
│   ├── elmagnifico-blog.css
│   ├── install.ps1
│   └── post-header.js
├── _posts
└── img
```

退出Typora，在blog根目录下打开PowerShell，路径改成自己安装Typora的目录，后面的`resources`要带上

```powershell
.\.typora\install.ps1 -Resources 'D:\Typora\resources'
```

脚本会备份`window.html`，主题也会一起复制过去，重新打开Typora，选一下主题即可。

平常我还用Typora记笔记，总不能随便开个Markdown，上面都给我加一张图。所以在主题的`#write`里加了个`--elm-blog: 1`，选了这个主题，文章里又有`layout: post`和`title`才会显示。

我这里的标题图都直接放在`img`下面，没再分子目录。自己用的字段、路径不一样的话，改一下`post-header.js`里的`parsePost`和`coverName`。

Typora更新以后如果把`window.html`覆盖了，再执行一次就行了。要去掉插件就多加一个`-Uninstall`，只去掉加载js的那一句，主题还留着。

```powershell
.\.typora\install.ps1 -Resources 'D:\Typora\resources' -Uninstall
```



## Typora2

> https://v2.typora.io/download

最近看到Typora2发布了，订阅用户也能直接更新过去。试了一下，卡到爆炸，bug还是太多了，UI更果味了，说是加了AI，但是基本功能都没办法用，切个文章都能卡死，那就算了吧

这年头Typora2这类编辑软件已经很难了，想要啥我自己AI搓一个就行了，等你一个Typora来完善这些太慢了。



## Summary

翻了一下7年前写的Typora，当时有一条缺点是这么写的

> 闭源，这个就导致你要想改改那就基本不可能了，别人做成啥你用啥

还好他把`window.html`留在外面了。



## Quote

> https://support.typora.io/About-Themes/
>
> https://support.typora.io/YAML/
>
> https://github.com/typora-community-plugin/typora-community-plugin/blob/main/docs/zh-cn/user-guide/1a-installation.md
