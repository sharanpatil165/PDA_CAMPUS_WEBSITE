(function () {
  function initDepartmentQuickLinks(activeId) {
    const wrap = document.getElementById("dept-quick-links");
    if (!wrap || typeof window.campusData === "undefined") return;

    wrap.innerHTML = window.campusData.departments
      .map((d) => {
        const isActive = d.id === activeId;
        const label = d.name.split("—")[0].trim();
        return `<a href="department.html?id=${encodeURIComponent(d.id)}" class="btn btn-sm ${isActive ? "btn-primary" : "btn-outline-primary"}">${window.pdacekUtils.escapeHtml(label)}</a>`;
      })
      .join("");
  }

  function initDepartmentPage() {
    const container = document.getElementById("department-detail");
    if (!container) return;

    const { escapeHtml, renderLocationImage } = window.pdacekUtils;
    const id = new URLSearchParams(window.location.search).get("id") || "cse";
    initDepartmentQuickLinks(id);

    const dept = window.getDepartment(id);
    if (!dept) {
      container.innerHTML = `<div class="container py-4"><div class="empty-state"><div class="empty-icon">🏫</div><h2>Department not found</h2><p><a href="search.html">Search campus locations</a></p></div></div>`;
      return;
    }

    const block = window.getBlock(dept.blockId);
    const relatedFacilities = window.campusData.facilities.filter((f) =>
      ["library", "canteen", "admin"].includes(f.id)
    );
    const deptImage = window.getRecordImageUrl(dept, "department");
    const deptFaculty = typeof window.getFacultyByDept === "function" ? window.getFacultyByDept(id) : [];
    const deptLabs = typeof window.getLabsByDept === "function" ? window.getLabsByDept(id) : [];

    let facultyHtml = "";
    if (deptFaculty.length > 0) {
      facultyHtml = `
        <div class="card-pdacek p-4 mb-4">
          <h2 class="h5 section-title">👨‍🏫 Faculty Roster</h2>
          <div class="faculty-roster">
            ${deptFaculty
              .map(
                (f) => `
              <div class="faculty-row">
                <div class="faculty-info">
                  <strong>${escapeHtml(f.name)}</strong>
                  <span class="text-muted-pdacek small">${escapeHtml(f.role)}</span>
                </div>
                <div class="faculty-room">
                  <span class="badge bg-secondary bg-opacity-25 text-body">${escapeHtml(f.room)}</span>
                  <small class="text-muted-pdacek">${escapeHtml(f.floor)}</small>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>`;
    }

    let labsDetailHtml = "";
    if (deptLabs.length > 0) {
      labsDetailHtml = deptLabs
        .map((l) => {
          const extraPhotos = Array.isArray(l.altPhotos) && l.altPhotos.length
            ? `<div class="d-flex flex-wrap gap-2 mt-2">${l.altPhotos
                .map((p) => renderLocationImage(`assets/img/buildings/${p}`, l.name, "sm"))
                .join("")}</div>`
            : "";
          return `
        <div class="card-pdacek p-4 mb-4">
          <div class="row g-3 align-items-center">
            <div class="col-md-4">${renderLocationImage(window.getLabImageUrl(l), l.name, "card")}</div>
            <div class="col-md-8">
              <h3 class="h6 fw-bold mb-1">${escapeHtml(l.name)}</h3>
              <p class="small text-muted-pdacek mb-1">${escapeHtml(l.description || "")}</p>
              <p class="small mb-0"><strong>Equipment:</strong> ${escapeHtml(l.equipment || "—")}</p>
              ${extraPhotos}
            </div>
          </div>
        </div>`;
        })
        .join("");
    }

    container.innerHTML = `
      <div class="detail-hero mb-4">
        <div class="container">
          <div class="detail-hero-photo mb-3">${renderLocationImage(deptImage, dept.name, "hero")}</div>
          <span class="badge-type badge-dept mb-2 d-inline-block">Department</span>
          <h1 class="display-6 fw-bold">${escapeHtml(dept.name)}</h1>
          <p class="text-muted-pdacek mb-0">${escapeHtml(block?.name || "")} · ${escapeHtml(dept.floor)}</p>
        </div>
      </div>
      <div class="container pb-5">
        <div class="row g-4">
          <div class="col-lg-8">
            <div class="card-pdacek p-4 mb-4">
              <h2 class="h5 section-title">How to reach</h2>
              <p>${escapeHtml(dept.directions)}</p>
              <a href="map.html?highlight=${encodeURIComponent(dept.blockId)}" class="btn btn-pdacek-accent">View on campus map</a>
            </div>
            ${facultyHtml}
            <div class="card-pdacek p-4 mb-4">
              <h2 class="h5 section-title">Classrooms</h2>
              <ul class="mb-0">${dept.classrooms.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
            </div>
            <div class="card-pdacek p-4 mb-4">
              <h2 class="h5 section-title">Laboratories</h2>
              <ul class="mb-0">${dept.labs.length ? dept.labs.map((l) => `<li>${escapeHtml(l)}</li>`).join("") : "<li>Shared academic &amp; seminar facilities</li>"}</ul>
            </div>
            ${labsDetailHtml}
          </div>
          <div class="col-lg-4">
            <div class="card-pdacek p-4 mb-4">
              <h2 class="h6 fw-bold mb-3">Location details</h2>
              <dl class="info-list mb-0">
                <dt>Block</dt><dd>${escapeHtml(block?.name || "—")}</dd>
                <dt>Floor</dt><dd>${escapeHtml(dept.floor)}</dd>
                <dt>HOD</dt><dd>${escapeHtml(dept.hod)}</dd>
              </dl>
            </div>
            <div class="card-pdacek p-4">
              <h2 class="h6 fw-bold mb-3">Nearby facilities</h2>
              <ul class="list-unstyled mb-0">
                ${relatedFacilities
                  .map(
                    (f) =>
                      `<li class="mb-2"><a href="facilities.html?id=${encodeURIComponent(f.id)}">${escapeHtml(f.name)}</a><br><small class="text-muted-pdacek">~3–5 min walk</small></li>`
                  )
                  .join("")}
              </ul>
            </div>
          </div>
        </div>
      </div>`;

    document.title = `${dept.name} — PDACEK Campus Nav`;
    if (window.pdacekMotion?.animateStaggerGroup) {
      window.pdacekMotion.animateStaggerGroup(container.querySelectorAll(".card-pdacek"), 0.05, 0.06);
    }
  }

  document.addEventListener("DOMContentLoaded", initDepartmentPage);
})();
