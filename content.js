(() => {
  const WHEEL_URL = "https://wheelofnames.com/4mm-kn8";

  const toggleButton = document.createElement("button");
  toggleButton.className = "team-daily-wheel-toggle";
  toggleButton.textContent = "🎡 Wheel";
  toggleButton.title = "Show / hide the team-daily wheel";

  const panel = document.createElement("div");
  panel.className = "team-daily-wheel-panel";
  panel.hidden = true;

  const header = document.createElement("div");
  header.className = "team-daily-wheel-header";
  header.textContent = "Team daily wheel";

  const closeButton = document.createElement("button");
  closeButton.className = "team-daily-wheel-close";
  closeButton.textContent = "×";
  closeButton.title = "Hide";
  header.appendChild(closeButton);

  const frame = document.createElement("iframe");
  frame.className = "team-daily-wheel-frame";
  frame.allow = "autoplay; fullscreen";

  panel.append(header, frame);
  document.body.append(panel, toggleButton);

  function setPanelVisible(isVisible) {
    if (isVisible && !frame.src) {
      frame.src = WHEEL_URL;
    }
    panel.hidden = !isVisible;
  }

  toggleButton.addEventListener("click", () => setPanelVisible(panel.hidden));
  closeButton.addEventListener("click", () => setPanelVisible(false));

  header.addEventListener("pointerdown", (event) => {
    if (event.target !== header) return;
    const start = panel.getBoundingClientRect();
    const offsetX = event.clientX - start.left;
    const offsetY = event.clientY - start.top;
    // The iframe would swallow pointer events while dragging over it.
    frame.style.pointerEvents = "none";
    header.setPointerCapture(event.pointerId);

    const move = (moveEvent) => {
      panel.style.left = `${moveEvent.clientX - offsetX}px`;
      panel.style.top = `${moveEvent.clientY - offsetY}px`;
      panel.style.right = "auto";
      panel.style.bottom = "auto";
    };
    const stop = () => {
      frame.style.pointerEvents = "";
      header.removeEventListener("pointermove", move);
      header.removeEventListener("pointerup", stop);
    };
    header.addEventListener("pointermove", move);
    header.addEventListener("pointerup", stop);
  });
})();
