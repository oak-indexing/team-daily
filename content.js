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
  let renderedEntriesKey = null;
  let pageObserver = null;
  const instanceId = crypto.randomUUID();

  // A reloaded extension leaves the previous script's wheel in the page, and in Chrome that script keeps running.
  document.documentElement.dataset.teamDailyWheelInstance = instanceId;
  document.querySelectorAll(".team-daily-wheel-section").forEach((staleSection) => staleSection.remove());

  const section = document.createElement("div");
  section.className = "team-daily-wheel-section";
  section.innerHTML = `
    <nav class="aui-navgroup aui-navgroup-vertical" aria-label="Team daily wheel">
      <div class="aui-navgroup-inner">
        <div class="aui-sidebar-group aui-sidebar-group-tier-one">
          <ul class="aui-nav">
            <li>
              <a class="aui-nav-item team-daily-wheel-item" href="#" data-label="Team daily wheel">
                <span aria-hidden="true" class="aui-icon aui-icon-large team-daily-wheel-icon"></span>
                <span class="aui-nav-item-label" title="Team daily wheel">Team daily wheel</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>`;

  const wheel = document.createElementNS(SVG_NS, "svg");
  wheel.setAttribute("class", "team-daily-wheel-svg");
  wheel.setAttribute("viewBox", "-250 -250 500 500");

  const footer = document.createElement("div");
  footer.className = "team-daily-wheel-footer";

  const result = document.createElement("span");
  result.className = "team-daily-wheel-result";

  const removeButton = document.createElement("button");
  removeButton.className = "aui-button team-daily-wheel-remove";
  removeButton.textContent = "Remove";
  removeButton.title = "Remove from the wheel for this round";
  removeButton.hidden = true;

  footer.append(result, removeButton);
  section.append(wheel, footer);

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
    renderedEntriesKey = wheelEntriesKey();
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

  function sidebarIsExpanded() {
    return document.querySelector(".aui-sidebar")?.getAttribute("aria-expanded") === "true";
  }

  function wheelEntriesKey() {
    return `${readQuickFilters().length}:${wheelEntries().map((entry) => entry.id).join(",")}`;
  }

  function isCurrentInstance() {
    return document.documentElement.dataset.teamDailyWheelInstance === instanceId;
  }

  function refresh() {
    if (!isCurrentInstance()) {
      pageObserver?.disconnect();
      section.remove();
      return;
    }
    const sidebarFooter = document.querySelector(".aui-sidebar-wrapper > .aui-sidebar-footer");
    if (sidebarFooter && sidebarFooter.previousElementSibling !== section) {
      sidebarFooter.before(section);
    }
    if (!isSpinning && wheelEntriesKey() !== renderedEntriesKey) {
      render();
    }
  }

  section.querySelector(".team-daily-wheel-item").addEventListener("click", (event) => {
    event.preventDefault();
    if (!sidebarIsExpanded()) {
      document.querySelector(".aui-sidebar-toggle")?.click();
    }
  });

  wheel.addEventListener("click", spin);

  removeButton.addEventListener("click", () => {
    removedFilterIds.add(pickedFilter.id);
    pickedFilter = null;
    render();
  });

  loadExcludedFilters().then((filters) => {
    excludedFilters = filters;
    refresh();
    pageObserver = new MutationObserver(refresh);
    pageObserver.observe(document.body, { childList: true, subtree: true });
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (!changes.excludedFilters) return;
    excludedFilters = changes.excludedFilters.newValue;
    refresh();
  });
})();
