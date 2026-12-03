const DEFAULT_EXCLUDED_FILTERS = ["Adam", "Bugs", "Only My Issues", "Recently Updated"];

async function loadExcludedFilters() {
  const { excludedFilters } = await chrome.storage.sync.get({ excludedFilters: DEFAULT_EXCLUDED_FILTERS });
  return excludedFilters;
}

function saveExcludedFilters(excludedFilters) {
  return chrome.storage.sync.set({ excludedFilters });
}
