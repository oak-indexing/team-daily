const excludedFiltersInput = document.getElementById("excluded-filters");
const status = document.getElementById("status");

loadExcludedFilters().then((excludedFilters) => {
  excludedFiltersInput.value = excludedFilters.join("\n");
});

document.getElementById("save").addEventListener("click", async () => {
  const excludedFilters = excludedFiltersInput.value
    .split("\n")
    .map((name) => name.trim())
    .filter((name) => name);
  await saveExcludedFilters(excludedFilters);
  status.textContent = "Saved";
  setTimeout(() => (status.textContent = ""), 1500);
});
