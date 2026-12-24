const stops = [1.70, 1.70, 1.70, 3.76, 5.64, 7.35, 9.80, 11.70];
const headings = ["提出问题", "提出问题", "检索与回答", "检索与回答", "核对原文", "核对原文"];
const durations = [650, 660, 740, 560, 630, 500, 610, 460];
const firstCardStep = 2;
const clamp = value => Math.max(0, Math.min(1, value));
const range = (value, start, end) => clamp((value - start) / (end - start));
const mix = (start, end, progress) => start + (end - start) * progress;
const soften = value => value * value * (3 - 2 * value);

export function setupSequence() {
  const sequence = document.querySelector(".sequence");
  const screen = sequence.querySelector(".sequence-screen");
  const anchor = sequence.querySelector(".sequence-anchor");
  const hero = sequence.querySelector(".hero");
  const forest = hero.querySelector(".hero-art");
  const demo = sequence.querySelector(".sequence-demo");
  const frame = demo.querySelector(".demo-frame");
  const card = sequence.querySelector(".bridge-card");
  const title = demo.querySelector(".demo-title");
  const log = [...demo.querySelectorAll(".demo-log li")];
  const seek = demo.querySelector(".demo-seek");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let player;
  let opening;
  let current = 0;
  let visual = 0;
  let transition = 0;
  let scrollFrame = 0;
  let lastWheel = -Infinity;
  let lastCommit = -Infinity;
  let wheelDirection = 0;
  let wheelTravel = 0;
  let consumed = false;
  const queuedSteps = [];

  const stepDistance = () => anchor.offsetTop / firstCardStep;
  const lastStop = () => stepDistance() * (stops.length - 1);

  function draw(position) {
    visual = position;
    const travel = clamp(position);
    const growth = clamp(position - 1);
    const visible = position >= firstCardStep;
    screen.classList.toggle("is-morphing", position > 0 && !visible);
    screen.classList.toggle("is-showing-demo", visible);
    hero.inert = position > 0;
    demo.inert = !visible;
    if (!visible) {
      const root = forest.querySelector('[data-tone="handoff"]');
      const size = root.firstElementChild.offsetWidth;
      const stageX = root.offsetLeft;
      const stageY = root.offsetTop;
      const left = opening.left;
      const bottom = opening.top + opening.height;
      const growBox = soften(range(growth, 0, .88));
      const width = mix(size, opening.width, growBox);
      const height = mix(size, opening.height, growBox);
      const tint = soften(range(growth, .10, .88));
      hero.style.setProperty("--title-visibility", 1 - range(travel, .18, .96));
      hero.style.setProperty("--grid-visibility", 1 - range(growth, .05, .88));
      Object.assign(card.style, {
        left: mix(stageX - size / 2, left, travel) + "px",
        top: mix(stageY + size / 2, bottom, travel) - height + "px",
        width: width + "px",
        height: height + "px",
        opacity: 1 - range(growth, .90, 1),
        backgroundColor: "rgb(" + opening.color.map((channel, i) => Math.round(mix(opening.fromColor[i], channel, tint))).join(", ") + ")",
      });
    }
    demo.style.setProperty("--demo-visibility", range(growth, .42, .9));
    const before = Math.min(stops.length - 2, Math.floor(position));
    const time = mix(stops[before], stops[before + 1], position - before);
    player.render(time, growth < .9);
  }

  function renderText(step, staticView = false) {
    const logStep = Math.max(1, step - firstCardStep + 1);
    if (title.textContent !== headings[logStep - 1]) {
      title.textContent = headings[logStep - 1];
      if (!staticView) title.animate(
        [{ transform: "translateY(.22em)", opacity: .2 }, { transform: "translateY(0)", opacity: 1 }],
        { duration: 260, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    }
    log.forEach((row, index) => {
      const show = index < logStep;
      const entering = show && row.hidden && !staticView;
      row.hidden = !show;
      if (entering) {
        row.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
          { duration: 260, easing: "steps(18, end)" });
      }
      if (index === logStep - 1) row.setAttribute("aria-current", "step");
      else row.removeAttribute("aria-current");
    });
    seek.value = logStep;
    seek.setAttribute("aria-valuetext", log[logStep - 1].textContent.trim());
  }

  function select(step, immediate = false) {
    if (step === current && !immediate) return;
    current = step;
    sequence.dataset.step = step;
    cancelAnimationFrame(transition);
    renderText(step, immediate);
    if (immediate) {
      draw(step);
      return;
    }
    const from = visual;
    const start = performance.now();
    const duration = durations[step];
    function animate(now) {
      const progress = clamp((now - start) / duration);
      draw(mix(from, step, soften(progress)));
      if (progress < 1) transition = requestAnimationFrame(animate);
      else {
        transition = 0;
        const next = queuedSteps.shift();
        if (next !== undefined) goTo(next, true);
      }
    }
    transition = requestAnimationFrame(animate);
  }

  function goTo(step, fromQueue = false) {
    if (!fromQueue) queuedSteps.length = 0;
    select(step);
    window.scrollTo({ top: stepDistance() * step, behavior: "instant" });
  }

  function readScroll() {
    scrollFrame = 0;
    if (!player || reduced.matches) return;
    const step = Math.round(Math.max(0, Math.min(stops.length - 1, scrollY / stepDistance())));
    if (step !== current) {
      queuedSteps.length = 0;
      select(step);
    }
  }

  function measure() {
    if (!player) return;
    queuedSteps.length = 0;
    opening = player.openingBox();
    const frameBox = frame.getBoundingClientRect();
    const screenBox = screen.getBoundingClientRect();
    opening.left += frameBox.left - screenBox.left + frame.clientLeft;
    opening.top += frameBox.top - screenBox.top + frame.clientTop;
    opening.fromColor = getComputedStyle(forest).getPropertyValue("--forest-node").trim()
      .slice(1).match(/../g).map(value => parseInt(value, 16));
    if (reduced.matches) {
      cancelAnimationFrame(transition);
      transition = 0;
      screen.classList.remove("is-morphing", "is-showing-demo");
      hero.inert = demo.inert = false;
      player.render(stops.at(-1));
      renderText(stops.length - 1, true);
    } else {
      select(Math.round(Math.min(stops.length - 1, Math.max(0, scrollY / stepDistance()))), true);
    }
  }

  window.addEventListener("wheel", event => {
    if (!player || reduced.matches || event.ctrlKey || event.shiftKey || event.defaultPrevented ||
        document.querySelector(".about-dialog[open]") || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const direction = Math.sign(event.deltaY);
    const now = performance.now();
    const reversed = direction !== wheelDirection;
    const fresh = now - lastWheel > 120 || reversed;
    if (fresh) {
      consumed = false;
      wheelTravel = 0;
    }
    wheelDirection = direction;
    lastWheel = now;
    const next = (reversed ? current : queuedSteps.at(-1) ?? current) + direction;
    if (scrollY > lastStop() + 2 || next < 0 || next >= stops.length) {
      if (!fresh && consumed) event.preventDefault();
      return;
    }
    event.preventDefault();
    wheelTravel += Math.abs(event.deltaY);
    const notch = event.deltaMode !== 0 || (Number.isInteger(event.deltaY) && Math.abs(event.deltaY) >= 80);
    if ((consumed && (!notch || now - lastCommit < 155)) || (!notch && wheelTravel < 45)) return;
    consumed = true;
    lastCommit = now;
    if (transition && direction === Math.sign(current - visual)) queuedSteps.push(next);
    else goTo(next);
  }, { passive: false });

  window.addEventListener("keydown", event => {
    const direction = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key];
    if (!player || reduced.matches || !direction || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || document.querySelector(".about-dialog[open]") ||
        (event.target instanceof Element && event.target.closest("input, [role=scrollbar]")) ||
        scrollY > lastStop() + 2) return;
    const next = current + direction;
    if (next < 0 || next >= stops.length) return;
    event.preventDefault();
    goTo(next);
  });

  seek.addEventListener("input", () => goTo(seek.valueAsNumber + firstCardStep - 1));
  window.addEventListener("scroll", () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(readScroll);
  }, { passive: true });

  function connect() {
    const child = frame.contentWindow;
    child.__ready?.then(() => {
      player = child.portfolioDemo;
      if (!player) return;
      const atAnchor = location.hash === "#archcode" && Math.abs(anchor.getBoundingClientRect().top) < 2;
      sequence.classList.add("is-connected");
      if (atAnchor) anchor.scrollIntoView({ behavior: "instant" });
      measure();
    });
  }

  frame.addEventListener("load", connect);
  if (frame.contentWindow?.portfolioDemo) connect();
  new ResizeObserver(measure).observe(frame);
  reduced.addEventListener("change", measure);
}
