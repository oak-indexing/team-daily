(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const WHEEL_RADIUS = 230;
  const SPIN_DURATION_MS = 5000;
  const SEGMENT_COLORS = ["#7C7C7C", "#0E1317", "#ACDEF8", "#344A78", "#FDFAFC", "#D6D6D6"];

  let excludedFilters = [];
  const removedFilterIds = new Set();
  let rotation = 0;
  let isSpinning = false;
  let pickedFilter = null;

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

  const wheel = document.createElementNS(SVG_NS, "svg");
  wheel.setAttribute("class", "team-daily-wheel-svg");
  wheel.setAttribute("viewBox", "-250 -250 500 500");

  const footer = document.createElement("div");
  footer.className = "team-daily-wheel-footer";

  const result = document.createElement("span");
  result.className = "team-daily-wheel-result";

  const removeButton = document.createElement("button");
  removeButton.className = "team-daily-wheel-remove";
  removeButton.textContent = "Remove";
  removeButton.title = "Remove from the wheel for this round";
  removeButton.hidden = true;

  footer.append(result, removeButton);
  panel.append(header, wheel, footer);
  document.body.append(panel, toggleButton);

  function readQuickFilters() {
    return [...document.querySelectorAll("#js-work-quickfilters .js-quickfilter-button")].map((button) => ({
      id: button.dataset.filterId,
      name: button.textContent.trim(),
    }));
  }

  function isExcluded(filter) {
    return excludedFilters.some((name) => name.toLowerCase() === filter.name.toLowerCase());
  }

  function personFilters() {
    return readQuickFilters().filter((filter) => !isExcluded(filter));
  }

  function wheelEntries() {
    return personFilters().filter((filter) => !removedFilterIds.has(filter.id));
  }

  function quickFilterButton(filterId) {
    return document.querySelector(`#js-work-quickfilters .js-quickfilter-button[data-filter-id="${filterId}"]`);
  }

  function selectQuickFilter(filterId) {
    for (const filter of personFilters()) {
      const button = quickFilterButton(filter.id);
      const isActive = button?.getAttribute("aria-pressed") === "true";
      if (isActive !== (filter.id === filterId)) {
        button.click();
      }
    }
  }

  function textColorFor(backgroundColor) {
    const red = parseInt(backgroundColor.slice(1, 3), 16);
    const green = parseInt(backgroundColor.slice(3, 5), 16);
    const blue = parseInt(backgroundColor.slice(5, 7), 16);
    return 0.299 * red + 0.587 * green + 0.114 * blue > 150 ? "#000" : "#fff";
  }

  function pointOnCircle(angleDegrees) {
    const angle = (angleDegrees * Math.PI) / 180;
    return `${WHEEL_RADIUS * Math.cos(angle)} ${WHEEL_RADIUS * Math.sin(angle)}`;
  }

  function svgElement(name, attributes) {
    const element = document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attributes)) {
      element.setAttribute(key, value);
    }
    return element;
  }

  function renderWheel() {
    const entries = wheelEntries();
    wheel.replaceChildren();

    if (entries.length === 0) {
      wheel.append(svgElement("circle", { r: WHEEL_RADIUS, fill: "#eee" }));
      const message = svgElement("text", { class: "team-daily-wheel-empty", "text-anchor": "middle", "dominant-baseline": "middle" });
      message.textContent = readQuickFilters().length ? "Everyone has spoken 🎉" : "No quick filters found";
      wheel.append(message);
      return;
    }

    const rotor = svgElement("g", { class: "team-daily-wheel-rotor" });
    rotor.style.transform = `rotate(${rotation}deg)`;
    const segmentAngle = 360 / entries.length;
    const fontSize = Math.max(12, Math.min(30, 360 / entries.length));

    entries.forEach((entry, index) => {
      const color = SEGMENT_COLORS[index % SEGMENT_COLORS.length];
      const startAngle = index * segmentAngle;
      const endAngle = startAngle + segmentAngle;
      const segment =
        entries.length === 1
          ? svgElement("circle", { r: WHEEL_RADIUS, fill: color })
          : svgElement("path", {
              d: `M 0 0 L ${pointOnCircle(startAngle)} A ${WHEEL_RADIUS} ${WHEEL_RADIUS} 0 ${segmentAngle > 180 ? 1 : 0} 1 ${pointOnCircle(endAngle)} Z`,
              fill: color,
            });
      const label = svgElement("text", {
        transform: `rotate(${startAngle + segmentAngle / 2}) translate(${WHEEL_RADIUS - 15} 0)`,
        "text-anchor": "end",
        "dominant-baseline": "middle",
        "font-size": fontSize,
        fill: textColorFor(color),
      });
      label.textContent = entry.name;
      rotor.append(segment, label);
    });

    wheel.append(
      rotor,
      svgElement("circle", { r: 40, fill: "#fff", stroke: "#ccc" }),
      svgElement("polygon", { points: `${WHEEL_RADIUS - 20},0 ${WHEEL_RADIUS + 15},-15 ${WHEEL_RADIUS + 15},15`, fill: "#555" })
    );
  }

  function renderResult() {
    const entryCount = wheelEntries().length;
    if (pickedFilter) {
      result.textContent = pickedFilter.name;
    } else {
      result.textContent = entryCount ? `${entryCount} left — click the wheel to spin` : "";
    }
    removeButton.hidden = !pickedFilter || isSpinning;
  }

  function render() {
    renderWheel();
    renderResult();
  }

  function spin() {
    const entries = wheelEntries();
    if (isSpinning || entries.length === 0) return;

    const winnerIndex = Math.floor(Math.random() * entries.length);
    const segmentAngle = 360 / entries.length;
    const winnerAngle = (winnerIndex + 0.15 + 0.7 * Math.random()) * segmentAngle;
    const remainder = (((-winnerAngle - rotation) % 360) + 360) % 360;
    rotation += 5 * 360 + remainder;

    isSpinning = true;
    pickedFilter = null;
    renderResult();
    const rotor = wheel.querySelector(".team-daily-wheel-rotor");
    rotor.style.transition = `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.15, 0.6, 0.2, 1)`;
    rotor.style.transform = `rotate(${rotation}deg)`;

    setTimeout(() => {
      isSpinning = false;
      pickedFilter = entries[winnerIndex];
      selectQuickFilter(pickedFilter.id);
      renderResult();
    }, SPIN_DURATION_MS);
  }

  function setPanelVisible(isVisible) {
    panel.hidden = !isVisible;
    if (isVisible && !isSpinning) render();
  }

  wheel.addEventListener("click", spin);

  removeButton.addEventListener("click", () => {
    removedFilterIds.add(pickedFilter.id);
    pickedFilter = null;
    render();
  });

  toggleButton.addEventListener("click", () => setPanelVisible(panel.hidden));
  closeButton.addEventListener("click", () => setPanelVisible(false));

  header.addEventListener("pointerdown", (event) => {
    if (event.target !== header) return;
    const start = panel.getBoundingClientRect();
    const offsetX = event.clientX - start.left;
    const offsetY = event.clientY - start.top;
    header.setPointerCapture(event.pointerId);

    const move = (moveEvent) => {
      panel.style.left = `${moveEvent.clientX - offsetX}px`;
      panel.style.top = `${moveEvent.clientY - offsetY}px`;
      panel.style.right = "auto";
      panel.style.bottom = "auto";
    };
    const stop = () => {
      header.removeEventListener("pointermove", move);
      header.removeEventListener("pointerup", stop);
    };
    header.addEventListener("pointermove", move);
    header.addEventListener("pointerup", stop);
  });

  loadExcludedFilters().then((filters) => {
    excludedFilters = filters;
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (!changes.excludedFilters) return;
    excludedFilters = changes.excludedFilters.newValue;
    if (!panel.hidden && !isSpinning) render();
  });
})();
