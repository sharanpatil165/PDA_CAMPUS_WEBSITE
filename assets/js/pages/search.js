(function () {
  const TYPE_ORDER = { department: 0, faculty: 1, classroom: 2, facility: 3, lab: 4 };
  const TYPE_LABELS = {
    department: "Dept",
    classroom: "Room",
    facility: "Facility",
    faculty: "Faculty",
    lab: "Lab"
  };

  function getUtils() {
    return window.pdacekUtils;
  }

  function scoreItem(item, query) {
    const { normalize } = getUtils();
    const q = normalize(query);
    if (!q) return 0;
    const name = normalize(item.name);
    const keywords = (item.keywords || []).map(normalize).join(" ");
    const block = window.getBlock(item.blockId);
    const blockName = normalize(block?.name || "");

    if (name === q) return 100;
    if (name.startsWith(q)) return 80;
    if (name.includes(q)) return 60;
    if (keywords.includes(q)) return 50;
    if (blockName.includes(q)) return 40;
    const words = q.split(/\s+/);
    if (words.every((w) => name.includes(w) || keywords.includes(w))) return 30;
    return 0;
  }

  function searchLocations(query, filterType) {
    const { normalize } = getUtils();
    const q = normalize(query);
    if (!q) return [];
    let items = window.getAllSearchableItems();
    if (filterType && filterType !== "all") {
      const map = {
        departments: "department",
        classrooms: "classroom",
        facilities: "facility",
        faculty: "faculty",
        labs: "lab"
      };
      const type = map[filterType] || filterType;
      items = items.filter((i) => i.type === type);
    }
    return items
      .map((item) => ({ item, score: scoreItem(item, q) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return TYPE_ORDER[a.item.type] - TYPE_ORDER[b.item.type];
      })
      .map(({ item }) => item)
      .slice(0, 24);
  }

  function getBadgeClass(type) {
    if (type === "department") return "dept";
    if (type === "faculty") return "faculty";
    if (type === "classroom") return "classroom";
    if (type === "lab") return "lab";
    return "facility";
  }

  function renderSuggestionHtml(item, query) {
    const { escapeHtml, highlightMatch, renderLocationImage } = getUtils();
    const block = window.getBlock(item.blockId);
    return `
      <a href="${item.url}" class="suggestion-item" role="option">
        ${renderLocationImage(item.imageUrl, item.name, "sm")}
        <div class="suggestion-item-body flex-grow-1 min-w-0">
          <span class="badge-type badge-${getBadgeClass(item.type)}">${TYPE_LABELS[item.type] || item.type}</span>
          <div class="fw-semibold text-truncate">${highlightMatch(item.name, query)}</div>
          <small class="text-muted-pdacek">${escapeHtml(block?.name || "")} · ${escapeHtml(item.floor || "")}</small>
        </div>
      </a>`;
  }

  function renderResultCard(item, query) {
    const { escapeHtml, highlightMatch, renderLocationImage } = getUtils();
    const block = window.getBlock(item.blockId);
    return `
      <article class="result-card result-card--with-photo">
        <div class="result-card-photo">
          ${renderLocationImage(item.imageUrl, item.name, "lg")}
        </div>
        <div class="result-card-body">
          <span class="badge-type badge-${getBadgeClass(item.type)} mb-2">${TYPE_LABELS[item.type] || item.type}</span>
          <h3 class="h5 mb-1">${highlightMatch(item.name, query)}</h3>
          <p class="text-muted-pdacek small mb-2">
            <strong>${escapeHtml(block?.name || "Campus")}</strong> · ${escapeHtml(item.floor || "—")}
          </p>
          <p class="small mb-2">${escapeHtml((item.directions || "").slice(0, 120))}${(item.directions || "").length > 120 ? "…" : ""}</p>
          <div class="d-flex flex-wrap gap-2">
            <a href="map.html?highlight=${encodeURIComponent(item.blockId)}" class="btn btn-sm btn-outline-primary py-1 px-3">🗺️ Show on Map</a>
            <a href="${item.url}" class="btn btn-sm btn-primary py-1 px-3">🔍 View Details</a>
          </div>
        </div>
      </article>`;
  }

  function setupSearchInput(inputEl, dropdownEl, options) {
    if (!inputEl) return;
    const opts = options || {};
    let debounceTimer;

    function showSuggestions(query) {
      if (!dropdownEl) return;
      const activeFilter = typeof opts.getFilterType === "function" ? opts.getFilterType() : (opts.filterType || "all");
      const results = searchLocations(query, activeFilter).slice(0, 8);
      if (!query.trim() || results.length === 0) {
        dropdownEl.classList.remove("show");
        dropdownEl.innerHTML = "";
        return;
      }
      dropdownEl.innerHTML = results.map((r) => renderSuggestionHtml(r, query)).join("");
      dropdownEl.classList.add("show");
    }

    function hideSuggestions() {
      if (dropdownEl) {
        setTimeout(() => dropdownEl.classList.remove("show"), 150);
      }
    }

    inputEl.addEventListener("input", () => {
      clearTimeout(debounceTimer);
      const q = inputEl.value;
      debounceTimer = setTimeout(() => {
        showSuggestions(q);
        if (opts.onSearch) opts.onSearch(q);
      }, 180);
    });

    inputEl.addEventListener("focus", () => showSuggestions(inputEl.value));
    inputEl.addEventListener("blur", hideSuggestions);

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const q = inputEl.value.trim();
        if (!q) return;
        if (opts.redirectOnEnter) {
          window.location.href = `search.html?q=${encodeURIComponent(q)}`;
        } else if (opts.onSearch) {
          hideSuggestions();
          opts.onSearch(q);
        }
      }
    });
  }

  function initHomeSearch() {
    const input = document.getElementById("home-search");
    const dropdown = document.getElementById("home-suggestions");
    setupSearchInput(input, dropdown, { redirectOnEnter: true });
  }

  function initSearchPage() {
    const input = document.getElementById("page-search");
    const dropdown = document.getElementById("page-suggestions");
    const resultsEl = document.getElementById("search-results");
    const emptyEl = document.getElementById("search-empty");
    if (!input || !resultsEl) return;

    let currentFilter = "all";
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q") || "";
    if (initialQ) input.value = initialQ;

    function runSearch(query) {
      const results = searchLocations(query, currentFilter);
      if (!query.trim()) {
        resultsEl.innerHTML = `<p class="text-muted-pdacek">Type to search departments, faculty, classrooms, labs, or facilities.</p>`;
        if (emptyEl) emptyEl.classList.add("d-none");
        return;
      }
      if (results.length === 0) {
        resultsEl.innerHTML = "";
        if (emptyEl) emptyEl.classList.remove("d-none");
        return;
      }
      if (emptyEl) emptyEl.classList.add("d-none");
      resultsEl.innerHTML = results.map((r) => renderResultCard(r, query)).join("");
      if (window.pdacekMotion?.animateStaggerGroup) {
        window.pdacekMotion.animateStaggerGroup(resultsEl.querySelectorAll(".result-card"), 0, 0.045);
      }
    }

    setupSearchInput(input, dropdown, {
      getFilterType: () => currentFilter,
      onSearch: runSearch
    });

    document.querySelectorAll("[data-filter]").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("[data-filter]").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        currentFilter = chip.dataset.filter || "all";
        runSearch(input.value || "");
      });
    });

    runSearch(initialQ);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHomeSearch();
    initSearchPage();
  });

  window.pdacekSearch = { searchLocations };
})();
