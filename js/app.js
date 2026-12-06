function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

function findSubject(id) {
  for (const sem of CATALOG.semesters) {
    const subject = sem.subjects.find((item) => item.id === id);
    if (subject) return { sem, subject };
  }
  return null;
}

function chapterById(subject, id) {
  return subject.chapters.find((ch) => ch.id === id);
}

function homeworkById(subject, id) {
  return subject.homework.find((hw) => hw.id === id);
}

function flatChapters(subject) {
  const order = [];
  subject.groups.forEach((group) => {
    group.ids.forEach((id) => {
      const ch = chapterById(subject, id);
      if (ch) order.push(ch);
    });
  });
  return order;
}

async function loadNote(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path);
  return res.text();
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function roman(n) {
  const map = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  return map[n] || String(n);
}

function allSubjects() {
  const list = [];
  CATALOG.semesters.forEach((sem) => {
    sem.subjects.forEach((subject) => list.push({ sem, subject }));
  });
  return list;
}

function storeLoad(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (err) {
    return [];
  }
}

function storeSave(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

const BUILTIN_THREADS = {
  spark: [
    ["05", "08", "变换算子接到 RDD"],
    ["06", "18", "同一份问答语料"],
    ["08", "11", "统计题改成 SQL"],
    ["08", "13", "统计题改成微批次"],
    ["01", "09", "内存迭代为什么变成 RDD"],
    ["09", "10", "调度、宽依赖、缓存"],
    ["11", "12", "DataFrame 到执行计划"],
    ["13", "14", "DStream 与窗口"],
    ["14", "15", "输出模式和 Kafka"],
    ["16", "17", "从分类到推荐"],
    ["16", "18", "特征再交给模型"]
  ],
  co: [
    ["02", "04", "补码加减接到运算器"],
    ["04", "14", "74LS181 对照实验台"],
    ["05", "06", "主存接到 Cache"],
    ["06", "07", "Cache 与虚拟存储器"],
    ["08", "09", "指令格式接到数据通路"],
    ["09", "10", "机器周期接到控制器"],
    ["10", "16", "微程序对照实验"],
    ["11", "12", "总线带宽接到 I/O"],
    ["12", "16", "中断接到模型机"],
    ["13", "14", "寄存器堆接到 ALU"],
    ["14", "15", "运算结果写回与总线"],
    ["15", "16", "双端口取指与执行"]
  ],
  net: [
    ["01", "10", "分层性能接到 TCP"],
    ["03", "04", "成帧接到以太网"],
    ["05", "14", "子网计算接到上机"],
    ["06", "12", "ARP 和 ICMP 接到命令"],
    ["06", "15", "IP 首部接到抓包"],
    ["07", "13", "路由接到路由器配置"],
    ["09", "10", "可靠传输接到 TCP"],
    ["10", "16", "三次握手接到抓包"],
    ["04", "13", "局域网接到 eNSP"],
    ["11", "12", "应用层接到网络命令"]
  ]
};

const BUILTIN_CUES = {
  spark: {
    "02": ["val", "AnyVal"],
    "04": ["List", "下标"],
    "05": ["map", "yield"],
    "07": ["local", "YARN", "Standalone"],
    "08": ["宽依赖", "reduceByKey"],
    "10": ["cache", "persist"],
    "11": ["show", "collect"],
    "12": ["DataFrame", "Dataset"],
    "13": ["DStream"],
    "16": ["K-means"]
  },
  co: {
    "01": ["CPI", "MIPS", "流水线"],
    "02": ["补码", "溢出"],
    "03": ["IEEE754"],
    "05": ["译码"],
    "06": ["局部性", "Cache"],
    "08": ["寻址"],
    "10": ["水平型微指令"],
    "11": ["总线带宽"]
  },
  net: {
    "01": ["分层", "PDU"],
    "02": ["调制", "复用"],
    "03": ["零比特填充", "滑动窗口"],
    "04": ["集线器", "交换机"],
    "05": ["掩码", "子网"],
    "06": ["分片", "ARP"],
    "07": ["RIP", "OSPF"],
    "08": ["IPv6"],
    "10": ["拥塞控制", "三次握手"],
    "11": ["HTTP", "SMTP"],
    "12": ["ipconfig"]
  }
};

function nav(active) {
  const course = qs("course") || qs("id") || "spark";
  const items = [
    ["home", "首页", "index.html"],
    ["course", "科目", "course.html?id=" + course + "&tab=chapters"],
    ["points", "知识点", "course.html?id=" + course + "&tab=points"],
    ["map", "导图", "course.html?id=" + course + "&tab=map"],
    ["papers", "复习卷", "papers.html?course=" + course],
    ["homework", "作业", "homework.html?course=" + course]
  ];
  return (
    '<nav class="nav">' +
    items
      .map(([id, label, href]) => {
        const cls = id === active ? ' class="active"' : "";
        return '<a' + cls + ' href="' + href + '">' + label + "</a>";
      })
      .join("") +
    "</nav>"
  );
}

function seal() {
  const found = findSubject(qs("id") || qs("course") || "");
  const src = found && found.subject.vision ? found.subject.vision : "img/vision-hydro.png";
  return '<img class="vision-seal" src="' + esc(src) + '" alt="">';
}

function shell(active) {
  const oldNav = document.querySelector(".nav");
  if (oldNav) oldNav.remove();
  const finder = document.querySelector(".finder");
  if (finder) finder.remove();
  if (active === "home") return;
  mountFinder(active);
}

function mountFinder(active) {
  const course = qs("id") || qs("course") || "spark";
  const items = [
    ["home", "首页", "index.html"],
    ["course", "章节", "course.html?id=" + course + "&tab=chapters"],
    ["points", "知识点", "course.html?id=" + course + "&tab=points"],
    ["map", "导图", "course.html?id=" + course + "&tab=map"],
    ["papers", "复习卷", "papers.html?course=" + course],
    ["homework", "作业", "homework.html?course=" + course]
  ];
  const archiveLink =
    document.body.dataset.page === "chapter" ? '<a href="#chapter-archive">本章档案</a>' : "";
  const links =
    items
      .map(([id, label, href]) => '<a href="' + href + '"' + (id === active ? ' class="active"' : "") + ">" + label + "</a>")
      .join("") + archiveLink;
  document.body.insertAdjacentHTML(
    "beforeend",
    '<div class="finder"><div class="finder-panel" hidden><div class="finder-nav">' +
      links +
      '</div><input id="finder-q" type="search" placeholder="搜索知识点"><div class="finder-results" id="finder-list"></div></div><button class="paimon" type="button" aria-label="打开菜单"><img src="img/paimon.png" alt=""></button></div>'
  );
  const panel = document.querySelector(".finder-panel");
  document.querySelector(".paimon").addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) document.getElementById("finder-q").focus();
  });
  document.getElementById("finder-q").addEventListener("input", drawFinder);
}

function drawFinder() {
  const found = findSubject(qs("id") || qs("course") || "spark");
  const list = document.getElementById("finder-list");
  if (!found || !list) return;
  const q = (document.getElementById("finder-q").value || "").trim().toLowerCase();
  if (!q) {
    list.innerHTML = "";
    return;
  }
  const rows = allPoints(found.subject)
    .filter((item) => (item.title + " " + (item.note || "")).toLowerCase().indexOf(q) !== -1)
    .slice(0, 8);
  list.innerHTML = rows.length
    ? rows
        .map((item) => {
          const href = item.chapter
            ? "chapter.html?course=" + esc(found.subject.id) + "&ch=" + esc(item.chapter)
            : "course.html?id=" + esc(found.subject.id) + "&tab=points";
          return '<a href="' + href + '"><strong>' + esc(item.title) + "</strong><span>" + esc(item.note || "") + "</span></a>";
        })
        .join("")
    : '<p class="empty">没有匹配的知识点。</p>';
}

function fileHint() {
  if (location.protocol !== "file:") return "";
  return "直接双击打开时浏览器读不了笔记文件。在 study-notes 目录运行 python -m http.server，再用 http://localhost:8000 打开。";
}

function renderHome() {
  const root = document.getElementById("app");
  const open = sessionStorage.getItem("spread") === "open";
  const subjects = allSubjects();
  let board;
  if (!open) {
    const backs = [ -10, -4, 2, 8, 14 ]
      .map((deg, i) => '<button class="tarot open-spread" style="transform: rotate(' + deg + "deg) translate(" + i * 2 + 'px, 0)" type="button" aria-label="展开牌面"><div class="tarot-back"><img src="img/gnosis-heart.png" alt=""></div></button>')
      .join("");
    board =
      '<div class="table-scene"><p class="table-hint">牌面未展开</p><div class="deck">' +
      backs +
      '</div><button class="cloth-btn open-spread" type="button">展开牌面</button></div>';
  } else if (!subjects.length) {
    board = '<div class="table-scene"><p class="table-hint">牌组里还没有科目</p></div>';
  } else {
    const cards = subjects
      .map(({ sem, subject }, i) => {
        return (
          '<a class="tarot" href="course.html?id=' +
          esc(subject.id) +
          '&tab=cover"><div class="tarot-face">' +
          (subject.vision
            ? '<img class="card-vision" src="' + esc(subject.vision) + '" alt="">'
            : '<div class="tarot-num">' + roman(i + 1) + "</div>") +
          '<div class="tarot-art"><img src="' +
          esc(subject.art || "") +
          '" alt=""></div><div class="tarot-name">' +
          esc(subject.title) +
          '</div><div class="tarot-sub">' +
          esc(sem.title) +
          " · " +
          subject.chapters.length +
          " 章</div></div></a>"
        );
      })
      .join("");
    board =
      '<div class="table-scene"><p class="table-hint">点开一张牌</p><div class="spread">' +
      cards +
      '</div><button class="cloth-btn close-spread" type="button">收起牌面</button></div>';
  }
  root.innerHTML = board + (fileHint() ? '<p class="notice">' + esc(fileHint()) + "</p>" : "");
  root.querySelectorAll(".open-spread").forEach((el) => {
    el.addEventListener("click", () => {
      sessionStorage.setItem("spread", "open");
      renderHome();
    });
  });
  const close = root.querySelector(".close-spread");
  if (close) {
    close.addEventListener("click", () => {
      sessionStorage.removeItem("spread");
      renderHome();
    });
  }
  shell("home");
}

function subjectTabs(subject, active) {
  const id = esc(subject.id);
  const tab = (key, label) =>
    '<a href="course.html?id=' + id + "&tab=" + key + '"' + (active === key ? ' class="active"' : "") + ">" + label + "</a>";
  return (
    '<div class="tabs">' +
    tab("chapters", "章节") +
    tab("points", "知识点") +
    tab("map", "导图") +
    '<a href="homework.html?course=' +
    id +
    '">作业</a></div>'
  );
}

function renderCourse() {
  const found = findSubject(qs("id") || "spark");
  const root = document.getElementById("app");
  const tab = qs("tab") || "cover";
  if (!found) {
    root.innerHTML = '<p class="empty">没有这门课。</p>';
    shell("course");
    return;
  }
  const { sem, subject } = found;
  document.querySelector(".wrap").classList.toggle("wide", tab === "map");
  const head =
    seal() +
    '<header class="topbar"><div class="brand"><a href="index.html">' +
    esc(sem.title) +
    "</a><strong>" +
    esc(subject.title) +
    "</strong></div></header>";
  if (tab === "points") {
    root.innerHTML = head + pointsPanel(subject);
    bindPoints(subject);
    shell("points");
    return;
  }
  if (tab === "map") {
    root.innerHTML = head + mapPanel(subject);
    bindThreads(subject);
    shell("map");
    return;
  }
  const links = subject.links
    .map((link) => '<a class="link-pill" href="' + esc(link.href) + '" target="_blank" rel="noopener">' + esc(link.label) + "</a>")
    .join("");
  if (tab !== "chapters") {
    root.innerHTML = head + '<p class="lede">' + esc(subject.summary) + '</p><div class="links">' + links + "</div>";
    shell("cover");
    return;
  }
  const groups = subject.groups
    .map((group) => {
      const cards = group.ids
        .map((id) => {
          const ch = chapterById(subject, id);
          return (
            '<a class="chapter-card" href="chapter.html?course=' +
            esc(subject.id) +
            "&ch=" +
            esc(ch.id) +
            '"><div class="num">' +
            esc(ch.id) +
            '</div><div class="text"><h3>' +
            esc(ch.title) +
            "</h3><p>" +
            esc(ch.blurb) +
            "</p></div></a>"
          );
        })
        .join("");
      return '<section class="group"><h2>' + esc(group.title) + '</h2><div class="chapter-list">' + cards + "</div></section>";
    })
    .join("");
  root.innerHTML =
    head +
    '<p class="lede">' +
    esc(subject.summary) +
    '</p><div class="links">' +
    links +
    "</div>" +
    groups;
  shell("course");
}

function pointKey(id) {
  return "notes-points:" + id;
}

function userPoints(subject) {
  return storeLoad(pointKey(subject.id));
}

function pointsPanel(subject) {
  const options = subject.chapters
    .map((ch) => '<option value="' + esc(ch.id) + '">' + esc(ch.id + " " + ch.title) + "</option>")
    .join("");
  return (
    '<div class="point-tools"><input id="point-q" type="search" placeholder="搜索知识点、章节或你加的笔记"><span></span></div>' +
    '<form class="point-form" id="point-form"><input id="point-title" placeholder="知识点标题" required><textarea id="point-note" rows="2" placeholder="一两句说明"></textarea><select id="point-chapter"><option value="">不关联章节</option>' +
    options +
    '</select><button type="submit">添加</button></form><div class="chapter-list" id="point-list"></div>' +
    '<p class="notice">章节里的知识点来自目录。你添加的保存在这台浏览器里。</p>'
  );
}

function allPoints(subject) {
  const builtin = subject.chapters.map((ch) => ({
    id: "ch-" + ch.id,
    title: ch.title,
    note: ch.blurb,
    chapter: ch.id,
    kind: "章节",
    own: false
  }));
  const own = userPoints(subject).map((item) => Object.assign({ kind: "我的", own: true }, item));
  return builtin.concat(own);
}

function drawPoints(subject) {
  const q = (document.getElementById("point-q").value || "").trim().toLowerCase();
  const list = document.getElementById("point-list");
  const rows = allPoints(subject).filter((item) => {
    const blob = (item.title + " " + item.note + " " + (item.chapter || "")).toLowerCase();
    return !q || blob.indexOf(q) !== -1;
  });
  if (!rows.length) {
    list.innerHTML = '<p class="empty">没有匹配的知识点。</p>';
    return;
  }
  list.innerHTML = rows
    .map((item) => {
      const href = item.chapter
        ? '<a href="chapter.html?course=' + esc(subject.id) + "&ch=" + esc(item.chapter) + '">打开第 ' + esc(item.chapter) + " 章</a>"
        : "";
      const del = item.own ? '<button type="button" data-del="' + esc(item.id) + '">删除</button>' : "";
      return (
        '<article class="chapter-card point-card"><div class="text"><div class="kind">' +
        esc(item.kind) +
        "</div><h3>" +
        esc(item.title) +
        "</h3><p>" +
        esc(item.note || "") +
        "</p>" +
        href +
        " " +
        del +
        "</div></article>"
      );
    })
    .join("");
  list.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = userPoints(subject).filter((item) => item.id !== btn.getAttribute("data-del"));
      storeSave(pointKey(subject.id), next);
      drawPoints(subject);
    });
  });
}

function bindPoints(subject) {
  drawPoints(subject);
  document.getElementById("point-q").addEventListener("input", () => drawPoints(subject));
  document.getElementById("point-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.getElementById("point-title").value.trim();
    if (!title) return;
    const note = document.getElementById("point-note").value.trim();
    const chapter = document.getElementById("point-chapter").value;
    const next = userPoints(subject).concat([{ id: "u-" + Date.now(), title, note, chapter }]);
    storeSave(pointKey(subject.id), next);
    event.target.reset();
    drawPoints(subject);
  });
}

function threadKey(id) {
  return "notes-threads:" + id;
}

function cueKey(id) {
  return "notes-cues:" + id;
}

function extraKey(subjectId, chapterId) {
  return "notes-extra:" + subjectId + ":" + chapterId;
}

function wrongKey(subjectId, chapterId) {
  return "notes-wrong:" + subjectId + ":" + chapterId;
}

function questionKey(subjectId, chapterId) {
  return "notes-question:" + subjectId + ":" + chapterId;
}

function masteryKey(subjectId) {
  return "notes-mastery:" + subjectId;
}

function storeLoadMap(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch (err) {}
  return {};
}

const MASTERY_LEVELS = ["未学习", "学习中", "已掌握", "需复习"];
let redrawWrongList = function () {};

function paperKey(id) {
  return "notes-papers:" + id;
}

function chapterCues(subject, chapterId) {
  const builtin = ((BUILTIN_CUES[subject.id] || {})[chapterId] || []).map((text) => ({ text: text, own: false }));
  const own = storeLoad(cueKey(subject.id))
    .filter((item) => item.chapter === chapterId)
    .map((item) => ({ text: item.text, own: true, id: item.id }));
  return builtin.concat(own);
}

function mapPanel(subject) {
  const options = subject.chapters
    .map((ch) => '<option value="' + esc(ch.id) + '">' + esc(ch.id + " " + ch.title) + "</option>")
    .join("");
  return (
    '<p class="lede">从科目分到章节，再从章节往右接出这一章的提示词。点章节进入笔记。</p><div class="mind-scroll" id="mind"></div>' +
    '<form class="thread-form" id="cue-form"><select id="cue-chapter" required>' +
    options +
    '</select><input id="cue-text" placeholder="这一章的重要知识点或提示词" required><button type="button" id="cue-add">添加到该章后面</button></form><ul class="thread-list" id="cue-list"></ul>'
  );
}

function drawMap(subject) {
  const nodes = [];
  const tree = [];
  const cueNodes = [];
  let y = 36;
  let maxX = 980;
  subject.groups.forEach((group) => {
    const chapters = group.ids.map((id) => chapterById(subject, id)).filter(Boolean);
    const block = Math.max(chapters.length, 1) * 46;
    const gid = "g-" + group.title;
    nodes.push({ id: gid, x: 250, y: y + block / 2 - 16, w: 150, h: 36, label: group.title, kind: "group" });
    chapters.forEach((ch, i) => {
      const chapter = {
        id: ch.id,
        x: 430,
        y: y + i * 46,
        w: 230,
        h: 36,
        label: ch.id + "  " + (ch.title.length > 12 ? ch.title.slice(0, 12) + "…" : ch.title),
        kind: "chapter",
        href: "chapter.html?course=" + subject.id + "&ch=" + ch.id
      };
      nodes.push(chapter);
      tree.push([gid, ch.id]);
      let left = chapter.x + chapter.w;
      chapterCues(subject, ch.id).forEach((item) => {
        const text = item.text;
        const w = Math.max(84, Math.min(168, text.length * 14 + 28));
        const cue = { x: left + 22, y: chapter.y, w: w, h: 36, label: text, kind: "cue", fromX: left };
        cueNodes.push(cue);
        left = cue.x + cue.w;
        maxX = Math.max(maxX, left + 24);
      });
    });
    y += block + 18;
  });
  const root = { id: "root", x: 36, y: Math.max(36, y / 2 - 24), w: 170, h: 48, label: subject.title, kind: "root" };
  nodes.unshift(root);
  subject.groups.forEach((group) => tree.push(["root", "g-" + group.title]));
  const height = Math.max(y + 20, 220);
  const byId = {};
  nodes.forEach((node) => {
    byId[node.id] = node;
  });
  const curve = (a, b) => {
    const y1 = a.y + a.h / 2;
    const y2 = b.y + b.h / 2;
    const x1 = a.x + a.w;
    const x2 = b.x;
    const mid = (x1 + x2) / 2;
    return "M " + x1 + " " + y1 + " C " + mid + " " + y1 + ", " + mid + " " + y2 + ", " + x2 + " " + y2;
  };
  let paths = tree
    .map((pair) => '<path d="' + curve(byId[pair[0]], byId[pair[1]]) + '" fill="none" stroke="#e2c7ae" stroke-width="1.5"/>')
    .join("");
  paths += cueNodes
    .map((cue) => {
      const y1 = cue.y + cue.h / 2;
      return '<path d="M ' + cue.fromX + " " + y1 + " L " + cue.x + " " + y1 + '" fill="none" stroke="#e2b89a" stroke-width="1.5"/>';
    })
    .join("");
  const box = (node) =>
    '<rect width="' +
    node.w +
    '" height="' +
    node.h +
    '" rx="10"></rect><text x="12" y="' +
    (node.h / 2 + 4) +
    '">' +
    esc(node.label) +
    "</text>";
  const shapes = nodes
    .map((node) => {
      const inner = box(node);
      if (node.href) {
        return '<a class="mind-node ' + node.kind + '" href="' + esc(node.href) + '" transform="translate(' + node.x + " " + node.y + ')">' + inner + "</a>";
      }
      return '<g class="mind-node ' + node.kind + '" transform="translate(' + node.x + " " + node.y + ')">' + inner + "</g>";
    })
    .join("");
  const cueShapes = cueNodes
    .map(
      (cue) =>
        '<g class="mind-node cue" transform="translate(' +
        cue.x +
        " " +
        cue.y +
        ')">' +
        box(cue) +
        "</g>"
    )
    .join("");
  document.getElementById("mind").innerHTML =
    '<svg width="' + maxX + '" height="' + height + '" viewBox="0 0 ' + maxX + " " + height + '">' + paths + shapes + cueShapes + "</svg>";
  const cueList = document.getElementById("cue-list");
  const ownCues = storeLoad(cueKey(subject.id));
  cueList.innerHTML = ownCues.length
    ? ownCues
        .map(
          (item) =>
            "<li><span>" +
            esc(item.chapter + "  " + item.text) +
            '</span><button type="button" data-cue="' +
            esc(item.id) +
            '">删除</button></li>'
        )
        .join("")
    : "<li><span>提示词会接在对应章节右边。从复习卷带来的已经在图上，你加的也可以删。</span></li>";
  cueList.querySelectorAll("[data-cue]").forEach((btn) => {
    btn.addEventListener("click", () => {
      storeSave(
        cueKey(subject.id),
        ownCues.filter((item) => item.id !== btn.getAttribute("data-cue"))
      );
      drawMap(subject);
    });
  });
}

function bindThreads(subject) {
  drawMap(subject);
  document.getElementById("cue-add").addEventListener("click", () => {
    const chapter = document.getElementById("cue-chapter").value;
    const text = document.getElementById("cue-text").value.trim();
    if (!chapter || !text) return;
    const next = storeLoad(cueKey(subject.id)).concat([{ id: "c-" + Date.now(), chapter, text }]);
    storeSave(cueKey(subject.id), next);
    document.getElementById("cue-text").value = "";
    drawMap(subject);
  });
}

async function renderChapter() {
  const found = findSubject(qs("course") || "spark");
  const root = document.getElementById("app");
  if (!found) {
    root.innerHTML = '<p class="empty">没有这门课。</p>';
    shell("chapter");
    return;
  }
  const { subject } = found;
  const order = flatChapters(subject);
  const current = chapterById(subject, qs("ch") || order[0].id);
  if (!current) {
    root.innerHTML = '<p class="empty">没有这一章。</p>';
    shell("chapter");
    return;
  }
  const idx = order.findIndex((ch) => ch.id === current.id);
  const prev = idx > 0 ? order[idx - 1] : null;
  const next = idx < order.length - 1 ? order[idx + 1] : null;
  let body;
  try {
    body = renderMarkdown(await loadNote(current.file));
    if (subject.id === "net" || subject.id === "co" || subject.id === "dm") body = withChapterNav(body);
    body = foldKnowledgePoints(body);
  } catch (err) {
    body = '<p class="empty">笔记没有读出来。' + fileHint() + "</p>";
  }
  const pager =
    '<div class="pager">' +
    (prev
      ? '<a href="chapter.html?course=' + subject.id + "&ch=" + prev.id + '"><span>上一章</span>' + prev.title + "</a>"
      : "<span></span>") +
    (next
      ? '<a class="next" href="chapter.html?course=' + subject.id + "&ch=" + next.id + '"><span>下一章</span>' + next.title + "</a>"
      : "<span></span>") +
    "</div>";
  const cues = chapterCues(subject, current.id);
  const cueRow = cues.length
    ? '<div class="cue-row">' + cues.map((item) => "<span>" + esc(item.text) + "</span>").join("") + "</div>"
    : "";
  root.innerHTML =
    seal() +
    '<header class="topbar"><div class="brand"><a href="course.html?id=' +
    subject.id +
    '&tab=cover">' +
    subject.title +
    "</a><strong>第 " +
    current.id +
    " 章</strong></div></header>" +
    cueRow +
    '<article class="article">' +
    body +
    '</article><section class="extras" id="chapter-archive"><h2>本章档案</h2><div class="archive"><div class="archive-tabs"><button type="button" class="active" data-arch="notes">笔记</button><button type="button" data-arch="wrong">错题</button><button type="button" data-arch="ask">疑问</button><button type="button" data-arch="mastery">掌握</button></div>' +
    '<div class="archive-panel" data-panel="notes"><form class="point-form" id="extra-form"><textarea id="extra-text" rows="3" placeholder="补在这一章下面：例子、老师当场说的、自己的易错" required></textarea><button type="button" id="extra-add">添加到本章</button></form><div id="extra-list"></div></div>' +
    '<div class="archive-panel" data-panel="wrong" hidden><div id="wrong-list"></div></div>' +
    '<div class="archive-panel" data-panel="ask" hidden><form class="point-form" id="ask-form"><textarea id="ask-text" rows="3" placeholder="这一章还没想通的问题" required></textarea><button type="button" id="ask-add">记下疑问</button></form><div id="ask-list"></div></div>' +
    '<div class="archive-panel" data-panel="mastery" hidden><p class="archive-lead">这一章目前的掌握程度</p><div class="mastery-row" id="mastery-row"></div></div></div>' +
    '<p class="notice">这些记录只存在这台浏览器里，不会同步到 GitHub。要跟着网站走，再把笔记抄进对应的 Markdown 文件。</p></section>' +
    pager;
  bindArchive(subject, current);
  bindQuizzes(subject, current);
  shell("chapter");
}

async function renderHomework() {
  const found = findSubject(qs("course") || "spark");
  const root = document.getElementById("app");
  if (!found) {
    root.innerHTML = '<p class="empty">没有这门课。</p>';
    shell("homework");
    return;
  }
  const { subject } = found;
  const hwId = qs("hw");
  if (!hwId) {
    const cards = subject.homework
      .map(
        (hw, i) =>
          '<a class="hw-card" href="homework.html?course=' +
          subject.id +
          "&hw=" +
          hw.id +
          '"><div class="num">' +
          String(i + 1).padStart(2, "0") +
          '</div><div class="text"><h3>' +
          hw.title +
          "</h3><p>" +
          hw.blurb +
          "</p></div></a>"
      )
      .join("");
    root.innerHTML =
      seal() +
      '<header class="topbar"><div class="brand">' +
      subject.title +
      '<strong>作业复盘</strong></div></header><p class="lede">按作业或实验写清在考什么、关键信号和怎么核对。这是复习笔记，不是可以直接交的报告。</p><div class="hw-list">' +
      cards +
      "</div>";
    shell("homework");
    return;
  }
  const hw = homeworkById(subject, hwId);
  if (!hw) {
    root.innerHTML = '<p class="empty">没有这份作业。</p>';
    shell("homework");
    return;
  }
  let body;
  try {
    body = renderMarkdown(await loadNote(hw.file));
  } catch (err) {
    body = '<p class="empty">笔记没有读出来。' + fileHint() + "</p>";
  }
  const list = subject.homework;
  const idx = list.findIndex((item) => item.id === hw.id);
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  const pager =
    '<div class="pager">' +
    (prev
      ? '<a href="homework.html?course=' + subject.id + "&hw=" + prev.id + '"><span>上一份</span>' + prev.title + "</a>"
      : '<a href="homework.html?course=' + subject.id + '"><span>返回</span>作业列表</a>') +
    (next
      ? '<a class="next" href="homework.html?course=' + subject.id + "&hw=" + next.id + '"><span>下一份</span>' + next.title + "</a>"
      : "<span></span>") +
    "</div>";
  root.innerHTML =
    seal() +
    '<header class="topbar"><div class="brand"><a href="homework.html?course=' +
    subject.id +
    '">作业复盘</a><strong>' +
    hw.title +
    '</strong></div></header><article class="article">' +
    body +
    "</article>" +
    pager;
  shell("homework");
}

function withChapterNav(html) {
  const links = [];
  let n = 0;
  const body = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (all, inner) => {
    n += 1;
    const id = "sec-" + n;
    const text = inner.replace(/<[^>]+>/g, "");
    links.push('<a href="#' + id + '">' + text + "</a>");
    return '<h2 id="' + id + '">' + inner + "</h2>";
  });
  if (links.length < 2) return html;
  return '<nav class="chapter-toc">' + links.join("") + "</nav>" + body;
}

function foldKnowledgePoints(html) {
  const wrap = document.createElement("div");
  wrap.innerHTML = html;
  const nodes = Array.from(wrap.childNodes);
  const out = document.createElement("div");
  let opened = false;
  let i = 0;
  while (i < nodes.length) {
    const node = nodes[i];
    if (node.nodeType === 1 && node.tagName === "H3") {
      const details = document.createElement("details");
      details.className = "kp";
      if (!opened) {
        details.open = true;
        opened = true;
      }
      const summary = document.createElement("summary");
      summary.innerHTML = node.innerHTML;
      details.appendChild(summary);
      i += 1;
      while (i < nodes.length) {
        const next = nodes[i];
        if (next.nodeType === 1 && (next.tagName === "H2" || next.tagName === "H3")) break;
        details.appendChild(next);
        i += 1;
      }
      out.appendChild(details);
      continue;
    }
    out.appendChild(node);
    i += 1;
  }
  return out.innerHTML;
}

function recordWrong(subject, chapter, item) {
  const key = wrongKey(subject.id, chapter.id);
  const list = storeLoad(key);
  if (!Array.isArray(list)) return;
  if (list.some((row) => row && row.question === item.question)) return;
  list.push({
    id: "w-" + Date.now(),
    question: item.question,
    picked: item.picked,
    answer: item.answer,
    why: item.why,
    at: Date.now()
  });
  storeSave(key, list);
  redrawWrongList();
}

function bindQuizzes(subject, chapter) {
  document.querySelectorAll("#app .quiz").forEach((card) => {
    let picked = "";
    const options = card.querySelectorAll(".quiz-opt");
    options.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (card.classList.contains("quiz-done")) return;
        picked = btn.getAttribute("data-opt") || "";
        options.forEach((item) => item.classList.toggle("picked", item === btn));
      });
    });
    card.querySelector(".quiz-submit").addEventListener("click", () => {
      const result = card.querySelector(".quiz-result");
      if (card.classList.contains("quiz-done")) return;
      if (!picked) {
        result.hidden = false;
        result.className = "quiz-result";
        result.textContent = "先选一个选项。";
        return;
      }
      const answer = card.getAttribute("data-answer") || "";
      const why = card.getAttribute("data-why") || "";
      const question = card.getAttribute("data-question") || "";
      const ok = picked === answer;
      card.classList.add("quiz-done");
      options.forEach((btn) => {
        btn.disabled = true;
        const key = btn.getAttribute("data-opt");
        if (key === answer) btn.classList.add("right");
        if (key === picked && !ok) btn.classList.add("wrong");
      });
      card.querySelector(".quiz-submit").disabled = true;
      result.hidden = false;
      result.className = "quiz-result " + (ok ? "ok" : "bad");
      result.innerHTML = "<p>" + (ok ? "正确。" : "不正确。") + "正确答案是 " + esc(answer) + "。</p><p>" + esc(why) + "</p>";
      if (!ok) recordWrong(subject, chapter, { question: question, picked: picked, answer: answer, why: why });
    });
  });
}

function bindArchive(subject, chapter) {
  const notesKey = extraKey(subject.id, chapter.id);
  const wrongsKey = wrongKey(subject.id, chapter.id);
  const asksKey = questionKey(subject.id, chapter.id);
  const tabs = document.querySelectorAll(".archive-tabs button");
  const panels = document.querySelectorAll(".archive-panel");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-arch");
      tabs.forEach((item) => item.classList.toggle("active", item === btn));
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute("data-panel") !== name;
      });
    });
  });

  const drawNotes = () => {
    const notes = storeLoad(notesKey);
    const list = document.getElementById("extra-list");
    list.innerHTML = notes.length
      ? notes
          .map(
            (item) =>
              '<article class="chapter-card point-card"><div class="text"><p>' +
              esc(item.text) +
              '</p><button type="button" data-extra="' +
              esc(item.id) +
              '">删除</button></div></article>'
          )
          .join("")
      : '<p class="empty">这一章还没有你的笔记。</p>';
    list.querySelectorAll("[data-extra]").forEach((btn) => {
      btn.addEventListener("click", () => {
        storeSave(
          notesKey,
          storeLoad(notesKey).filter((item) => item.id !== btn.getAttribute("data-extra"))
        );
        drawNotes();
      });
    });
  };

  const drawWrong = () => {
    const notes = storeLoad(wrongsKey);
    const list = document.getElementById("wrong-list");
    if (!list) return;
    list.innerHTML = notes.length
      ? notes
          .map(
            (item) =>
              '<article class="chapter-card point-card"><div class="text"><p>' +
              esc(item.question) +
              "</p><p>你的选择：" +
              esc(item.picked) +
              "</p><p>正确答案：" +
              esc(item.answer) +
              "</p><p>" +
              esc(item.why || "") +
              '</p><button type="button" data-wrong="' +
              esc(item.id) +
              '">删除</button></div></article>'
          )
          .join("")
      : '<p class="empty">这一章还没有记下来的错题。</p>';
    list.querySelectorAll("[data-wrong]").forEach((btn) => {
      btn.addEventListener("click", () => {
        storeSave(
          wrongsKey,
          storeLoad(wrongsKey).filter((item) => item.id !== btn.getAttribute("data-wrong"))
        );
        drawWrong();
      });
    });
  };
  redrawWrongList = drawWrong;

  const drawAsks = () => {
    const notes = storeLoad(asksKey);
    const list = document.getElementById("ask-list");
    list.innerHTML = notes.length
      ? notes
          .map(
            (item) =>
              '<article class="chapter-card point-card"><div class="text"><p>' +
              esc(item.text) +
              '</p><button type="button" data-ask="' +
              esc(item.id) +
              '">删除</button></div></article>'
          )
          .join("")
      : '<p class="empty">这一章还没有疑问。</p>';
    list.querySelectorAll("[data-ask]").forEach((btn) => {
      btn.addEventListener("click", () => {
        storeSave(
          asksKey,
          storeLoad(asksKey).filter((item) => item.id !== btn.getAttribute("data-ask"))
        );
        drawAsks();
      });
    });
  };

  const drawMastery = () => {
    const map = storeLoadMap(masteryKey(subject.id));
    const current = map[chapter.id] || "未学习";
    document.getElementById("mastery-row").innerHTML = MASTERY_LEVELS.map(
      (level) =>
        '<button type="button" data-level="' +
        esc(level) +
        '"' +
        (level === current ? ' class="active"' : "") +
        ">" +
        esc(level) +
        "</button>"
    ).join("");
    document.querySelectorAll("#mastery-row button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = storeLoadMap(masteryKey(subject.id));
        next[chapter.id] = btn.getAttribute("data-level");
        storeSave(masteryKey(subject.id), next);
        drawMastery();
      });
    });
  };

  drawNotes();
  drawWrong();
  drawAsks();
  drawMastery();
  document.getElementById("extra-add").addEventListener("click", () => {
    const text = document.getElementById("extra-text").value.trim();
    if (!text) return;
    storeSave(notesKey, storeLoad(notesKey).concat([{ id: "e-" + Date.now(), text }]));
    document.getElementById("extra-text").value = "";
    drawNotes();
  });
  document.getElementById("ask-add").addEventListener("click", () => {
    const text = document.getElementById("ask-text").value.trim();
    if (!text) return;
    storeSave(asksKey, storeLoad(asksKey).concat([{ id: "q-" + Date.now(), text }]));
    document.getElementById("ask-text").value = "";
    drawAsks();
  });
}

function allPapers(subject) {
  const builtin = (subject.papers || []).map((item) => Object.assign({ own: false }, item));
  const linked = {};
  builtin.forEach((item) => {
    if (item.original) linked[item.original] = true;
  });
  const files = (typeof ORIGINALS === "undefined" ? [] : ORIGINALS[subject.id] || [])
    .filter((item) => !linked[item.original])
    .map((item) => Object.assign({ own: false, blurb: "原卷" }, item));
  const own = storeLoad(paperKey(subject.id)).map((item) => Object.assign({ own: true }, item));
  return builtin.concat(files, own);
}

function renderPapers() {
  const found = findSubject(qs("course") || "spark");
  const root = document.getElementById("app");
  if (!found) {
    root.innerHTML = '<p class="empty">没有这门课。</p>';
    shell("papers");
    return;
  }
  const { subject } = found;
  const paperId = qs("paper");
  const papers = allPapers(subject);
  if (!paperId) {
    const cards = papers
      .map(
        (paper, i) =>
          '<a class="hw-card" href="papers.html?course=' +
          subject.id +
          "&paper=" +
          paper.id +
          '"><div class="num">' +
          String(i + 1).padStart(2, "0") +
          '</div><div class="text"><h3>' +
          esc(paper.title) +
          "</h3><p>" +
          esc(paper.blurb || "") +
          "</p></div></a>"
      )
      .join("");
    root.innerHTML =
      seal() +
      '<header class="topbar"><div class="brand">' +
      esc(subject.title) +
      '<strong>复习卷</strong></div></header><p class="lede">每份下面是题型整理，原卷嵌在页面里，也可以新窗口打开。以后的卷子可以加在列表底部。</p><div class="hw-list">' +
      (cards || '<p class="empty">这门课还没有卷子。</p>') +
      '</div><form class="point-form" id="paper-form"><input id="paper-title" placeholder="例如 2026 秋 期末 A 卷" required><input id="paper-term" placeholder="学期，例如 2026-2027-1"><textarea id="paper-body" rows="4" placeholder="题型、分值、你觉得会考的点" required></textarea><button type="button" id="paper-add">加入这门课的复习卷</button></form>';
    document.getElementById("paper-add").addEventListener("click", () => {
      const title = document.getElementById("paper-title").value.trim();
      const term = document.getElementById("paper-term").value.trim();
      const body = document.getElementById("paper-body").value.trim();
      if (!title || !body) return;
      const next = storeLoad(paperKey(subject.id)).concat([
        { id: "u-" + Date.now(), title: title, blurb: term || "自己加的卷子", body: body }
      ]);
      storeSave(paperKey(subject.id), next);
      renderPapers();
    });
    shell("papers");
    return;
  }
  const paper = papers.find((item) => item.id === paperId);
  if (!paper) {
    root.innerHTML = '<p class="empty">没有这份卷子。</p>';
    shell("papers");
    return;
  }
  const view = paper.original
    ? '<p><a class="link-pill" href="' +
      esc(paper.original) +
      '" target="_blank" rel="noopener">新窗口打开原卷</a></p><iframe class="paper-frame" src="' +
      esc(paper.original) +
      '" title="原卷"></iframe>'
    : "";
  const finish = (body) => {
    root.innerHTML =
      seal() +
      '<header class="topbar"><div class="brand"><a href="papers.html?course=' +
      subject.id +
      '">复习卷</a><strong>' +
      esc(paper.title) +
      '</strong></div></header>' +
      view +
      '<article class="article">' +
      body +
      "</article>";
    shell("papers");
  };
  if (paper.file) {
    loadNote(paper.file)
      .then((text) => finish(renderMarkdown(text)))
      .catch(() => finish('<p class="empty">笔记没有读出来。' + fileHint() + "</p>"));
    return;
  }
  finish("<p>" + esc(paper.body || "").replace(/\n/g, "</p><p>") + "</p>");
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "home") renderHome();
  if (page === "course") renderCourse();
  if (page === "chapter") renderChapter();
  if (page === "homework") renderHomework();
  if (page === "papers") renderPapers();
});
