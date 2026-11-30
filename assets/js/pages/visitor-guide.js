(function () {
  const START_POINTS = [
    { id: "block-gate", label: "🚪 Main Gate (Campus Entrance)", photo: "assets/img/buildings/main-gate.jpg" },
    { id: "block-a", label: "🏛️ Admin Block (Main Tower)", photo: "assets/img/buildings/admin-tower.jpg" },
    { id: "block-m", label: "📚 Central Library", photo: "assets/img/buildings/library.jpg" },
    { id: "block-n", label: "🍔 Canteen / Services Zone", photo: "assets/img/buildings/canteen.jpg" },
    { id: "block-l", label: "🎓 First Year Block", photo: "assets/img/buildings/1st-yearblock.jpg" }
  ];

  const DESTINATIONS = [
    {
      id: "accounts",
      label: "💵 Pay Fees / Admission Office",
      title: "Accounts & Admission Section",
      blockId: "block-a",
      floor: "Ground Floor, Admin Block",
      hours: "Mon–Sat: 10:00 AM – 5:00 PM",
      photo: "assets/img/buildings/account-section.jpg",
      detailUrl: "facilities.html?id=accounts",
      fromGate: [
        "Walk straight inside from the Main Gate along the main road (~50 meters).",
        "Enter the tall Administrative Block directly ahead of you.",
        "On the Ground Floor, look for the Accounts & Admission counter."
      ],
      zone: "center"
    },
    {
      id: "admin",
      label: "🏛️ Meet Principal / Main Office",
      title: "Principal & Administrative Office",
      blockId: "block-a",
      floor: "1st – 3rd Floor, Admin Block",
      hours: "Mon–Sat: 10:00 AM – 5:00 PM",
      photo: "assets/img/buildings/admin-tower.jpg",
      detailUrl: "facilities.html?id=admin",
      fromGate: [
        "Walk straight from the Main Gate along the central road (~50 meters).",
        "Enter the Administrative Block (tall tower building).",
        "Ask at the Ground Floor reception or take the stairs/lift to the 1st–3rd Floor."
      ],
      zone: "center"
    },
    {
      id: "scholarship",
      label: "💸 Scholarship Office",
      title: "Scholarship Office",
      blockId: "block-a",
      floor: "Ground Floor, Admin Block",
      hours: "Mon–Sat: 10:00 AM – 4:00 PM",
      photo: "assets/img/buildings/scholarship-dept.jpg",
      detailUrl: "facilities.html?id=scholarship",
      fromGate: [
        "Walk straight from the Main Gate to the Administrative Block (~50 meters).",
        "Enter the Ground Floor; the Scholarship Office is right next to the Accounts section."
      ],
      zone: "center"
    },
    {
      id: "fy",
      label: "🎓 1st Year Classes (Freshers)",
      title: "First Year Engineering Block",
      blockId: "block-l",
      floor: "Ground to 2nd Floor",
      hours: "Mon–Sat: 8:30 AM – 5:00 PM",
      photo: "assets/img/buildings/1st-yearblock.jpg",
      detailUrl: "department.html?id=fy",
      fromGate: [
        "Enter the Main Gate and turn immediately left past the first parking area.",
        "Look for the First Year Block with PDA College / HKE Society signage."
      ],
      zone: "gate-left"
    },
    {
      id: "library",
      label: "📚 Central Library",
      title: "Central Library",
      blockId: "block-m",
      floor: "Ground to 3rd Floor",
      hours: "Mon–Sat: 8:00 AM – 8:00 PM",
      photo: "assets/img/buildings/library.jpg",
      detailUrl: "facilities.html?id=library",
      fromGate: [
        "Walk straight from the Main Gate past the Administrative Block (~80 meters).",
        "The Central Library is the large building straight ahead at the center of campus."
      ],
      zone: "center"
    },
    {
      id: "canteen",
      label: "🍔 Canteen / Food & Tea",
      title: "College Canteen",
      blockId: "block-n",
      floor: "Ground Floor, Services Zone",
      hours: "Mon–Sat: 7:00 AM – 7:00 PM",
      photo: "assets/img/buildings/canteen.jpg",
      detailUrl: "facilities.html?id=canteen",
      fromGate: [
        "Enter the Main Gate and take the road to your right (east side).",
        "Walk past the Architecture building toward the Student Services Zone.",
        "Follow the food court signs to the Canteen on the Ground Floor."
      ],
      zone: "east"
    },
    {
      id: "bank",
      label: "🏦 Canara Bank / ATM",
      title: "Canara Bank (Campus Branch & ATM)",
      blockId: "block-n",
      floor: "Ground Floor, Services Zone",
      hours: "Banking hours (Mon–Fri)",
      photo: "assets/img/buildings/clg-bank.jpg",
      detailUrl: "facilities.html?id=bank",
      fromGate: [
        "From the Main Gate, take the road to your right (east side).",
        "Head to the Student Services Zone near the Canteen and Xerox shop."
      ],
      zone: "east"
    },
    {
      id: "stationary",
      label: "🖨️ Xerox & Stationery",
      title: "Xerox & Stationery Shop",
      blockId: "block-n",
      floor: "Ground Floor, Services Zone",
      hours: "Mon–Sat: 8:00 AM – 5:00 PM",
      photo: "assets/img/buildings/pda-xerox.jpg",
      detailUrl: "facilities.html?id=stationary",
      fromGate: [
        "From the Main Gate, head right (east) toward the Student Services Zone.",
        "The Xerox & Stationery shop is right next to the Canara Bank and Canteen."
      ],
      zone: "east"
    },
    {
      id: "auditorium",
      label: "🎭 Auditorium (Events)",
      title: "Main Auditorium (900 Capacity)",
      blockId: "block-n",
      floor: "Ground & 1st Floor, Services Zone",
      hours: "During scheduled events",
      photo: "assets/img/buildings/auditorium.jpg",
      detailUrl: "facilities.html?id=auditorium",
      fromGate: [
        "From the Main Gate, take the east road to the right.",
        "Walk into the Student Services Zone; the large AC Auditorium is right there."
      ],
      zone: "east"
    },
    {
      id: "cse",
      label: "💻 Computer Science (CSE)",
      title: "Computer Science & Engineering",
      blockId: "block-f",
      floor: "1st to 3rd Floor, CSE Block",
      hours: "Mon–Sat: 8:30 AM – 5:00 PM",
      photo: "assets/img/buildings/cse-dept.jpg",
      detailUrl: "department.html?id=cse",
      fromGate: [
        "Walk straight from the Main Gate past the Admin Block and Central Library.",
        "At the Library junction, turn left (west) and walk ~100 meters.",
        "Look for the modern CSE Block on your left."
      ],
      zone: "west"
    },
    {
      id: "ece",
      label: "📡 Electronics (ECE)",
      title: "Electronics & Communication (ECE)",
      blockId: "block-d",
      floor: "1st & 2nd Floor, ECE Block",
      hours: "Mon–Sat: 8:30 AM – 5:00 PM",
      photo: "assets/img/buildings/ece-dept.jpg",
      detailUrl: "department.html?id=ece",
      fromGate: [
        "Walk straight from the Main Gate past the Central Library.",
        "Turn left (west) and take the path north past CSE/ISE.",
        "Look for the ECE Block with the antenna display near the entrance."
      ],
      zone: "north-west"
    },
    {
      id: "eee",
      label: "⚡ Electrical (EEE)",
      title: "Electrical & Electronics (EEE)",
      blockId: "block-e",
      floor: "Ground & 1st Floor, EEE Block",
      hours: "Mon–Sat: 8:30 AM – 5:00 PM",
      photo: "assets/img/buildings/eee-dept.jpg",
      detailUrl: "department.html?id=eee",
      fromGate: [
        "Walk straight past the Central Library, turn left, and head north.",
        "The EEE Block is right next to the ECE Block."
      ],
      zone: "north-west"
    },
    {
      id: "civil",
      label: "🏗️ Civil Engineering",
      title: "Civil Engineering Department",
      blockId: "block-b",
      floor: "Ground & 1st Floor, Civil Block",
      hours: "Mon–Sat: 8:30 AM – 5:00 PM",
      photo: "assets/img/buildings/civil-dept.jpg",
      detailUrl: "department.html?id=civil",
      fromGate: [
        "Walk straight past the Library, turn left (west), then head north to the far north-west end.",
        "Look for the Civil Engineering & Structural Lab signage."
      ],
      zone: "north"
    },
    {
      id: "mech",
      label: "⚙️ Mechanical & Auto",
      title: "Mechanical & Automobile Engineering",
      blockId: "block-c",
      floor: "Ground to 2nd Floor, Mech Block",
      hours: "Mon–Sat: 8:30 AM – 5:00 PM",
      photo: "assets/img/buildings/mechanical-dept.jpg",
      detailUrl: "department.html?id=mech",
      fromGate: [
        "Walk straight past the Library, turn slightly left and head north past EEE.",
        "Look for the Mechanical workshops and Automobile signage."
      ],
      zone: "north"
    },
    {
      id: "parking-1",
      label: "🅿️ Visitor Parking",
      title: "Gate Parking Zones (West & East)",
      blockId: "block-gate",
      floor: "Ground Level (Near Main Gate)",
      hours: "24/7",
      photo: "assets/img/buildings/main-gate.jpg",
      detailUrl: "facilities.html?id=parking-1",
      fromGate: [
        "Immediately after entering the Main Gate, parking is available on both your left (near First Year Block) and right (near Architecture)."
      ],
      zone: "gate"
    }
  ];

  function buildSteps(fromId, dest) {
    if (fromId === dest.blockId) {
      return [
        `You are already at or right next to ${dest.title}!`,
        `Head to ${dest.floor}.`
      ];
    }
    if (fromId === "block-gate") {
      return dest.fromGate;
    }

    const startObj = START_POINTS.find((s) => s.id === fromId);
    const startName = startObj ? startObj.label.replace(/^[^\s]+\s/, "") : "your current spot";

    const zoneHints = {
      center: "Head toward the central main road between the Admin Block and Central Library.",
      east: "Walk toward the East side (Student Services Zone near the Canteen and Bank).",
      west: "Walk to the Central Library junction and head west toward the CSE/ISE buildings.",
      "north-west": "Walk past the Central Library, turn west, and head north toward ECE/EEE.",
      north: "Walk past the Central Library and continue north toward the Civil/Mechanical workshops.",
      "gate-left": "Walk south back toward the Main Gate; the First Year Block is on the right before you exit.",
      gate: "Walk south along the central road back toward the Main Gate."
    };

    return [
      `Start from ${startName}.`,
      zoneHints[dest.zone] || "Follow the main campus road signs.",
      `Look for ${dest.title} (${dest.floor}).`
    ];
  }

  function initVisitorGuide() {
    const root = document.getElementById("visitor-guide-app");
    if (!root) return;

    const { escapeHtml } = window.pdacekUtils;
    const placeholder =
      typeof window.getPlaceholderImageUrl === "function"
        ? window.getPlaceholderImageUrl()
        : "assets/img/buildings/placeholder.svg";

    const fromSelect = document.getElementById("vg-from");
    const toSelect = document.getElementById("vg-to");
    const outputEl = document.getElementById("vg-output");
    const intentBtns = document.querySelectorAll("[data-vg-intent]");

    if (!fromSelect || !toSelect || !outputEl) return;

    fromSelect.innerHTML = START_POINTS.map(
      (s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.label)}</option>`
    ).join("");

    toSelect.innerHTML = DESTINATIONS.map(
      (d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.label)}</option>`
    ).join("");

    let isSpeaking = false;

    function stopSpeech() {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      isSpeaking = false;
      const btn = document.getElementById("vg-speak-btn");
      if (btn) btn.textContent = "🔊 Speak Directions";
    }

    function renderRoute() {
      stopSpeech();
      const fromId = fromSelect.value;
      const toId = toSelect.value;
      const startObj = START_POINTS.find((s) => s.id === fromId) || START_POINTS[0];
      const dest = DESTINATIONS.find((d) => d.id === toId) || DESTINATIONS[0];
      const steps = buildSteps(fromId, dest);

      intentBtns.forEach((b) => {
        b.classList.toggle("active", b.dataset.vgIntent === dest.id);
      });

      const gmUrl =
        "https://www.google.com/maps/dir/?api=1&destination=P.D.A.+College+of+Engineering,+Kalaburagi,+Karnataka&travelmode=walking";

      outputEl.innerHTML = `
        <div class="vg-route-card">
          <div class="row g-3 align-items-center mb-3">
            <div class="col-md-5">
              <div class="vg-landmark-pair">
                <div class="vg-landmark-box">
                  <span class="vg-landmark-tag">You are at</span>
                  <img src="${escapeHtml(startObj.photo)}" alt="${escapeHtml(startObj.label)}" onerror="this.onerror=null;this.src='${escapeHtml(placeholder)}';">
                  <small>${escapeHtml(startObj.label)}</small>
                </div>
                <div class="vg-arrow" aria-hidden="true">→</div>
                <div class="vg-landmark-box">
                  <span class="vg-landmark-tag vg-landmark-tag--dest">Destination</span>
                  <img src="${escapeHtml(dest.photo)}" alt="${escapeHtml(dest.title)}" onerror="this.onerror=null;this.src='${escapeHtml(placeholder)}';">
                  <small>${escapeHtml(dest.title)}</small>
                </div>
              </div>
            </div>
            <div class="col-md-7">
              <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                <span class="badge bg-primary">${escapeHtml(dest.floor)}</span>
                <span class="badge bg-secondary bg-opacity-25 text-body">${escapeHtml(dest.hours)}</span>
              </div>
              <h3 class="h5 fw-bold mb-2">${escapeHtml(dest.title)}</h3>
              <ol class="vg-steps mb-3">
                ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
              </ol>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" id="vg-speak-btn" class="btn btn-sm btn-pdacek-accent">
                  🔊 Speak Directions
                </button>
                <a href="map.html?highlight=${encodeURIComponent(dest.blockId)}" class="btn btn-sm btn-outline-primary">
                  🗺️ Show on Map
                </a>
                <a href="${escapeHtml(dest.detailUrl)}" class="btn btn-sm btn-outline-secondary">
                  ℹ️ More Details
                </a>
                <a href="${gmUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-success">
                  🧭 Google Maps Walk
                </a>
              </div>
            </div>
          </div>
        </div>
      `;

      const speakBtn = document.getElementById("vg-speak-btn");
      if (speakBtn) {
        speakBtn.addEventListener("click", () => {
          if (!("speechSynthesis" in window)) {
            alert("Voice readout is not supported in this browser.");
            return;
          }
          if (isSpeaking) {
            stopSpeech();
            return;
          }
          const text = `Directions to ${dest.title}, located on ${dest.floor}. ${steps.join(" ")}`;
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = "en-IN";
          utterance.rate = 0.95;
          utterance.onend = () => {
            isSpeaking = false;
            speakBtn.textContent = "🔊 Speak Directions";
          };
          utterance.onerror = () => {
            isSpeaking = false;
            speakBtn.textContent = "🔊 Speak Directions";
          };
          isSpeaking = true;
          speakBtn.textContent = "⏹️ Stop Speaking";
          window.speechSynthesis.speak(utterance);
        });
      }
    }

    fromSelect.addEventListener("change", renderRoute);
    toSelect.addEventListener("change", renderRoute);

    intentBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const destId = btn.dataset.vgIntent;
        if (destId) {
          toSelect.value = destId;
          renderRoute();
          outputEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });

    renderRoute();
  }

  document.addEventListener("DOMContentLoaded", initVisitorGuide);
})();
