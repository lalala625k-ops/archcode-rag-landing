import { setupForest } from "./forest.js";
import { setupSequence } from "./sequence.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function revealTitle() {
  let index = 0;
  for (const line of document.querySelectorAll("[data-reveal]")) {
    const words = line.textContent.split(" ");
    const elements = words.map((word) => {
      const group = document.createElement("span");
      group.className = "reveal-word";
      for (const letter of word) {
        const mask = document.createElement("span");
        const glyph = document.createElement("span");
        mask.className = "reveal-mask";
        glyph.className = "reveal-char";
        glyph.style.setProperty("--letter", index++);
        glyph.textContent = letter;
        mask.append(glyph);
        group.append(mask);
      }
      return group;
    });
    line.replaceChildren(...elements.flatMap((word, i) => {
      if (!i) return [word];
      const space = document.createElement("span");
      space.className = "reveal-space";
      space.textContent = " ";
      return [space, word];
    }));
  }
}

function setupNavigation() {
  const hero = document.querySelector(".hero");
  const header = document.querySelector(".top-bar");
  const ruler = document.querySelector(".scroll-ruler");
  const track = ruler.querySelector(".ruler-ticks");
  const ticks = Array.from({ length: 74 }, () => {
    const tick = document.createElement("span");
    tick.className = "ruler-tick";
    return tick;
  });
  track.append(...ticks);
  ruler.classList.add("is-ready");

  let frame = 0;
  let lastScroll = 0;
  let index = -1;
  let hover = -10;
  let drag;
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);

  function renderTicks() {
    ticks.forEach((tick, i) => {
      const rest = i === index ? .92 : i % 6 === 0 ? .43 : .22;
      const distance = (i - hover) / 2.7;
      const wave = reducedMotion.matches ? 0 : Math.exp(-distance * distance) * .67;
      tick.style.setProperty("--tick-length", Math.min(1, rest + wave).toFixed(3));
      tick.classList.toggle("is-current", i === index);
    });
  }

  function updateScroll() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const amount = maxScroll();
    const progress = amount ? Math.min(y / amount, 1) : 0;
    const next = Math.round(progress * (ticks.length - 1));
    ruler.setAttribute("aria-valuenow", Math.round(progress * 100));
    if (index !== next) {
      index = next;
      renderTicks();
    }
    if (y < 36 || y < lastScroll - 1) header.classList.remove("is-compact");
    if (y > hero.offsetHeight * .32 && y > lastScroll + 1) header.classList.add("is-compact");
    lastScroll = y;
  }

  function onScroll() {
    if (!frame) frame = requestAnimationFrame(updateScroll);
  }

  function progressAt(clientY) {
    const { top, height } = track.getBoundingClientRect();
    const halfTick = height / ticks.length / 2;
    return Math.min(1, Math.max(0, (clientY - top - halfTick) / (height - 2 * halfTick)));
  }

  function scrollToY(top, immediate = false) {
    window.scrollTo({ top, behavior: immediate || reducedMotion.matches ? "instant" : "smooth" });
  }

  ruler.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    drag = { id: event.pointerId, startY: event.clientY, moved: false };
    ruler.setPointerCapture(event.pointerId);
  });
  ruler.addEventListener("pointermove", (event) => {
    const progress = progressAt(event.clientY);
    hover = progress * (ticks.length - 1);
    if (drag?.id === event.pointerId) {
      drag.moved ||= Math.abs(event.clientY - drag.startY) > 3;
      if (drag.moved) scrollToY(progress * maxScroll(), true);
    }
    renderTicks();
  });
  ruler.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    scrollToY(progressAt(event.clientY) * maxScroll(), drag.moved);
    drag = undefined;
  });
  ruler.addEventListener("lostpointercapture", () => {
    drag = undefined;
    if (!ruler.matches(":hover")) {
      hover = -10;
      renderTicks();
    }
  });
  ruler.addEventListener("pointerleave", () => {
    if (drag) return;
    hover = -10;
    renderTicks();
  });
  ruler.addEventListener("keydown", (event) => {
    const stops = {
      ArrowDown: scrollY + 48,
      ArrowUp: scrollY - 48,
      PageDown: scrollY + innerHeight * .9,
      PageUp: scrollY - innerHeight * .9,
      Home: 0,
      End: maxScroll(),
    };
    if (!Object.hasOwn(stops, event.key)) return;
    event.preventDefault();
    scrollToY(stops[event.key]);
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  new ResizeObserver(onScroll).observe(document.querySelector("main"));
  reducedMotion.addEventListener("change", () => {
    renderTicks();
    onScroll();
  });
  updateScroll();
}

function setupAboutDialog() {
  const trigger = document.querySelector("#about-trigger");
  const dialog = document.querySelector("#about-dialog");
  trigger.addEventListener("click", () => dialog.showModal());
  dialog.querySelector("a").addEventListener("click", () => dialog.close());

  if (!("closedBy" in dialog)) {
    const outside = (event) => {
      if (event.target !== dialog) return false;
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom;
    };
    let startedOutside;
    dialog.addEventListener("pointerdown", (event) => {
      startedOutside = outside(event);
    });
    dialog.addEventListener("pointercancel", () => { startedOutside = false; });
    dialog.addEventListener("pointerup", (event) => {
      if (startedOutside && outside(event)) dialog.close();
      startedOutside = false;
    });
  }
}

revealTitle();
setupForest();
setupSequence();
setupNavigation();
setupAboutDialog();
