const projectVideo = document.getElementById("project-demo");

if (projectVideo) {
  const chapterButtons = Array.from(document.querySelectorAll("[data-demo-src]"));
  const message = document.getElementById("demo-status");
  let selection = 0;
  let selectedLabel = "Full video";

  for (const button of chapterButtons) {
    button.addEventListener("click", async () => {
      const currentSelection = ++selection;
      selectedLabel = button.dataset.demoLabel;
      for (const item of chapterButtons) {
        item.setAttribute("aria-pressed", String(item === button));
      }
      message.textContent = "Loading " + selectedLabel + "…";
      message.hidden = false;

      projectVideo.pause();
      projectVideo.src = button.dataset.demoSrc;
      projectVideo.setAttribute("aria-label", "STAR demo · " + selectedLabel);
      projectVideo.load();

      try {
        await projectVideo.play();
        if (currentSelection === selection) message.hidden = true;
      } catch (error) {
        if (currentSelection !== selection) return;
        message.textContent = error.name === "AbortError"
          ? "Playback paused. Press Play to continue."
          : "Press Play to start " + selectedLabel + ".";
        message.hidden = false;
      }
    });
  }

  projectVideo.addEventListener("playing", () => {
    message.hidden = true;
  });
  projectVideo.addEventListener("waiting", () => {
    message.textContent = "Loading " + selectedLabel + "…";
    message.hidden = false;
  });
  projectVideo.addEventListener("error", () => {
    if (!projectVideo.error) return;
    message.textContent = "This video could not be loaded. Try Full video.";
    message.hidden = false;
  });
}
