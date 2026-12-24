const desktop = {
  columns: 13, rows: 9,
  branches: [
    [[6,4],[5,3],[4,2],[3,1],[2,0]],
    [[4,2],[3,2],[2,1],[1,1]],
    [[6,4],[5,4],[4,4],[3,4],[2,3],[1,3],[0,2]],
    [[3,4],[2,5],[1,5],[0,5]],
    [[6,4],[5,5],[4,6],[3,7],[2,8]],
    [[4,6],[3,6],[2,7],[1,7]],
    [[6,4],[7,3],[8,2],[9,1],[10,0]],
    [[8,2],[9,2],[10,2],[11,1]],
    [[6,4],[7,4],[8,4],[9,4],[10,3],[11,3],[12,2]],
    [[9,4],[10,5],[11,5],[12,6]],
    [[6,4],[7,5],[8,6],[9,7],[10,8]],
    [[8,6],[9,6],[10,7],[11,7]],
  ],
};

const mobile = {
  columns: 7, rows: 9,
  branches: [
    [[3,4],[2,3],[1,2],[0,1]],
    [[1,2],[1,1],[2,0]],
    [[3,4],[2,4],[1,4],[0,3]],
    [[1,4],[0,5]],
    [[3,4],[2,5],[1,6],[0,7]],
    [[1,6],[1,7],[2,8]],
    [[3,4],[4,3],[5,2],[6,1]],
    [[5,2],[5,1],[4,0]],
    [[3,4],[4,4],[5,4],[6,3]],
    [[5,4],[6,5]],
    [[3,4],[4,5],[5,6],[6,7]],
    [[5,6],[5,7],[4,8]],
  ],
};

const noMotion = matchMedia("(prefers-reduced-motion: reduce)");
const compact = matchMedia("(max-width: 620px)");
const field = document.querySelector(".hero-art");
const waveStep = 90;

function svgElement(tag, attributes) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

export function setupForest() {
  let nodes = [];
  let hovered;
  let focused;
  let pinned;
  let active;
  let jumping = [];

  function draw() {
    const { columns, rows, branches } = compact.matches ? mobile : desktop;
    const svg = svgElement("svg", {
      class: "forest-svg",
      viewBox: "0 0 100 100",
      preserveAspectRatio: "none",
      "aria-hidden": "true",
    });
    const points = new Map();
    const horizontalInset = 7;
    const verticalInset = compact.matches ? 26 : 14;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const x = horizontalInset + col * (100 - horizontalInset * 2) / (columns - 1);
        const y = verticalInset + row * (100 - verticalInset * 2) / (rows - 1);
        points.set([col, row].join(), { x, y, col, row, children: [] });
      }
    }
    for (const branch of branches) {
      for (let i = 1; i < branch.length; i++) {
        const parent = points.get(branch[i - 1].join());
        const node = points.get(branch[i].join());
        node.parent = parent;
        parent.children.push(node);
        node.edge = svgElement("line", { class: "forest-edge", x1: parent.x, y1: parent.y, x2: node.x, y2: node.y });
        svg.append(node.edge);
      }
    }
    const root = points.get(branches[0][0].join());

    const fragment = document.createDocumentFragment();
    fragment.append(svg);
    nodes = [];
    hovered = focused = pinned = active = undefined;
    jumping.forEach(animation => animation.cancel());
    jumping = [];

    for (const node of points.values()) {
      const connected = node.parent || node === root;
      const cell = document.createElement(connected ? "button" : "span");
      cell.className = "forest-node";
      cell.dataset.tone = node === root ? "handoff" : connected ? "branch" : "free";
      cell.style.setProperty("--x", `${node.x}%`);
      cell.style.setProperty("--y", `${node.y}%`);
      node.surface = document.createElement("span");
      node.surface.className = "forest-node__surface";
      cell.append(node.surface);
      fragment.append(cell);

      if (!connected) {
        cell.setAttribute("aria-hidden", "true");
        cell.addEventListener("pointerenter", event => {
          if (noMotion.matches || event.pointerType === "touch") return;
          node.wobble?.cancel();
          node.wobble = node.surface.animate(
            [{ transform: "translateX(0)" }, { transform: "translateX(-2px) rotate(-4deg)", offset: .30 },
              { transform: "translateX(1px) rotate(2deg)", offset: .66 }, { transform: "none" }],
            { duration: 230, easing: "ease-out" },
          );
        });
        continue;
      }

      node.button = cell;
      nodes.push(node);
      cell.type = "button";
      cell.setAttribute("aria-label", node === root ? "树状结构根节点" : `树节点，第 ${node.row + 1} 行第 ${node.col + 1} 列`);
      cell.setAttribute("aria-pressed", "false");
      cell.addEventListener("pointerenter", event => {
        if (event.pointerType === "touch") return;
        hovered = node;
        updateTrace();
      });
      cell.addEventListener("pointerleave", () => {
        if (hovered === node) hovered = undefined;
        updateTrace();
      });
      cell.addEventListener("focus", () => {
        if (!cell.matches(":focus-visible")) return;
        hovered = undefined;
        focused = node;
        updateTrace();
      });
      cell.addEventListener("blur", () => {
        if (focused === node) focused = undefined;
        updateTrace();
      });
      cell.addEventListener("click", () => {
        const previous = pinned;
        pinned = previous === node ? undefined : node;
        previous?.button.setAttribute("aria-pressed", "false");
        pinned?.button.setAttribute("aria-pressed", "true");
        updateTrace();
      });
    }
    field.replaceChildren(fragment);
  }

  function updateTrace(force = false) {
    const next = hovered ?? focused ?? pinned;
    if (!force && next === active) return;
    active = next;
    jumping.forEach(animation => animation.cancel());
    jumping = [];
    const branch = new Map();
    if (next) branch.set(next, 0);
    for (const [node, depth] of branch) {
      for (const child of node.children) branch.set(child, depth + 1);
    }
    for (const node of nodes) {
      const depth = branch.get(node);
      const traced = depth !== undefined;
      const delay = traced ? depth * waveStep : 0;
      node.button.style.setProperty("--delay", `${delay}ms`);
      node.button.classList.toggle("is-traced", traced);
      if (node.edge) {
        const traceEdge = traced && depth > 0;
        node.edge.style.setProperty("--delay", `${traceEdge ? delay - waveStep / 2 : 0}ms`);
        node.edge.classList.toggle("is-traced", traceEdge);
      }
      if (traced && !noMotion.matches) {
        jumping.push(node.surface.animate(
          [{ translate: "0 0" }, { translate: "0 -3px", offset: .42 }, { translate: "0 0" }],
          { delay, duration: 175, easing: "ease-out" },
        ));
      }
    }
  }

  function clearPin() {
    pinned?.button.setAttribute("aria-pressed", "false");
    pinned = undefined;
    updateTrace();
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && pinned && !document.querySelector(".about-dialog[open]")) clearPin();
  });
  field.closest(".hero").addEventListener("click", event => {
    if (pinned && !event.target.closest("button.forest-node")) clearPin();
  });
  compact.addEventListener("change", draw);
  noMotion.addEventListener("change", () => updateTrace(true));
  draw();
}
