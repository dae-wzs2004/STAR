const chartSpecs = {
  efficiency: {
    title: "Quality versus total generation cost",
    metric: "Total per-frame time · × one generation",
    max: 5,
    step: 1,
    decimals: 2,
    unit: "×",
    points: [
      { label: "Cosmos (10-step)", short: "Cosmos", sub: "10 steps · 1 scan", value: 1.00, detail: "154.9 s per frame · PAI-500 recall 34.56%", baseline: true },
      { label: "Cosmos (35-step)", short: "Cosmos", sub: "35 steps · 1 scan", value: 3.22, detail: "499.0 s per frame · PAI-500 recall 36.35%" },
      { label: "4-sample median", short: "Median", sub: "4 generated scans", value: 4.00, detail: "619.9 s per frame · PAI-500 recall 38.82%" },
      { label: "STAR", short: "STAR", sub: "2 scans + rectification", value: 2.50, detail: "387.2 s per frame total · PAI-500 recall 39.26% · Rectification alone: 77.3 s and 0.8 GiB peak memory", emphasis: true },
    ],
  },
  ablation: {
    title: "What the verifier contributes",
    metric: "Recall decrease · percentage points",
    max: 6,
    step: 2,
    decimals: 2,
    unit: "pp",
    points: [
      { label: "No second sample", short: "Second sample", sub: "removed", value: 2.49, detail: "Recall change −2.49 pp · CD change +0.092 m" },
      { label: "No image depth", short: "Image depth", sub: "removed", value: 1.10, detail: "Recall change −1.10 pp · CD change +0.010 m" },
      { label: "No temporal evidence", short: "Temporal evidence", sub: "removed", value: 4.10, detail: "Recall change −4.10 pp · CD change +0.078 m" },
      { label: "Fixed evidence rule", short: "Fixed rule", sub: "replaces scorer", value: 5.32, detail: "Recall change −5.32 pp · CD change +0.144 m", emphasis: true },
    ],
  },
  cameras: {
    title: "More views, stronger evidence",
    metric: "Ray recall · %",
    max: 50,
    step: 10,
    decimals: 2,
    unit: "%",
    points: [
      { label: "3 cameras", short: "3 cameras", sub: "original views", value: 39.46, detail: "Original cameras only · CD 0.781 m · F1 79.15% · RMSE 9.30 m" },
      { label: "4 cameras · c3", short: "4 cameras", sub: "+ cross-left", value: 40.27, detail: "Additional cross-left camera · CD 0.765 m · F1 79.81% · RMSE 9.20 m" },
      { label: "5 cameras · c3, c4", short: "5 cameras", sub: "+ cross views", value: 41.09, detail: "Additional cross-left and cross-right cameras · CD 0.748 m · F1 80.44% · RMSE 9.08 m" },
      { label: "6 cameras · c3, c4, c5", short: "6 cameras", sub: "+ all views", value: 41.17, detail: "All auxiliary cameras · CD 0.747 m · F1 80.47% · RMSE 9.06 m", emphasis: true },
    ],
    allPoints: [
      { label: "Unrectified", short: "Raw", sub: "generation", value: 35.58, detail: "CD 0.897 m · F1 75.60% · RMSE 9.74 m", baseline: true },
      { label: "3 cameras", short: "3", sub: "original", value: 39.46, detail: "CD 0.781 m · F1 79.15% · RMSE 9.30 m" },
      { label: "4 cameras · c3", short: "4", sub: "+ c3", value: 40.27, detail: "CD 0.765 m · F1 79.81% · RMSE 9.20 m" },
      { label: "4 cameras · c4", short: "4", sub: "+ c4", value: 40.25, detail: "CD 0.766 m · F1 79.67% · RMSE 9.18 m" },
      { label: "4 cameras · c5", short: "4", sub: "+ c5", value: 39.53, detail: "CD 0.780 m · F1 79.19% · RMSE 9.30 m" },
      { label: "5 cameras · c3, c4", short: "5", sub: "+ c3, c4", value: 41.09, detail: "CD 0.748 m · F1 80.44% · RMSE 9.08 m" },
      { label: "5 cameras · c3, c5", short: "5", sub: "+ c3, c5", value: 40.34, detail: "CD 0.764 m · F1 79.84% · RMSE 9.19 m" },
      { label: "5 cameras · c4, c5", short: "5", sub: "+ c4, c5", value: 40.32, detail: "CD 0.766 m · F1 79.71% · RMSE 9.17 m" },
      { label: "6 cameras · c3, c4, c5", short: "6", sub: "+ all", value: 41.17, detail: "CD 0.747 m · F1 80.47% · RMSE 9.06 m", emphasis: true },
    ],
  },
  sampling: {
    title: "Correcting a longer generation",
    metric: "Chamfer distance · m",
    max: 1.2,
    step: 0.3,
    decimals: 3,
    unit: "m",
    points: [
      { label: "Cosmos (35-step)", short: "Cosmos", sub: "35 sampling steps", value: 0.943, detail: "F1 74.94% · Ray recall 37.02% · RMSE 9.69 m", baseline: true },
      { label: "35-step Cosmos + STAR", short: "+ STAR", sub: "same generated scans", value: 0.753, detail: "F1 80.63% · Ray recall 41.96% · RMSE 8.85 m", emphasis: true },
    ],
  },
};

const reducedChartMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let chartInstance = 0;
const chartPlayback = new WeakMap();
const chartObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        chartPlayback.get(entry.target)?.();
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.2 })
  : null;

function chartElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderChart(root, key, { expanded = false, all = false } = {}) {
  const spec = chartSpecs[key];
  const points = all ? spec.allPoints : spec.points;
  const tooltipId = "chart-tooltip-" + ++chartInstance;
  const heading = chartElement("div", "chart-heading");
  const caption = chartElement("div", "chart-heading-copy");
  if (expanded) caption.append(chartElement("h3", "chart-title", spec.title));
  caption.append(chartElement("p", "chart-metric", spec.metric));
  heading.append(caption);
  if (!expanded) {
    const controls = chartElement("div", "chart-controls");
    const expand = chartElement("button", "chart-control", "Expand");
    expand.type = "button";
    expand.setAttribute("aria-label", "Expand " + spec.title);
    expand.addEventListener("click", () => openChart(key, all, expand));
    controls.append(expand);
    heading.append(controls);
  }

  const scroll = chartElement("div", "chart-viewport");
  const canvas = chartElement("div", "chart-canvas");
  canvas.classList.toggle("chart-all-configurations", all);
  const plot = chartElement("div", "chart-plot");
  const axis = chartElement("div", "chart-axis");
  axis.setAttribute("aria-hidden", "true");
  const grid = chartElement("div", "chart-grid");
  grid.setAttribute("aria-hidden", "true");
  const tickCount = Math.round(spec.max / spec.step);
  for (let index = tickCount; index >= 0; index--) {
    const value = index * spec.step;
    axis.append(chartElement("span", "", spec.max < 2 ? value.toFixed(1) : String(value)));
    grid.append(chartElement("span", "chart-gridline"));
  }

  const columns = chartElement("div", "chart-columns");
  columns.style.setProperty("--chart-columns", points.length);
  const labels = chartElement("div", "chart-categories");
  labels.style.setProperty("--chart-columns", points.length);
  const tooltip = chartElement("div", "chart-tooltip");
  tooltip.id = tooltipId;
  tooltip.hidden = true;
  tooltip.setAttribute("role", "tooltip");
  const tooltipName = chartElement("strong", "chart-tooltip-name");
  const tooltipValue = chartElement("span", "chart-tooltip-value");
  const tooltipDetail = chartElement("span", "chart-tooltip-detail");
  tooltip.append(tooltipName, tooltipValue, tooltipDetail);

  const marks = [];
  let activeBar = null;
  function hideTooltip() {
    tooltip.hidden = true;
    activeBar?.classList.remove("is-active");
    activeBar = null;
  }
  function showTooltip(button, point) {
    activeBar?.classList.remove("is-active");
    activeBar = button;
    button.classList.add("is-active");
    tooltipName.textContent = point.label;
    tooltipValue.textContent = point.value.toFixed(spec.decimals) + " " + spec.unit;
    tooltipDetail.textContent = point.detail;
    tooltip.hidden = false;

    const bounds = root.getBoundingClientRect();
    const barBounds = button.getBoundingClientRect();
    const tooltipWidth = tooltip.offsetWidth;
    const left = barBounds.left + barBounds.width / 2 - bounds.left - tooltipWidth / 2;
    const rightLimit = Math.max(8, bounds.width - tooltipWidth - 8);
    tooltip.style.left = Math.max(8, Math.min(left, rightLimit)) + "px";
    tooltip.style.top = Math.max(0, barBounds.top - bounds.top - tooltip.offsetHeight - 12) + "px";
  }

  for (const point of points) {
    const column = chartElement("div", "chart-column");
    const button = chartElement("button", "chart-bar");
    button.type = "button";
    button.style.height = (point.value / spec.max * 100) + "%";
    button.classList.toggle("is-emphasized", Boolean(point.emphasis));
    button.classList.toggle("is-baseline", Boolean(point.baseline));
    button.setAttribute("aria-label", point.label + ", " + point.value.toFixed(spec.decimals) + " " + spec.unit + ". " + point.detail);
    button.setAttribute("aria-describedby", tooltipId);
    const surface = chartElement("span", "chart-bar-surface");
    const mark = chartElement("span", "chart-bar-fill");
    const value = chartElement("span", "chart-value", point.value.toFixed(spec.decimals));
    surface.append(mark);
    button.append(surface, value);
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") showTooltip(button, point);
    });
    button.addEventListener("focus", () => showTooltip(button, point));
    button.addEventListener("pointerleave", () => {
      if (document.activeElement !== button) hideTooltip();
    });
    button.addEventListener("blur", hideTooltip);
    button.addEventListener("click", () => showTooltip(button, point));
    button.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideTooltip();
    });
    column.append(button);
    columns.append(column);
    const label = chartElement("div", "chart-category");
    label.append(
      chartElement("strong", "", point.short),
      chartElement("span", "", point.sub),
    );
    labels.append(label);
    marks.push(mark);
  }
  plot.append(axis, grid, columns);
  canvas.append(plot, labels);
  scroll.append(canvas);
  root.replaceChildren(heading, scroll);
  if (spec.allPoints) {
    const footer = chartElement("div", "chart-footer");
    const toggle = chartElement("button", "chart-text-control", all ? "Show representative views" : "Show all 9 configurations");
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", String(all));
    toggle.addEventListener("click", () => {
      renderChart(root, key, { expanded, all: !all });
      root.querySelector(".chart-text-control").focus();
    });
    footer.append(toggle);
    root.append(footer);
  }
  root.append(tooltip);
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", spec.title);

  function play() {
    hideTooltip();
    marks.forEach((mark, index) => {
      mark.getAnimations().forEach((animation) => animation.cancel());
      if (reducedChartMotion.matches) return;
      mark.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
        duration: 700,
        delay: index * 65,
        easing: "cubic-bezier(.16, 1, .3, 1)",
        fill: "backwards",
      });
    });
  }
  chartPlayback.set(root, play);
  scroll.addEventListener("scroll", hideTooltip, { passive: true });
  if (expanded) play();
  else chartObserver?.observe(root);
}

function openChart(key, all, opener) {
  const dialog = chartElement("dialog", "chart-dialog");
  dialog.setAttribute("aria-label", chartSpecs[key].title + " — expanded chart");
  const close = chartElement("button", "chart-dialog-close", "Close");
  close.type = "button";
  close.autofocus = true;
  const chart = chartElement("div", "interactive-chart");
  dialog.append(close, chart);
  document.body.append(dialog);
  renderChart(chart, key, { expanded: true, all });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("chart-modal-open");
    dialog.remove();
    opener.focus();
  }, { once: true });
  document.body.classList.add("chart-modal-open");
  dialog.showModal();
}

for (const root of document.querySelectorAll("[data-chart]")) {
  renderChart(root, root.dataset.chart);
}
