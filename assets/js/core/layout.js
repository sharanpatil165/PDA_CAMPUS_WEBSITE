(function () {
  function getCurrentPage() {
    const file = window.location.pathname.split("/").pop();
    return file || "index.html";
  }

  function renderNavbar() {
    const mount = document.getElementById("app-navbar");
    if (!mount) return;

    const current = getCurrentPage();
    const links = [
      { href: "index.html", label: "Home", match: ["index.html", ""] },
      { href: "search.html", label: "Search", match: ["search.html"] },
      { href: "map.html", label: "Campus Map", match: ["map.html"] },
      { href: "department.html?id=cse", label: "Departments", match: ["department.html"] },
      { href: "facilities.html", label: "Facilities", match: ["facilities.html"] }
    ];

    const navItems = links
      .map((link) => {
        const isActive = link.match.includes(current);
        return `<li class="nav-item"><a class="nav-link${isActive ? " active" : ""}" href="${link.href}"${isActive ? ' aria-current="page"' : ""}>${link.label}</a></li>`;
      })
      .join("");

    mount.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-pdacek sticky-top" aria-label="Main navigation">
        <div class="container">
          <a class="navbar-brand d-flex align-items-center gap-2" href="index.html">
            <img src="assets/img/logo.svg" alt="PDACEK Logo" width="36" height="36">
            <span>PDACEK <small class="d-none d-md-inline fw-normal text-muted-pdacek">Campus Nav</small></span>
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain" aria-controls="navMain" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="navMain">
            <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1">
              ${navItems}
              <li class="nav-item">
                <button type="button" class="btn btn-sm btn-primary ms-lg-2" data-open-chatbot>
                  🤖 Ask AI
                </button>
              </li>
              <li class="nav-item">
                <button type="button" class="btn btn-sm btn-outline-secondary ms-lg-2" data-theme-toggle aria-label="Toggle dark mode">
                  <span data-theme-icon>🌙</span> <span class="d-none d-lg-inline" data-theme-label>Dark mode</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    `;

    const chatBtn = mount.querySelector("[data-open-chatbot]");
    if (chatBtn) {
      chatBtn.addEventListener("click", () => {
        const toggle = document.getElementById("pdacek-chatbot-toggle");
        if (toggle) toggle.click();
      });
    }

    if (window.pdacekTheme?.bindThemeToggles) {
      window.pdacekTheme.bindThemeToggles();
    }
  }

  function renderFooter() {
    const mount = document.getElementById("app-footer");
    if (!mount) return;

    mount.innerHTML = `
      <footer class="footer-pdacek">
        <div class="container text-center">
          <p class="mb-1"><strong>P.D.A. College of Engineering</strong> · HKE Society · Est. 1958</p>
          <p class="mb-0">
            <a href="https://www.pdacek.ac.in" target="_blank" rel="noopener">pdacek.ac.in</a>
            · <a href="search.html">Search</a>
            · <a href="map.html">Campus Map</a>
            · Smart Campus Navigation
          </p>
        </div>
      </footer>
    `;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderNavbar();
    renderFooter();
  });
})();
