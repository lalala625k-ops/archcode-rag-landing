const i18n = {
  en: {
    htmlLang: "en",
    homeTitle: "Miles Zhang — Selected work",
    detailSuffix: " — Miles Zhang",
    skipLink: "Skip to work",
    brand: "Miles Zhang",
    introLines: ["Independent developer & designer.", "Based in Shanghai.", "I create, build and think."],
    otherLink: "Community",
    aboutLink: "About",
    menuLink: "Menu",
    menuClose: "Close",
    homeLabel: "Home",
    langToggle: "中文",
    langToggleAria: "Switch language to Chinese",
    footerIntroLines: ["Independent development,", "design & 0→1 delivery.", "Based in Shanghai, China."],
    notesLink: "all_work",
    footerCreditLines: ["Miles Zhang", "Shanghai, China"],
    collageAria: "Selected work",
    notesAria: "All work gallery",
    indexAria: "Work index",
    entries: {
      about: { name: "About me", kind: "Profile & Skills" },
      dropit: { name: "Dev Dropit", kind: "Desktop App" },
      accuracy: { name: "Dev Accuracy", kind: "AI Web App" },
      debug: { name: "Dev Debug", kind: "Web Tool" },
      drive: {
        name: "Drive Project",
        kind: "0→1 Delivery",
        copy: ["End-to-end 0→1 project ownership, coordination and delivery."],
      },
      community: {
        name: "Run Community",
        kind: "Media & Open Source",
        copy: ["Product videos, audience interaction and GitHub open-source work."],
        linkLabel: "Explore ArchCode RAG ↗",
      },
    },
  },
  zh: {
    htmlLang: "zh-CN",
    homeTitle: "张 — 作品集",
    detailSuffix: " — 张",
    skipLink: "跳至作品",
    brand: "Miles Zhang",
    introLines: ["独立开发者和设计师。", "现居上海。", "我创造、建造与思考。"],
    otherLink: "社区",
    aboutLink: "关于",
    menuLink: "菜单",
    menuClose: "关闭",
    homeLabel: "首页",
    langToggle: "EN",
    langToggleAria: "Switch language to English",
    footerIntroLines: ["独立开发、设计与", "从零到一项目落地。", "现居中国上海。"],
    notesLink: "全部作品",
    footerCreditLines: ["张", "中国，上海"],
    collageAria: "精选作品",
    notesAria: "全部作品画廊",
    indexAria: "作品目录",
    entries: {
      about: { name: "关于我", kind: "简介与技能" },
      dropit: { name: "开发 · Dropit", kind: "桌面软件" },
      accuracy: { name: "开发 · Accuracy", kind: "AI 网页应用" },
      debug: { name: "开发 · Debug", kind: "网页工具" },
      drive: {
        name: "推进 · 项目",
        kind: "全流程落地",
        copy: ["从零到一的全流程项目统筹、跨方协调与落地交付。"],
      },
      community: {
        name: "运营 · 社区",
        kind: "传播与开源",
        copy: ["多平台视频推广、粉丝互动与 GitHub 开源实践。"],
        linkLabel: "体验 ArchCode RAG ↗",
      },
    },
  },
};

const work = [
  { id: "about", blurRange: [.17, .38] },
  { id: "dropit", blurRange: [.18, .35], phoneRange: [0, .39] },
  { id: "accuracy", blurRange: [.13, .42] },
  { id: "debug", blurRange: [0, .46], phoneRange: [0, .42] },
  { id: "drive", blurRange: [0, .36] },
  { id: "community", blurRange: [0, .33], phoneRange: [0, .29], linkHref: "../" },
].map((entry, index) => ({ ...entry, number: String(index + 1).padStart(2, "0") }));

const find = (selector) => document.querySelector(selector);
const site = find(".site");
const stage = find(".stage");
const field = find(".field");
const collage = find(".collage");
const index = find(".work-index");
const detail = find(".detail");
const notes = find(".notes");
const notesLink = find(".notes-link");
const about = find(".about");
const menu = find(".menu");
const langToggle = find(".lang-toggle");
const desktop = matchMedia("(min-width: 1001px)");
const phone = matchMedia("(max-width: 750px)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const entryById = new Map(work.map((entry) => [entry.id, entry]));

let lang = (() => {
  try {
    const saved = localStorage.getItem("miles-lang");
    if (saved === "en" || saved === "zh") return saved;
  } catch {}
  return "en";
})();
let page = "home";
let galleryOpen = false;
let pointerLink = null;
let focusLink = null;
let pressAnimation;
let pressedTile;
let navigation = 0;
let mobileScroll = 0;
let scrollFrame = 0;

function t() {
  return i18n[lang];
}

function entryCopy(entry) {
  return t().entries[entry.id];
}

function setLines(node, lines) {
  node.textContent = "";
  lines.forEach((line, idx) => {
    if (idx > 0) node.append(document.createElement("br"));
    node.append(document.createTextNode(line));
  });
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function linkTo(destination, className, label) {
  const link = element("a", className, label);
  link.href = destination === "home" ? "#" : "#" + destination;
  link.dataset.destination = destination;
  if (destination === "about") link.setAttribute("aria-haspopup", "dialog");
  return link;
}

function artwork(id) {
  const art = document.getElementById("cover-" + id).content.cloneNode(true);
  art.firstElementChild.setAttribute("aria-hidden", "true");
  return art;
}

function buildTile(entry) {
  const copy = entryCopy(entry);
  const link = linkTo(entry.id, "tile");
  link.setAttribute("aria-label", copy.name);
  const drift = element("span", "tile-drift");
  const pose = element("span", "tile-pose");
  const caption = element("span", "tile-label");
  const kind = element("span", "tile-kind", copy.kind);
  caption.append(element("span", "tile-number", "{" + entry.number + "}"), element("span", "tile-name", copy.name), kind);
  const picture = element("span", "tile-picture");
  picture.append(artwork(entry.id));
  pose.append(caption, picture);
  drift.append(pose);
  link.append(drift);
  return link;
}

function buildIndexEntry(entry) {
  const copy = entryCopy(entry);
  const link = linkTo(entry.id, "index-link");
  const number = element("span", "index-number", "{" + entry.number + "}");
  number.setAttribute("aria-hidden", "true");
  const kind = element("span", "index-kind", copy.kind);
  link.append(element("span", "index-name", copy.name), number, kind);
  return link;
}

collage.append(...work.map(buildTile));
index.append(...work.map(buildIndexEntry));
find(".menu-index").append(linkTo("home", "", t().homeLabel), ...work.map((entry) => linkTo(entry.id, "", entryCopy(entry).name)));

for (const id of ["about", "community", "debug", "drive", "accuracy"]) {
  const entry = entryById.get(id);
  const link = linkTo(id, "note");
  const figure = element("figure");
  figure.append(artwork(id), element("figcaption", "", entryCopy(entry).name));
  link.append(figure);
  notes.append(link);
}

const tiles = [...collage.children];
const indexLinks = [...index.children];
const menuLinks = [...find(".menu-index").children];
const noteLinks = [...notes.children];

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = dict.htmlLang;
  find(".skip-link").textContent = dict.skipLink;
  find(".brand").textContent = dict.brand;
  setLines(find(".intro"), dict.introLines);
  setLines(find(".mobile-intro"), dict.introLines);
  find(".other-link").textContent = dict.otherLink;
  find(".about-link").textContent = dict.aboutLink;
  find(".menu-link").textContent = dict.menuLink;
  find(".menu-close").textContent = dict.menuClose;
  langToggle.textContent = dict.langToggle;
  langToggle.setAttribute("aria-label", dict.langToggleAria);
  setLines(find(".footer-intro"), dict.footerIntroLines);
  notesLink.textContent = dict.notesLink;
  setLines(find(".footer-credit"), dict.footerCreditLines);
  collage.setAttribute("aria-label", dict.collageAria);
  notes.setAttribute("aria-label", dict.notesAria);
  index.setAttribute("aria-label", dict.indexAria);

  for (const tile of tiles) {
    const copy = dict.entries[tile.dataset.destination];
    tile.setAttribute("aria-label", copy.name);
    tile.querySelector(".tile-name").textContent = copy.name;
    tile.querySelector(".tile-kind").textContent = copy.kind;
  }
  for (const link of indexLinks) {
    const copy = dict.entries[link.dataset.destination];
    link.querySelector(".index-name").textContent = copy.name;
    link.querySelector(".index-kind").textContent = copy.kind;
  }
  for (const link of menuLinks) {
    const dest = link.dataset.destination;
    link.textContent = dest === "home" ? dict.homeLabel : dict.entries[dest].name;
  }
  for (const link of noteLinks) {
    const copy = dict.entries[link.dataset.destination];
    link.querySelector("figcaption").textContent = copy.name;
  }

  const activeEntry = entryById.get(page);
  document.title = activeEntry ? entryCopy(activeEntry).name + dict.detailSuffix : dict.homeTitle;
  if (activeEntry) paintDetail(activeEntry);
}

langToggle.addEventListener("click", () => {
  lang = lang === "en" ? "zh" : "en";
  try { localStorage.setItem("miles-lang", lang); } catch {}
  applyLanguage();
});

function updateFocus() {
  const active = about.open || galleryOpen ? null : (pointerLink ?? focusLink)?.dataset.destination;
  site.classList.toggle("has-focus", Boolean(active));
  for (const link of [...tiles, ...indexLinks]) {
    link.classList.toggle("is-active", link.dataset.destination === active);
  }
}

for (const link of [...tiles, ...indexLinks]) {
  link.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch" || !desktop.matches) return;
    pointerLink = link;
    updateFocus();
  });
  link.addEventListener("pointerleave", () => {
    if (pointerLink === link) pointerLink = null;
    updateFocus();
  });
  link.addEventListener("focus", () => {
    if (link.matches(":focus-visible") && desktop.matches) focusLink = link;
    updateFocus();
  });
  link.addEventListener("blur", () => {
    if (focusLink === link) focusLink = null;
    updateFocus();
  });
}

function wobble(target, direction = 1, wide = false) {
  if (reducedMotion.matches) return null;
  const frames = [0, 1, -.46, .19, 0].map((strength, index) => ({
    offset: [0, .22, .52, .76, 1][index],
    transform: `perspective(1000px) rotateX(${-strength * (wide ? 8 : 10)}deg) rotateY(${direction * strength * (wide ? 7 : 12)}deg) rotateZ(${-direction * strength * 1.5}deg) scale(${1 - Math.abs(strength) * .023})`,
    easing: "ease-out",
  }));
  return target.animate(frames, { duration: wide ? 660 : 440 });
}

function cancelPress() {
  pressAnimation?.cancel();
  pressedTile?.classList.remove("is-pressed");
  pressAnimation = null;
  pressedTile = null;
}

function paintDetail(entry) {
  const copyData = entryCopy(entry);
  const title = element("h1", "detail-title", copyData.name);
  title.tabIndex = -1;
  const main = element("div", "detail-main");
  const copy = element("div", "detail-copy");
  copy.append(...(copyData.copy ?? [copyData.kind + " · " + t().brand]).map((line) => element("p", "", line)));
  if (entry.linkHref && copyData.linkLabel) {
    const link = element("a", "", copyData.linkLabel);
    link.href = entry.linkHref;
    copy.append(link);
  }
  const plate = element("figure", "detail-plate");
  plate.dataset.cover = entry.id;
  plate.append(artwork(entry.id));
  main.append(copy, plate);

  const next = work[(work.indexOf(entry) + 1) % work.length];
  const nextLink = linkTo(next.id, "detail-more");
  nextLink.append(artwork(next.id), element("span", "", entryCopy(next).name + " ↗"));
  detail.replaceChildren(title, main, nextLink);
}

function setGallery(open) {
  galleryOpen = open;
  notes.hidden = !open;
  collage.hidden = open;
  site.classList.toggle("is-notes", open);
  index.inert = open;
  notesLink.setAttribute("aria-expanded", String(open));
  if (open) {
    wobble(notes, -1, true);
    wobble(notesLink, -1, false);
  }
  updateFocus();
}

function showPage(destination, moveFocus = false) {
  const entry = entryById.get(destination);
  if (destination === "about") {
    if (menu.open) menu.close();
    if (!about.open) {
      about.showModal();
      site.classList.add("is-about");
      updateFocus();
      wobble(page === "home" ? (galleryOpen ? notes : collage) : detail, 1, true);
    }
    return;
  }

  if (about.open) about.close();
  if (menu.open) menu.close();
  const previous = page;
  page = entry?.id ?? "home";
  if (previous === page && !galleryOpen) return;

  if (previous === "home" && page !== "home" && !desktop.matches) mobileScroll = scrollY;
  setGallery(false);
  field.hidden = Boolean(entry);
  detail.hidden = !entry;
  site.classList.toggle("is-detail", Boolean(entry));
  for (const link of indexLinks) {
    if (link.dataset.destination === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  document.title = entry ? entryCopy(entry).name + t().detailSuffix : t().homeTitle;
  if (entry) {
    paintDetail(entry);
    detail.scrollTop = 0;
    window.scrollTo(0, 0);
    if (!reducedMotion.matches) {
      find(".detail-plate").animate([
        { opacity: .3, transform: "scale(.975)", filter: "blur(12px)" },
        { opacity: 1, transform: "scale(1)", filter: "blur(0)" },
      ], { duration: 380, easing: "cubic-bezier(.22,.75,.28,1)" });
    }
  } else if (previous !== "home") {
    window.scrollTo(0, desktop.matches ? 0 : mobileScroll);
    queueMobileBlur();
  }
  if (moveFocus) (entry ? find(".detail-title") : find(".brand")).focus({ preventScroll: true });
}

function go(destination, { replace = false, moveFocus = true } = {}) {
  const hash = destination === "home" ? "" : "#" + destination;
  if (location.hash !== hash) {
    history[replace ? "replaceState" : "pushState"](
      { aboutReturn: destination === "about" ? page : null },
      "",
      hash || location.pathname + location.search,
    );
  }
  showPage(destination, moveFocus);
}

function closeAbout() {
  if (history.state?.aboutReturn) history.back();
  else go(page, { replace: true, moveFocus: false });
}

about.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeAbout();
});
about.addEventListener("click", (event) => {
  if (event.target === about || event.target.closest(".about-close")) closeAbout();
});
about.addEventListener("close", () => {
  site.classList.remove("is-about");
  updateFocus();
});
find(".menu-link").addEventListener("click", () => menu.showModal());
find(".menu-close").addEventListener("click", () => menu.close());
notesLink.addEventListener("click", () => setGallery(!galleryOpen));
find(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  stage.focus();
});

document.addEventListener("click", async (event) => {
  const link = event.target.closest("a[data-destination]");
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const destination = link.dataset.destination;
  const request = ++navigation;
  cancelPress();

  const tile = page === "home" && !galleryOpen ? tiles.find((item) => item.dataset.destination === destination) : null;
  if (tile && destination !== "about" && !menu.open && !reducedMotion.matches) {
    pressedTile = tile;
    tile.classList.add("is-pressed");
    pressAnimation = wobble(tile.querySelector(".tile-pose > .tile-picture"), work.indexOf(entryById.get(destination)) % 2 ? -1 : 1);
    await pressAnimation.finished.catch(() => {});
  }
  if (request !== navigation) return;
  cancelPress();
  focusLink = null;
  pointerLink = null;
  updateFocus();
  go(destination);
});

function followLocation() {
  ++navigation;
  cancelPress();
  showPage(location.hash.slice(1) || "home");
}

function updateMobileBlur() {
  scrollFrame = 0;
  if (desktop.matches || reducedMotion.matches || page !== "home") return;
  for (const tile of tiles) {
    const entry = entryById.get(tile.dataset.destination);
    const [start, end] = (phone.matches && entry.phoneRange) || entry.blurRange;
    const { top, height } = tile.getBoundingClientRect();
    const cover = (innerHeight - top) / (innerHeight + height);
    const progress = Math.max(0, Math.min(1, (cover - start) / (end - start)));
    tile.style.setProperty("--view-blur", (50 * (1 - progress)).toFixed(2) + "px");
  }
}

function queueMobileBlur() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateMobileBlur);
}

function setTilt(x, y) {
  site.style.setProperty("--tilt-x", x.toFixed(2) + "deg");
  site.style.setProperty("--tilt-y", y.toFixed(2) + "deg");
}

window.addEventListener("pointermove", (event) => {
  if (!desktop.matches || reducedMotion.matches || page !== "home" || event.pointerType === "touch") return;
  const x = (event.clientX / site.clientWidth - .44) / .265;
  const y = (event.clientY / site.clientHeight - .5) / .36;
  const overNotesLink = Boolean(event.target?.closest?.(".notes-link"));
  if (!overNotesLink && !galleryOpen && (Math.abs(x) > 1 || Math.abs(y) > 1)) {
    setTilt(0, 0);
  } else {
    const cx = Math.max(-1, Math.min(1, x));
    const cy = Math.max(-1, Math.min(1, y));
    setTilt(-cy * 9, cx * 9);
  }
}, { passive: true });
document.documentElement.addEventListener("pointerleave", () => setTilt(0, 0));

window.addEventListener("hashchange", followLocation);
window.addEventListener("popstate", followLocation);
window.addEventListener("scroll", queueMobileBlur, { passive: true });
window.addEventListener("resize", queueMobileBlur, { passive: true });
desktop.addEventListener("change", () => {
  if (menu.open) menu.close();
  pointerLink = null;
  focusLink = null;
  updateFocus();
  if (!desktop.matches && galleryOpen) setGallery(false);
  queueMobileBlur();
});
reducedMotion.addEventListener("change", queueMobileBlur);
applyLanguage();
followLocation();
queueMobileBlur();
