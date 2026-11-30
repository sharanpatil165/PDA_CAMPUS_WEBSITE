(function () {
  function normalize(str) {
    return (str || "").toLowerCase().trim();
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  function highlightMatch(text, query) {
    if (!query || !text) return escapeHtml(text);
    const q = normalize(query);
    const lower = text.toLowerCase();
    const idx = lower.indexOf(q);
    if (idx === -1) return escapeHtml(text);
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + q.length);
    const after = text.slice(idx + q.length);
    return `${escapeHtml(before)}<mark class="search-highlight">${escapeHtml(match)}</mark>${escapeHtml(after)}`;
  }

  function renderLocationImage(imageUrl, alt, size) {
    const placeholder =
      typeof window.getPlaceholderImageUrl === "function"
        ? window.getPlaceholderImageUrl()
        : "assets/img/buildings/placeholder.svg";
    const sz = size || "md";
    const src = escapeHtml(imageUrl || placeholder);
    const altText = escapeHtml(alt || "Building photo");
    const ph = escapeHtml(placeholder);
    return `<img class="location-thumb location-thumb--${sz}" src="${src}" alt="${altText}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${ph}';">`;
  }

  window.pdacekUtils = {
    normalize,
    escapeHtml,
    highlightMatch,
    renderLocationImage
  };
})();
