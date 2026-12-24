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
