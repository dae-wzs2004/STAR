const config = window.starProject ?? {};
const navLinks = Array.from(document.querySelectorAll("nav a"));

for (const field of ["authors", "affiliations"]) {
  if (config[field]) {
    const element = document.getElementById(field);
    element.textContent = config[field];
    element.hidden = false;
  }
}

for (const link of document.querySelectorAll("[data-resource]")) {
  const url = config[link.dataset.resource];
  if (url) {
    link.href = url;
    link.hidden = false;
  }
}

for (const slot of document.querySelectorAll("[data-media]")) {
  const asset = config.media?.[slot.dataset.media];
  if (!asset?.src) continue;

  const placeholder = slot.querySelector(".media-placeholder");
  const media = document.createElement(asset.type === "video" ? "video" : "img");
  let mediaItem = media;
  if (media instanceof HTMLVideoElement) {
    media.controls = true;
    media.playsInline = true;
    media.preload = "metadata";
    media.setAttribute("aria-label", asset.label || placeholder.querySelector(".media-label").textContent);
    if (asset.poster) media.poster = asset.poster;
  } else {
    media.alt = asset.alt ?? "";
    media.decoding = "async";
    media.loading = slot.dataset.media === "teaser" ? "eager" : "lazy";
    if (asset.width && asset.height) {
      media.width = asset.width;
      media.height = asset.height;
    }
    const link = document.createElement("a");
    link.className = "media-image-link";
    link.href = asset.src;
    link.target = "_blank";
    link.rel = "noopener";
    link.title = "Open full-size figure";
    link.append(media);
    mediaItem = link;
  }
  media.addEventListener("error", () => {
    mediaItem.remove();
    placeholder.hidden = false;
  });
  slot.append(mediaItem);
  placeholder.hidden = true;
  media.src = asset.src;
}

for (const tabset of document.querySelectorAll("[data-tabset]")) {
  const list = tabset.querySelector('[role="tablist"]');
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const activate = (index, focus = false) => {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
      if (!selected) {
        for (const video of panels[position].querySelectorAll("video")) video.pause();
      }
    });
    if (focus) tabs[index].focus();
  };

  const syncHash = () => {
    const index = panels.findIndex((panel) => "#" + panel.id === window.location.hash);
    if (index >= 0) activate(index);
  };

  tabs.forEach((tab, index) => tab.addEventListener("click", () => activate(index)));
  list.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined || index < 0) return;
    event.preventDefault();
    activate(next, true);
  });

  document.querySelectorAll("[data-result-link]").forEach((link) => {
    const index = panels.findIndex((panel) => "#" + panel.id === link.hash);
    if (index >= 0) link.addEventListener("click", () => activate(index));
  });
  activate(0);
  syncHash();
  list.hidden = false;
  window.addEventListener("hashchange", syncHash);
}

function syncNavigation() {
  const scrollPadding = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const threshold = scrollPadding + 36;
  const current = navLinks.findLast((link) => document.querySelector(link.hash).getBoundingClientRect().top <= threshold);
  for (const link of navLinks) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", syncNavigation, { passive: true });
window.addEventListener("resize", syncNavigation);
syncNavigation();

if (config.bibtex) {
  document.getElementById("bibtex-code").textContent = config.bibtex;
  document.getElementById("bibtex-area").hidden = false;
  const status = document.getElementById("copy-status");
  document.getElementById("copy-bibtex").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(config.bibtex);
      status.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("bibtex-code"));
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = "BibTeX selected. Press Ctrl+C or ⌘C to copy.";
    }
  });
}
