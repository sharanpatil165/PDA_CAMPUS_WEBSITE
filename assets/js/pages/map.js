(function () {
  const CAMPUS_CENTER = [17.3297, 76.8343];

  // Representative campus coordinates around PDACEK (17.3297, 76.8343)
  const BLOCK_PINS = {
    "block-gate": { coords: [17.3282, 76.8343], label: "Main Gate", emoji: "🚪" },
    "block-l": { coords: [17.3286, 76.8336], label: "FY Block", emoji: "🎓" },
    "block-p": { coords: [17.3286, 76.8351], label: "Architecture", emoji: "📐" },
    "block-a": { coords: [17.3291, 76.8343], label: "Admin Block", emoji: "🏛️" },
    "block-m": { coords: [17.3297, 76.8343], label: "Library", emoji: "📚" },
    "block-k": { coords: [17.3297, 76.8352], label: "Sciences", emoji: "⚗️" },
    "block-f": { coords: [17.3298, 76.8330], label: "CSE / CSD", emoji: "💻" },
    "block-g": { coords: [17.3298, 76.8336], label: "ISE / AIML", emoji: "🖥️" },
    "block-d": { coords: [17.3304, 76.8333], label: "ECE / EIE", emoji: "📡" },
    "block-e": { coords: [17.3304, 76.8339], label: "EEE", emoji: "⚡" },
    "block-b": { coords: [17.3310, 76.8332], label: "Civil", emoji: "🏗️" },
    "block-c": { coords: [17.3310, 76.8339], label: "Mech / Auto", emoji: "⚙️" },
    "block-i": { coords: [17.3310, 76.8346], label: "CCT", emoji: "🧱" },
    "block-n": { coords: [17.3293, 76.8358], label: "Canteen & Services", emoji: "🍔" },
    "block-o": { coords: [17.3304, 76.8358], label: "Hostel", emoji: "🏠" }
  };

  const ROUTE_STEPS = {
    "block-gate": ["You are at the Main Gate entry point."],
    "block-a": [
      "Start at the Main Gate.",
      "Walk straight along the central road for ~50 meters.",
      "The Admin Block is directly in front of you."
    ],
    "block-l": [
      "Start at the Main Gate.",
      "Enter campus and bear left past Parking 1.",
      "The First Year Block is on your left."
    ],
    "block-p": [
      "Start at the Main Gate.",
      "Enter campus and bear right past Parking 2.",
      "The School of Architecture (PDSSSA) is on your right."
    ],
    "block-m": [
      "Start at the Main Gate.",
      "Walk straight past the Admin Block.",
      "The Central Library is ahead at the academic core."
    ],
    "block-k": [
      "Start at the Main Gate.",
      "Walk straight past the Admin Block and Library.",
      "Turn right (east) toward the Basic Sciences Block."
    ],
    "block-n": [
      "Start at the Main Gate.",
      "Take the east service road past Architecture.",
      "Canteen, Canara Bank, Auditorium, and SAC are in the Student Services Zone."
    ],
    "block-o": [
      "Start at the Main Gate.",
      "Head east past the Student Services Zone and continue north to the Hostels."
    ],
    "block-f": [
      "Start at the Main Gate.",
      "Walk straight to the Library junction, then turn left (west).",
      "The CSE Block is in the West Academic Zone."
    ],
    "block-g": [
      "Start at the Main Gate.",
      "Walk straight to the Library junction, then turn left (west) toward ISE / AIML."
    ],
    "block-d": [
      "Start at the Main Gate.",
      "Walk past the Library, turn left and head north past CSE/ISE to the ECE Block."
    ],
    "block-e": [
      "Start at the Main Gate.",
      "Walk past the Library, turn left and head north to the EEE Block next to ECE."
    ],
    "block-b": [
      "Start at the Main Gate.",
      "Walk straight past the Library, head north-west to the Civil Engineering Block."
    ],
    "block-c": [
      "Start at the Main Gate.",
      "Walk straight past the Library and continue north past EEE to Mechanical & Automobile."
    ],
    "block-i": [
      "Start at the Main Gate.",
      "Walk straight north along the central road to the Ceramic & Cement Technology Block."
    ]
  };

  function initMapPage() {
    const mapEl = document.getElementById("campus-leaflet-map");
    const sidebar = document.getElementById("map-sidebar-content");
    if (!mapEl || !sidebar) return;

    if (!window.L || typeof window.L.map !== "function" || typeof window.L.tileLayer !== "function") {
      sidebar.innerHTML = `<p class="text-danger small mb-0">Map library failed to load. Please check your internet connection or use the Google Map below.</p>`;
      return;
    }

    const { escapeHtml, renderLocationImage } = window.pdacekUtils;
    const highlightId = new URLSearchParams(window.location.search).get("highlight");

    const streetLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 20,
      attribution: "&copy; OpenStreetMap contributors"
    });

    const satelliteLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 20,
        attribution: "Tiles &copy; Esri"
      }
    );

    const map = L.map(mapEl, {
      center: CAMPUS_CENTER,
      zoom: 17,
      layers: [streetLayer],
      zoomControl: true
    });

    L.control
      .layers(
        { "🗺️ Street Map": streetLayer, "🛰️ Satellite": satelliteLayer },
        null,
        { position: "topright" }
      )
      .addTo(map);

    let activeBlockId = null;
    let routeLine = null;
    let userCoords = null;
    let userMarker = null;
    const markers = {};

    // Custom GPS Locate Me button
    const LocateControl = L.Control.extend({
      options: { position: "topleft" },
      onAdd() {
        const btn = L.DomUtil.create("button", "leaflet-locate-btn");
        btn.type = "button";
        btn.textContent = "📍 Locate Me";
        btn.title = "Show my current GPS location on campus";
        L.DomEvent.disableClickPropagation(btn);
        btn.addEventListener("click", () => {
          if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser.");
            return;
          }
          btn.textContent = "⏳ Locating…";
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              btn.textContent = "📍 Locate Me";
              userCoords = [pos.coords.latitude, pos.coords.longitude];
              if (userMarker) userMarker.remove();
              userMarker = L.marker(userCoords, {
                icon: L.divIcon({
                  className: "",
                  html: '<div class="leaflet-user-dot" title="You are here"></div>',
                  iconSize: [16, 16],
                  iconAnchor: [8, 8]
                })
              })
                .addTo(map)
                .bindTooltip("You are here", { direction: "top" });
              map.flyTo(userCoords, 18, { duration: 0.8 });
              if (activeBlockId) drawRoute(activeBlockId);
            },
            () => {
              btn.textContent = "📍 Locate Me";
              alert("Unable to access your GPS location. Please allow location permission.");
            },
            { enableHighAccuracy: true, timeout: 8000 }
          );
        });
        return btn;
      }
    });
    map.addControl(new LocateControl());

    function createPinIcon(blockId, isActive) {
      const pin = BLOCK_PINS[blockId] || { label: blockId, emoji: "📍" };
      return L.divIcon({
        className: "",
        html: `<div class="leaflet-block-pin${isActive ? " active" : ""}"><span>${pin.emoji}</span><span>${escapeHtml(pin.label)}</span></div>`,
        iconSize: null
      });
    }

    function drawRoute(blockId) {
      if (routeLine) {
        routeLine.remove();
        routeLine = null;
      }
      const dest = BLOCK_PINS[blockId]?.coords;
      const start = userCoords || BLOCK_PINS["block-gate"]?.coords;
      if (!dest || !start || (start[0] === dest[0] && start[1] === dest[1])) return;

      routeLine = L.polyline([start, dest], {
        color: "#2563a8",
        weight: 4,
        dashArray: "8, 8",
        opacity: 0.9
      }).addTo(map);
    }

    function showBlockInfo(blockId) {
      const block = window.getBlock(blockId);
      if (!block) return;

      activeBlockId = blockId;
      Object.keys(markers).forEach((id) => {
        markers[id].setIcon(createPinIcon(id, id === blockId));
      });

      const coords = BLOCK_PINS[blockId]?.coords;
      if (coords) {
        map.flyTo(coords, 18, { duration: 0.7 });
      }
      drawRoute(blockId);

      const { departments, facilities, classrooms } = window.getItemsInBlock(blockId);
      const blockImg = window.getRecordImageUrl(block, "block");
      let html = `${renderLocationImage(blockImg, block.name, "card")}
        <h3 class="h5 fw-bold mt-3">${escapeHtml(block.name)}</h3>
        <p class="small text-muted-pdacek mb-3">${escapeHtml(block.description)}</p>`;

      const steps = ROUTE_STEPS[blockId];
      if (steps) {
        html += `<div class="card route-steps-card p-3 mb-3">
          <h4 class="h6 fw-bold mb-2">🚶 Walking Route (${userCoords ? "From Your GPS" : "From Main Gate"})</h4>
          <ol class="list-unstyled mb-0 d-flex flex-column gap-2">`;
        steps.forEach((step) => {
          let icon = "🐾";
          if (step.includes("straight")) icon = "⬆️";
          else if (step.includes("left")) icon = "👈";
          else if (step.includes("right")) icon = "👉";
          else if (step.includes("Start")) icon = "🚶";
          else if (step.includes("Library") || step.includes("Block") || step.includes("Zone")) icon = "📍";

          html += `<li class="route-step-item">
            <span class="route-step-icon">${icon}</span>
            <div>${escapeHtml(step)}</div>
          </li>`;
        });
        html += `</ol></div>`;
      }

      if (departments.length) {
        html += `<h4 class="h6 mt-3">Departments</h4><ul class="small mb-0">`;
        departments.forEach((d) => {
          html += `<li><a href="department.html?id=${encodeURIComponent(d.id)}">${escapeHtml(d.name)}</a></li>`;
        });
        html += `</ul>`;
      }
      if (facilities.length) {
        html += `<h4 class="h6 mt-3">Facilities</h4><ul class="small mb-0">`;
        facilities.forEach((f) => {
          html += `<li><a href="facilities.html?id=${encodeURIComponent(f.id)}">${escapeHtml(f.name)}</a></li>`;
        });
        html += `</ul>`;
      }
      if (classrooms.length) {
        html += `<h4 class="h6 mt-3">Classrooms</h4><ul class="small mb-0">`;
        classrooms.forEach((c) => {
          html += `<li>${escapeHtml(c.name)}</li>`;
        });
        html += `</ul>`;
      }

      sidebar.innerHTML = html;
      if (window.pdacekMotion?.animateElement) {
        window.pdacekMotion.animateElement(sidebar, { opacity: [0.6, 1], y: [8, 0] }, { duration: 0.35 });
      }
    }

    Object.entries(BLOCK_PINS).forEach(([blockId, pin]) => {
      const block = window.getBlock(blockId);
      const marker = L.marker(pin.coords, { icon: createPinIcon(blockId, false) })
        .addTo(map)
        .bindTooltip(block?.name || pin.label, { direction: "top", offset: [0, -14] });
      marker.on("click", () => showBlockInfo(blockId));
      markers[blockId] = marker;
    });

    if (highlightId && window.getBlock(highlightId)) {
      showBlockInfo(highlightId);
    }
  }

  document.addEventListener("DOMContentLoaded", initMapPage);
})();
