(function () {
  function initFacilityPage() {
    const grid = document.getElementById("facility-grid");
    const detail = document.getElementById("facility-detail");
    const listSection = document.getElementById("facility-list-section");
    if (!grid && !detail) return;

    const { escapeHtml, renderLocationImage } = window.pdacekUtils;
    const id = new URLSearchParams(window.location.search).get("id");

    if (detail && id) {
      if (listSection) listSection.classList.add("d-none");
      const facility = window.getFacility(id);
      if (!facility) {
        detail.innerHTML = `<div class="container"><div class="empty-state"><div class="empty-icon">📍</div><h2>Facility not found</h2><p><a href="facilities.html">Browse all facilities</a></p></div></div>`;
        return;
      }

      const block = window.getBlock(facility.blockId);
      const facilityImage = window.getRecordImageUrl(facility, "facility");
      const galleryHtml = Array.isArray(facility.altPhotos) && facility.altPhotos.length
        ? `<div class="mt-4">
            <h2 class="h6 fw-bold mb-2">More Photos</h2>
            <div class="d-flex flex-wrap gap-2">
              ${facility.altPhotos.map((p) => renderLocationImage(`assets/img/buildings/${p}`, facility.name, "md")).join("")}
            </div>
          </div>`
        : "";
      const heroPhotoHtml = facilityImage
        ? `<div class="detail-hero-photo mb-3">${renderLocationImage(facilityImage, facility.name, "hero")}</div>`
        : "";
      detail.innerHTML = `
        <div class="detail-hero mb-4">
          <div class="container">
            <a href="facilities.html" class="small text-muted-pdacek d-inline-block mb-2">← All facilities</a>
            ${heroPhotoHtml}
            <span class="badge-type badge-facility mb-2 d-inline-block">Facility</span>
            <h1 class="display-6 fw-bold">${escapeHtml(facility.name)}</h1>
            <p class="text-muted-pdacek mb-0">${escapeHtml(facility.category)} · ${escapeHtml(block?.name || "")}</p>
          </div>
        </div>
        <div class="container pb-5">
          <div class="row g-4">
            <div class="col-lg-8">
              <div class="card-pdacek p-4 mb-4">
                <h2 class="h5 section-title">About</h2>
                <p>${escapeHtml(facility.description || "")}</p>
                <h2 class="h5 section-title mt-4">Directions</h2>
                <p class="mb-3">${escapeHtml(facility.directions)}</p>
                <a href="map.html?highlight=${encodeURIComponent(facility.blockId)}" class="btn btn-pdacek-accent">View on campus map</a>
                ${galleryHtml}
              </div>
            </div>
            <div class="col-lg-4">
              <div class="card-pdacek p-4">
                <dl class="info-list mb-0">
                  <dt>Hours</dt><dd>${escapeHtml(facility.hours || "—")}</dd>
                  <dt>Block</dt><dd>${escapeHtml(block?.name || "—")}</dd>
                  <dt>Floor</dt><dd>${escapeHtml(facility.floor || "—")}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>`;

      document.title = `${facility.name} — PDACEK Campus Nav`;
      if (window.pdacekMotion?.animateStaggerGroup) {
        window.pdacekMotion.animateStaggerGroup(detail.querySelectorAll(".card-pdacek"), 0.05, 0.08);
      }
      return;
    }

    if (grid) {
      grid.innerHTML = window.campusData.facilities
        .map((f) => {
          const img = window.getRecordImageUrl(f, "facility");
          const photoHtml = img
            ? `<div class="facility-card-photo">${renderLocationImage(img, f.name, "card")}</div>`
            : "";
          return `
            <div class="col-md-6 col-lg-4">
              <a href="facilities.html?id=${encodeURIComponent(f.id)}" class="text-decoration-none facility-card-link">
                <div class="card-pdacek card-pdacek--with-photo h-100 overflow-hidden">
                  ${photoHtml}
                  <div class="p-4">
                    <span class="badge-type badge-facility mb-2 d-inline-block">${escapeHtml(f.category)}</span>
                    <h3 class="h5 text-body">${escapeHtml(f.name)}</h3>
                    <p class="text-muted-pdacek small mb-0">${escapeHtml((f.description || "").slice(0, 88))}…</p>
                  </div>
                </div>
              </a>
            </div>`;
        })
        .join("");

      if (window.pdacekMotion?.animateStaggerGroup) {
        window.pdacekMotion.animateStaggerGroup(grid.querySelectorAll(".card-pdacek"), 0.04, 0.04);
      }
    }
  }

  document.addEventListener("DOMContentLoaded", initFacilityPage);
})();
