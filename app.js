import { marked } from "marked";
import { film } from "./film.js";

const [games, studies, profile, dimensions] = await Promise.all(
  ["games", "studies", "profile", "dimensions"].map((n) => fetch(n + ".json").then((r) => r.json()))
);

const main = document.querySelector("main");
const nav = document.querySelector("nav");
const menuBtn = document.querySelector("#menu");
const ambient = document.querySelector("#ambient");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const pages = {
  home: "首页",
  archive: "游戏档案",
  studies: "设计研究",
  comparison: "横向对比",
  ai: "AI 玩法",
  about: "关于我",
};

const tags = ["全部", ...new Set(games.flatMap((g) => g.categories))];
const studyCategories = ["全部", ...new Set(studies.filter((a) => a.category !== "AI 玩法").map((a) => a.category))];
const state = { pos: 0, auto: true };
const by = (id) => games.find((g) => g.id === id);

let strip;
let filter = "全部";
let archiveFilter = "全部";
let studyFilter = "全部";
let current = games[0];
let shared = "";
let previous = "";
let choices = ["valorant", "rivals", "delta"];
let candidate = "全部";
let dimension = 0;

nav.innerHTML = Object.entries(pages)
  .map(([id, s]) => '<a href="#' + id + '">' + s + "</a>")
  .join("");

menuBtn.onclick = () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
};

function esc(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setAccent(color) {
  document.documentElement.style.setProperty("--accent", color || "#b99de0");
}

function theme(g) {
  if (!g) {
    setAccent("#b99de0");
    ambient.style.backgroundImage = "radial-gradient(circle at 22% 18%, rgba(164, 134, 214, 0.24), transparent 52%)";
    return;
  }
  setAccent(g.themeColor || "#b99de0");
  ambient.style.backgroundImage =
    "linear-gradient(125deg," +
    g.themeColor +
    ",transparent 68%),url(\"" +
    (g.backgroundImage || "") +
    "\")";
}

function statusKey(status) {
  if (status === "设计提案") return "proposal";
  if (status === "研究初稿") return "draft";
  if (status === "已完成") return "done";
  return "pending";
}

function statusBadge(status) {
  return '<span class="status-badge" data-status="' + statusKey(status) + '">' + esc(status) + "</span>";
}

function picture(g) {
  const img = g.coverImage
    ? '<img loading="lazy" alt="' + esc(g.title) + '游戏宣传图" src="' + esc(g.coverImage) + '">'
    : '<div class="empty" style="--card-accent:' + esc(g.themeColor || "#7a7490") + '"><span>封面素材待补充</span></div>';
  return '<div class="picture">' + img + "<b>" + esc(g.title) + "</b></div>";
}

function filters(value, list = tags, attr = "filter") {
  return (
    '<div class="filters">' +
    list
      .map(
        (t) =>
          '<button type="button" data-' +
          attr +
          '="' +
          esc(t) +
          '" aria-pressed="' +
          (t === value) +
          '">' +
          esc(t) +
          "</button>"
      )
      .join("") +
    "</div>"
  );
}

function rows(list, emptyText = "独立研究文档待补充。") {
  if (!list.length) {
    return '<div class="rows"><p class="empty-note">' + esc(emptyText) + "</p></div>";
  }
  return (
    '<div class="rows">' +
    list
      .map((a) => {
        const gameNames = (a.gameIds || [])
          .map((id) => by(id)?.title)
          .filter(Boolean)
          .join(" · ");
        return (
          '<a class="row" href="#article/' +
          esc(a.id) +
          '">' +
          '<div class="row-meta">' +
          statusBadge(a.status) +
          '<span class="meta-cat">' +
          esc(a.category) +
          "</span>" +
          (gameNames ? '<span class="meta-games">' + esc(gameNames) + "</span>" : "") +
          "</div>" +
          "<strong><span>" +
          esc(a.title) +
          '</span><span class="row-arrow" aria-hidden="true">↗</span></strong>' +
          '<span class="row-summary">' +
          esc(a.summary) +
          "</span>" +
          "</a>"
        );
      })
      .join("") +
    "</div>"
  );
}

function openGame(id) {
  shared = id;
  location.hash = "game/" + id;
}

function home() {
  main.innerHTML =
    '<section class="intro">' +
    '<small class="eyebrow">GAME DESIGN PORTFOLIO</small>' +
    "<h1>游戏策划作品集</h1>" +
    '<p class="intro-sub">游戏体验 · 系统拆解 · AI 玩法探索</p>' +
    "</section>" +
    filters(filter) +
    '<div class="stage" tabindex="0" aria-label="游戏胶片"></div>' +
    '<div class="filmfoot">' +
    '<div id="caption" class="film-caption"></div>' +
    '<div class="film-transport">' +
    '<div class="controls">' +
    '<button type="button" id="back" class="icon-btn" aria-label="上一帧">←</button>' +
    '<button type="button" id="forward" class="icon-btn" aria-label="下一帧">→</button>' +
    '<small id="counter" class="counter"></small>' +
    "</div>" +
    '<small class="film-hint">移动鼠标 · 拖动 / 滑动胶片</small>' +
    "</div>" +
    '<a class="action" id="enter">进入游戏研究 ↗</a>' +
    "</div>";

  const items = games.filter((g) => g.coverImage && (filter === "全部" || g.categories.includes(filter)));
  const caption = document.getElementById("caption");
  const counter = document.getElementById("counter");
  const enter = document.getElementById("enter");
  const back = document.getElementById("back");
  const forward = document.getElementById("forward");

  strip = film(
    main.querySelector(".stage"),
    items,
    state,
    (g, i, n) => {
      current = g;
      theme(g);
      caption.innerHTML =
        '<small class="eyebrow">' +
        esc(g.englishTitle ? g.englishTitle.toUpperCase() : "ARCHIVE") +
        "　/　" +
        esc(g.categories.join(" · ")) +
        "</small>" +
        "<h2>" +
        esc(g.title) +
        "</h2>" +
        '<div class="caption-meta">' +
        '<span class="exp-pill">' +
        esc(g.experienceStatus) +
        "</span>" +
        '<span class="caption-mechanics">' +
        esc(g.mechanics.slice(0, 3).join(" · ")) +
        "</span>" +
        "</div>";
      counter.textContent = String(i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
      enter.href = "#game/" + g.id;
    },
    openGame,
    reduce
  );
  back.onclick = () => strip.shift(-1);
  forward.onclick = () => strip.shift(1);
}

function wrap(name, title, body, subtitle = "") {
  main.innerHTML =
    '<div class="wrap">' +
    '<div class="page-head">' +
    '<small class="eyebrow">' +
    esc(name) +
    "</small>" +
    "<h1>" +
    esc(title) +
    "</h1>" +
    (subtitle ? '<p class="page-sub">' + esc(subtitle) + "</p>" : "") +
    "</div>" +
    body +
    "</div>";
}

function detail(g) {
  theme(g);
  const docs = studies.filter((a) => a.gameIds.includes(g.id));
  main.innerHTML =
    '<div class="wrap detail">' +
    '<aside class="sticky">' +
    '<a class="back-link" href="#home">← 返回胶片</a>' +
    '<div class="poster">' +
    picture(g) +
    "</div>" +
    '<div class="poster-meta">' +
    '<small class="eyebrow">' +
    esc(g.englishTitle ? g.englishTitle.toUpperCase() : "GAME RECORD") +
    "</small>" +
    "<h2>" +
    esc(g.title) +
    "</h2>" +
    '<div class="meta-pills">' +
    g.categories.map((c) => '<span class="meta-pill">' + esc(c) + "</span>").join("") +
    '<span class="exp-pill">' +
    esc(g.experienceStatus) +
    "</span>" +
    (g.spending ? '<span class="meta-pill">累计充值 ' + esc(g.spending) + "</span>" : "") +
    "</div>" +
    "</div>" +
    "</aside>" +
    '<section class="detail-main">' +
    '<small class="eyebrow">GAME ARCHIVE　/　研究档案</small>' +
    "<h1>" +
    esc(g.title) +
    "</h1>" +
    '<p class="detail-summary">' +
    esc(g.summary) +
    "</p>" +
    '<div class="tags">' +
    g.mechanics.map((m) => '<span class="tag">' + esc(m) + "</span>").join("") +
    "</div>" +
    '<div class="detail-actions">' +
    '<button type="button" class="btn-primary" id="compareAdd">加入横向对比 ↗</button>' +
    '<a class="btn-ghost" href="#archive">全部游戏档案</a>' +
    "</div>" +
    '<div class="section-bar">' +
    "<h2>研究目录</h2>" +
    '<span class="count-pill">' +
    docs.length +
    " 篇研究与提案</span>" +
    "</div>" +
    rows(docs) +
    "</section>" +
    "</div>";

  const p = main.querySelector(".poster");
  if (!reduce && p) {
    p.onpointermove = (e) => {
      const r = p.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      p.style.transform =
        "perspective(800px) rotateY(" + (x - 0.5) * 10 + "deg) rotateX(" + (0.5 - y) * 8 + "deg)";
      p.style.setProperty("--mx", x * 100 + "%");
      p.style.setProperty("--my", y * 100 + "%");
    };
    p.onpointerleave = () => (p.style.transform = "");
  }

  document.getElementById("compareAdd").onclick = () => {
    if (!choices.includes(g.id)) choices = [g.id, ...choices.slice(0, 2)];
    candidate = "全部";
    location.hash = "comparison";
  };
}

function compare() {
  const topics = studies.filter((a) => a.category === "横向对比");
  const pool = games.filter((g) => candidate === "全部" || g.categories.includes(candidate));
  const selected = choices.map(by).filter(Boolean);
  theme(selected[0]);

  const topic = topics.find((t) => selected.length >= 2 && choices.every((id) => t.gameIds.includes(id)));
  const lines = (dimensions[topic?.id] || []).map((x) => x.split("|"));
  const labels = lines.length ? lines.map((x) => x[0]) : ["核心体验", "研究机制", "个人观察依据"];
  if (dimension >= labels.length) dimension = 0;

  const activeDimLabel = labels[dimension];
  const relatedTopics = topics.filter((a) => a.gameIds.filter((id) => choices.includes(id)).length >= 2);

  wrap(
    "COMPARISON",
    "横向对比",
    '<div class="compare-panel">' +
      '<div class="panel-label"><small class="eyebrow">PRESET TOPICS · 预设研究专题</small></div>' +
      '<div class="controls topic-controls">' +
      topics
        .map(
          (a) =>
            '<button type="button" data-topic="' +
            esc(a.id) +
            '" class="' +
            (topic?.id === a.id ? "is-selected" : "") +
            '">' +
            esc(a.title) +
            "</button>"
        )
        .join("") +
      "</div>" +
      '<div class="panel-divider"></div>' +
      '<div class="panel-label"><small class="eyebrow">FILTER & SLOTS · 筛选品类并选择对比游戏</small></div>' +
      filters(candidate) +
      '<div class="controls slot-controls">' +
      [0, 1, 2]
        .map(
          (_, i) =>
            '<label class="slot-field"><span>游戏 ' +
            (i + 1) +
            '</span><select aria-label="对比游戏 ' +
            (i + 1) +
            '" data-slot="' +
            i +
            '">' +
            (i === 2 ? '<option value="">两款对比</option>' : "") +
            [...new Set([selected[i], ...pool])]
              .filter(Boolean)
              .filter((g) => !choices.includes(g.id) || selected[i] === g)
              .map(
                (g) =>
                  '<option value="' +
                  esc(g.id) +
                  '" ' +
                  (g === selected[i] ? "selected" : "") +
                  ">" +
                  esc(g.title) +
                  "</option>"
              )
              .join("") +
            "</select></label>"
        )
        .join("") +
      "</div>" +
      "</div>" +
      '<div class="grid compare-grid">' +
      selected
        .map(
          (g) =>
            '<a class="tile" href="#game/' +
            esc(g.id) +
            '">' +
            picture(g) +
            '<div class="tile-foot"><span class="tile-cat">' +
            esc(g.categories.join(" / ")) +
            '</span><span class="exp-pill">' +
            esc(g.experienceStatus) +
            "</span></div></a>"
        )
        .join("") +
      "</div>" +
      '<div class="section-bar">' +
      "<h2>比较维度</h2>" +
      '<span class="count-pill">' +
      esc(activeDimLabel) +
      " · " +
      (dimension + 1) +
      " / " +
      labels.length +
      "</span>" +
      "</div>" +
      '<div class="controls dim-controls">' +
      labels
        .map(
          (d, i) =>
            '<button type="button" data-dim="' +
            i +
            '" aria-pressed="' +
            (i === dimension) +
            '">' +
            esc(d) +
            "</button>"
        )
        .join("") +
      "</div>" +
      '<div class="compare-table-card">' +
      '<div class="table-caption-bar">' +
      '<span class="table-dim-title">' +
      esc(activeDimLabel) +
      "</span>" +
      (topic
        ? '<a class="btn-inline" href="#article/' + esc(topic.id) + '">阅读完整研究文章 ↗</a>'
        : '<span class="table-dim-hint">自定义组合 · 基于游戏档案摘要生成</span>') +
      "</div>" +
      '<div class="scroll"><table><tbody>' +
      selected
        .map((g) => {
          const val = lines.length
            ? lines[dimension][1 + topic.gameIds.indexOf(g.id)]
            : [
                g.categories.join(" / ") + " · " + g.mechanics[0],
                g.mechanics.join("、"),
                g.experienceStatus + "；专项研究案例待补充。",
              ][dimension];
          return (
            "<tr><th><strong>" +
            esc(g.title) +
            "</strong><small>" +
            esc(g.categories.join(" / ")) +
            "</small></th><td>" +
            esc(val) +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table></div></div>" +
      (relatedTopics.length
        ? '<div class="section-bar"><h2>相关横向研究</h2><span class="count-pill">' +
          relatedTopics.length +
          " 篇</span></div>" +
          rows(relatedTopics)
        : ""),
    "选择两至三款游戏，从核心循环、决策代价与系统取舍出发对照阅读。"
  );

  main.querySelectorAll("select").forEach((s) => {
    s.onchange = () => {
      choices[+s.dataset.slot] = s.value;
      choices = choices.filter(Boolean);
      compare();
    };
  });
}

async function article(a) {
  const linkedGames = (a.gameIds || []).map(by).filter(Boolean);
  theme(linkedGames[0] || null);
  const backHash = a.category === "AI 玩法" ? "#ai" : "#studies";
  const backLabel = a.category === "AI 玩法" ? "返回 AI 玩法" : "返回设计研究";

  main.innerHTML =
    '<progress max="1" value="0" aria-label="阅读进度"></progress>' +
    '<div class="wrap article-page">' +
    '<div class="article-topbar">' +
    '<a class="back-link" href="' +
    backHash +
    '">← ' +
    backLabel +
    "</a>" +
    '<a class="back-link subtle" href="#home">首页胶片</a>' +
    "</div>" +
    '<header class="article-hero">' +
    '<div class="article-meta">' +
    statusBadge(a.status) +
    '<span class="meta-cat">' +
    esc(a.category) +
    "</span>" +
    (a.updatedAt ? '<span class="meta-date">更新于 ' + esc(a.updatedAt) + "</span>" : "") +
    "</div>" +
    "<h1>" +
    esc(a.title) +
    "</h1>" +
    '<p class="article-lead">' +
    esc(a.summary) +
    "</p>" +
    (linkedGames.length || a.category === "横向对比"
      ? '<div class="article-games">' +
        linkedGames
          .map(
            (g) =>
              '<a class="game-chip" href="#game/' +
              esc(g.id) +
              '">' +
              (g.coverImage ? '<img src="' + esc(g.coverImage) + '" alt="" loading="lazy">' : '<span class="chip-dot" style="background:' + esc(g.themeColor) + '"></span>') +
              "<span>" +
              esc(g.title) +
              "</span><small>↗</small></a>"
          )
          .join("") +
        (a.category === "横向对比"
          ? '<button type="button" class="btn-inline" data-open-compare="' + esc(a.id) + '">在交互对比中查看 ↗</button>'
          : "") +
        "</div>"
      : "") +
    "</header>" +
    '<div class="article-layout">' +
    '<section class="reading">' +
    "<article></article>" +
    '<div id="links" class="article-links"></div>' +
    "</section>" +
    '<aside class="toc-rail" aria-label="文章目录">' +
    '<small class="eyebrow">CONTENTS · 目录</small>' +
    '<div id="toc"></div>' +
    "</aside>" +
    "</div>" +
    "</div>";

  const container = main.querySelector("article");
  const toc = document.getElementById("toc");
  const links = document.getElementById("links");

  const r = await fetch(a.contentPath);
  if (!container.isConnected) return;
  container.innerHTML = marked.parse(await r.text());

  container.querySelectorAll("table").forEach((tbl) => {
    const wrapper = document.createElement("div");
    wrapper.className = "table-wrap";
    tbl.parentNode.insertBefore(wrapper, tbl);
    wrapper.appendChild(tbl);
  });

  for (const code of container.querySelectorAll("code.language-mermaid")) {
    const { default: mermaid } = await import("mermaid");
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "dark" });
    const diagram = await mermaid.render("diagram" + crypto.randomUUID(), code.textContent);
    const box = document.createElement("div");
    box.className = "mermaid-box";
    box.innerHTML = diagram.svg;
    code.parentNode.replaceWith(box);
  }

  const headings = [...container.querySelectorAll("h2,h3")];
  toc.innerHTML = headings
    .map((h, i) => {
      h.id = "sec" + i;
      const lvl = h.tagName === "H3" ? " toc-sub" : "";
      return (
        '<button type="button" class="toc-btn' +
        lvl +
        '" data-anchor="' +
        h.id +
        '">' +
        esc(h.textContent) +
        "</button>"
      );
    })
    .join("");

  const idx = studies.indexOf(a);
  const adjacent = studies.slice(Math.max(0, idx - 1), idx + 2).filter((x) => x !== a);
  const attHtml = a.attachments?.length
    ? '<div class="section-bar"><h2>公开附件</h2></div>' +
      '<div class="rows">' +
      a.attachments
        .map(
          (x) =>
            '<a class="row" href="' +
            esc(x.url) +
            '" target="_blank" rel="noopener noreferrer"><strong><span>' +
            esc(x.title) +
            '</span><span class="row-arrow">↗</span></strong></a>'
        )
        .join("") +
      "</div>"
    : "";

  links.innerHTML =
    attHtml +
    '<div class="section-bar"><h2>延伸阅读</h2><span class="count-pill">' +
    adjacent.length +
    " 篇</span></div>" +
    rows(adjacent);

  const tocBtns = [...toc.querySelectorAll("button")];
  const syncReadingState = () => {
    const p = main.querySelector("progress");
    if (p) {
      p.value = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    }
    if (!headings.length) return;
    let activeIdx = 0;
    for (let i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= 140) activeIdx = i;
    }
    tocBtns.forEach((btn, i) => btn.classList.toggle("is-current", i === activeIdx));
  };
  syncReadingState();
  onscroll = syncReadingState;
}

function archive() {
  theme(null);
  const list = games.filter((g) => archiveFilter === "全部" || g.categories.includes(archiveFilter));
  wrap(
    "GAME ARCHIVE",
    "游戏档案",
    '<div class="archive-bar">' +
      filters(archiveFilter) +
      '<span class="count-pill">共 ' +
      games.length +
      " 款 · 当前 " +
      list.length +
      " 款</span>" +
      "</div>" +
      '<div class="grid archive-grid">' +
      list
        .map(
          (g) =>
            '<a class="tile" href="#game/' +
            esc(g.id) +
            '">' +
            picture(g) +
            '<div class="tile-body">' +
            '<div class="tile-foot"><span class="tile-cat">' +
            esc(g.categories.join(" / ")) +
            '</span><span class="exp-pill">' +
            esc(g.experienceStatus) +
            "</span></div>" +
            '<p class="tile-tags">' +
            esc(g.mechanics.slice(0, 3).join(" · ")) +
            "</p>" +
            "</div></a>"
        )
        .join("") +
      "</div>",
    "覆盖 22 款深度体验与持续关注作品的系统索引，含 17 款视觉胶片与 5 款文字档案。"
  );
}

function studiesList(isAi) {
  theme(null);
  const all = studies.filter((a) => (a.category === "AI 玩法") === isAi);
  const visible = isAi || studyFilter === "全部" ? all : all.filter((a) => a.category === studyFilter);
  const subtitle = isAi
    ? "结合游戏系统边界、长短期记忆与评测口径的 AI Agent 玩法设计提案。"
    : "围绕回合经济、信息博弈与跨品类机制取舍展开的系统拆解与研究初稿。";

  wrap(
    isAi ? "AI CONCEPTS" : "DESIGN STUDIES",
    pages[isAi ? "ai" : "studies"],
    (!isAi ? '<div class="archive-bar">' + filters(studyFilter, studyCategories, "study-filter") + '<span class="count-pill">' + visible.length + " 篇研究</span></div>" : '<div class="archive-bar"><span class="count-pill">' + visible.length + " 篇设计提案</span></div>") +
      rows(visible),
    subtitle
  );
}

function about() {
  theme(null);
  const skillChips = profile.skills
    .split("、")
    .map((s) => s.trim())
    .filter(Boolean);

  wrap(
    "PROFILE　/　AI GAME DESIGN",
    "司宇萌",
    '<div class="profile-layout">' +
      '<div class="profile-hero-card">' +
      '<div class="profile-role">AI 游戏策划 / 游戏设计师</div>' +
      '<p class="profile-intro">聚焦游戏系统体验拆解、跨品类机制对比与 AI Agent 玩法设计，将多 Agent 编排、记忆架构与评测思维引入游戏交互体验。</p>' +
      '<div class="detail-actions">' +
      '<a class="btn-primary" href="#studies">浏览设计研究 ↗</a>' +
      '<a class="btn-ghost" href="#ai">查看 AI 玩法提案</a>' +
      "</div>" +
      "</div>" +
      '<section class="profile-section">' +
      '<div class="section-bar"><h2>教育背景</h2></div>' +
      '<div class="edu-list">' +
      profile.education
        .map((s) => {
          const [mainPart, timePart] = s.split("　");
          return (
            '<div class="edu-card">' +
            "<strong>" +
            esc(mainPart) +
            "</strong>" +
            (timePart ? '<span class="edu-time">' + esc(timePart) + "</span>" : "") +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      "</section>" +
      '<section class="profile-section">' +
      '<div class="section-bar"><h2>核心能力</h2></div>' +
      '<div class="tags skill-tags">' +
      skillChips.map((s) => '<span class="tag">' + esc(s) + "</span>").join("") +
      "</div>" +
      "</section>" +
      '<section class="profile-section">' +
      '<div class="section-bar"><h2>已有 AI 项目</h2><span class="count-pill">' +
      profile.projects.length +
      " 项实践</span></div>" +
      '<div class="project-grid">' +
      profile.projects
        .map(
          ([n, s, u]) =>
            '<div class="project-card">' +
            "<h3>" +
            esc(n) +
            "</h3>" +
            "<p>" +
            esc(s) +
            "</p>" +
            (u
              ? '<a class="btn-inline" href="' +
                esc(u) +
                '" target="_blank" rel="noopener noreferrer">查看项目演示 ↗</a>'
              : "") +
            "</div>"
        )
        .join("") +
      "</div>" +
      "</section>" +
      '<div class="profile-dual">' +
      '<section class="info-card"><h2>叙事创作</h2><p>' +
      esc(profile.writing) +
      "</p></section>" +
      '<section class="info-card"><h2>个人荣誉</h2><p>' +
      esc(profile.award) +
      "</p></section>" +
      "</div>" +
      "</div>"
  );
}

function render() {
  strip?.stop();
  onscroll = null;
  nav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");

  const [page, id] = location.hash.slice(1).split("/");
  const activeKey = page === "resume" ? "about" : page || "home";
  nav.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.hash === "#" + activeKey));

  if (page === "game" && by(id)) detail(by(id));
  else if (page === "archive") archive();
  else if (page === "comparison") compare();
  else if (page === "article" && studies.some((a) => a.id === id)) article(studies.find((a) => a.id === id));
  else if (page === "ai") studiesList(true);
  else if (page === "studies") studiesList(false);
  else if (page === "about" || page === "resume") about();
  else home();

  scrollTo(0, 0);
  previous = page || "home";
}

function route() {
  const next = location.hash.slice(1);
  const id = next.startsWith("game/") ? next.split("/")[1] : shared;
  const transition = (previous === "home" && next.startsWith("game/")) || (previous === "game" && next === "home");
  if (!transition || reduce || !document.startViewTransition) {
    render();
    return;
  }
  shared = id;
  state.auto = false;
  strip?.stop();
  const find = () =>
    main.querySelector(".poster .picture") ||
    [...main.querySelectorAll('.frame[data-id="' + CSS.escape(id) + '"]')]
      .filter((a) => !a.hidden)
      .sort((a, b) => b.style.zIndex - a.style.zIndex)[0]
      ?.querySelector(".picture");

  const old = find();
  if (old) old.style.viewTransitionName = "cover";
  const t = document.startViewTransition(() => {
    render();
    const dest = find();
    if (dest) dest.style.viewTransitionName = "cover";
  });
  t.finished.finally(() =>
    main.querySelectorAll('[style*="view-transition-name"]').forEach((e) => (e.style.viewTransitionName = ""))
  );
}

main.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;

  if (b.dataset.filter) {
    const t = b.dataset.filter;
    if (previous === "comparison") {
      candidate = t;
      compare();
    } else if (previous === "archive") {
      archiveFilter = t;
      render();
    } else {
      filter = t;
      state.pos = 0;
      state.auto = false;
      render();
      main.querySelector(".stage")?.animate([{ opacity: 0.35 }, { opacity: 1 }], reduce ? 0 : 320);
    }
    return;
  }

  if (b.dataset.studyFilter) {
    studyFilter = b.dataset.studyFilter;
    studiesList(false);
    return;
  }

  if (b.dataset.topic) {
    choices = [...studies.find((a) => a.id === b.dataset.topic).gameIds];
    candidate = "全部";
    dimension = 0;
    compare();
    return;
  }

  if (b.dataset.openCompare) {
    const targetTopic = studies.find((a) => a.id === b.dataset.openCompare);
    if (targetTopic) {
      choices = [...targetTopic.gameIds];
      candidate = "全部";
      dimension = 0;
      location.hash = "comparison";
    }
    return;
  }

  if (b.dataset.dim !== undefined) {
    dimension = +b.dataset.dim;
    compare();
    return;
  }

  if (b.dataset.anchor) {
    document.getElementById(b.dataset.anchor)?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }
};

onhashchange = route;
render();
