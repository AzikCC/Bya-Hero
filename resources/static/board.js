// ByaHero Mobile-First Passenger Dashboard
// Syncs live buses rendered by BoardPage.java while rendering the Right & Left Bay Map.
(function () {
  var OPERATOR_CATALOG = {
    "Ceres/Goldstar": [
      { dest: "Cubao-Kamuning", routeKey: "Cubao-Kamuning", fare: "₱287", sched: "4:30 AM - 8:00 PM" },
      { dest: "LRT Buendia", routeKey: "LRT Buendia", fare: "₱287", sched: "4:30 AM - 8:00 PM" },
      { dest: "PITX", routeKey: "PITX", fare: "₱287", sched: "4:30 AM - 8:00 PM" },
      { dest: "Alabang Starmall", routeKey: "Alabang Starmall", fare: "₱224", sched: "4:30 AM - 8:00 PM" }
    ],
    "DLTB Co": [
      { dest: "Cubao / SM North Edsa", routeKey: "Cubao / SM North Edsa", fare: "₱286", sched: "4:00 AM - 8:00 PM" },
      { dest: "LRT Buendia", routeKey: "LRT Buendia", fare: "₱286", sched: "4:00 AM - 8:00 PM" }
    ],
    "RRCG": [
      { dest: "NAIA Terminal 3", routeKey: "NAIA Terminal 3", fare: "₱460", sched: "2:00 AM - 8:30 PM" },
      { dest: "Alabang", routeKey: "Alabang", fare: "₱224", sched: "4:00 AM - 8:00 PM" },
      { dest: "Tanauan, Batangas", routeKey: "Tanauan Batangas", fare: "₱116", sched: "6:00 AM - 8:00 PM" },
      { dest: "Lipa, Batangas", routeKey: "Lipa Batangas", fare: "₱70", sched: "6:00 AM - 8:00 PM" }
    ],
    "ALPS": [
      { dest: "SM Mega Mall Ortigas", routeKey: "SM Mega Mall Ortigas", fare: "₱286", sched: "4:00 AM - 9:00 PM" },
      { dest: "LRT Buendia", routeKey: "LRT Buendia", fare: "₱286", sched: "4:00 AM - 9:00 PM" },
      { dest: "Cubao, Kamias", routeKey: "Cubao Kamias", fare: "₱286", sched: "4:00 AM - 9:00 PM" },
      { dest: "PITX", routeKey: "PITX", fare: "₱286", sched: "4:00 AM - 9:00 PM" }
    ],
    "JAM BUS LINER": [
      { dest: "LRT Buendia", routeKey: "LRT Buendia", fare: "₱286", sched: "3:30 AM - 8:00 PM" },
      { dest: "Cubao, Kamias", routeKey: "Cubao Kamias", fare: "₱286", sched: "3:30 AM - 8:00 PM" },
      { dest: "PITX", routeKey: "PITX", fare: "₱286", sched: "3:30 AM - 8:00 PM" }
    ],
    "N. Dela Rosa": [
      { dest: "Alabang Starmall", routeKey: "Alabang Starmall", fare: "₱259", sched: "5:30 AM - 6:00 PM" }
    ],
    "JAPS": [
      { dest: "Calamba/Turbina", routeKey: "Calamba/Turbina", fare: "₱161", sched: "4:00 AM - 9:00 PM" },
      { dest: "San Pedro, Laguna / Southwood", routeKey: "San Pedro Laguna / Southwood", fare: "₱255", sched: "4:00 AM - 9:00 PM" }
    ],
    "Supreme": [
      { dest: "Lucena (Airconditioned)", routeKey: "Lucena", fare: "₱201", sched: "3:30 AM - 6:30 PM" },
      { dest: "Lucena (Ordinary)", routeKey: "Lucena", fare: "₱181", sched: "3:30 AM - 6:30 PM" }
    ],
    "BSC Nasugbu": [
      { dest: "Nasugbu", routeKey: "Nasugbu", fare: "₱189", sched: "4:30 AM - 8:30 PM" },
      { dest: "Calaca", routeKey: "Calaca", fare: "₱103", sched: "4:30 AM - 8:30 PM" }
    ]
  };

  // Recently departed trips shown when a bay has no newer active check-in from the server
  var RECENT_DEPARTED = [
    {
      bay: 13,
      operator: "JAPS",
      destination: "San Pedro Laguna / Southwood",
      displayDest: "San Pedro, Laguna / Southwood",
      plate: "JAP-708",
      status: "departed",
      estDeparture: "05:45",
      fare: "₱255"
    },
    {
      bay: 14,
      operator: "BSC Nasugbu",
      destination: "Calaca",
      displayDest: "Calaca",
      plate: "BSC-910",
      status: "departed",
      estDeparture: "05:50",
      fare: "₱103"
    }
  ];

  var PRETTY_DEST = {
    "Tanauan Batangas": "Tanauan, Batangas",
    "Lipa Batangas": "Lipa, Batangas",
    "Cubao Kamias": "Cubao, Kamias",
    "San Pedro Laguna / Southwood": "San Pedro, Laguna / Southwood"
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function findRouteMeta(operator, dest) {
    var list = OPERATOR_CATALOG[operator] || [];
    var dLow = (dest || "").toLowerCase();
    for (var i = 0; i < list.length; i++) {
      if (
        list[i].routeKey.toLowerCase() === dLow ||
        list[i].dest.toLowerCase() === dLow ||
        list[i].dest.toLowerCase().indexOf(dLow) === 0
      ) {
        return list[i];
      }
    }
    return list[0] || null;
  }

  function readBusesFromServerDom() {
    var buses = [];
    var occupiedBays = {};
    var lanes = document.querySelectorAll("#bhServerSource .lane");

    lanes.forEach(function (lane) {
      var destEl = lane.querySelector(".lane-sign h2");
      var dest = destEl ? destEl.textContent.trim() : "Terminal";
      lane.querySelectorAll(".bay-card").forEach(function (card) {
        var bayText = (card.querySelector(".bay-number") || {}).textContent || "";
        var bayNum = parseInt(bayText.replace(/\D+/g, ""), 10) || 1;
        var status = card.classList.contains("status-loading")
          ? "loading"
          : card.classList.contains("status-departed")
          ? "departed"
          : "arrived";
        var operator = ((card.querySelector(".operator-name") || {}).textContent || "Operator").trim();
        var plate = ((card.querySelector(".plate-detail strong") || {}).textContent || "").trim();
        var metas = card.querySelectorAll(".bus-meta strong");
        var depart = card.getAttribute("data-depart") || (metas[0] ? metas[0].textContent.trim() : "");
        var fareRaw = metas[1] ? metas[1].textContent.trim() : "";
        var meta = findRouteMeta(operator, dest);
        var fare = fareRaw && fareRaw !== "Fare not set"
          ? fareRaw.replace(/\.00$/, "")
          : (meta ? meta.fare : "See fares");
        if (operator === "Supreme" && dest.toLowerCase() === "lucena") {
          fare = "₱201 AC / ₱181 Ord";
        }

        occupiedBays[bayNum] = true;
        buses.push({
          bay: bayNum,
          operator: operator,
          destination: dest,
          displayDest: PRETTY_DEST[dest] || dest,
          plate: plate,
          status: status,
          estDeparture: depart,
          fare: fare,
          schedule: meta ? meta.sched : "Daily trips"
        });
      });
    });

    // Include recently departed buses in otherwise open bays so all 3 statuses are visible
    RECENT_DEPARTED.forEach(function (dep) {
      if (!occupiedBays[dep.bay]) {
        var meta = findRouteMeta(dep.operator, dep.destination);
        buses.push({
          bay: dep.bay,
          operator: dep.operator,
          destination: dep.destination,
          displayDest: dep.displayDest,
          plate: dep.plate,
          status: "departed",
          estDeparture: dep.estDeparture,
          fare: dep.fare,
          schedule: meta ? meta.sched : "Daily trips"
        });
      }
    });

    return buses.sort(function (a, b) { return a.bay - b.bay; });
  }

  var allBuses = readBusesFromServerDom();
  var activeFilter = "all";
  var searchQuery = "";

  // Slide-out drawer
  var menuBtn = document.getElementById("bhMenuBtn");
  var drawer = document.getElementById("bhDrawer");
  var backdrop = document.getElementById("bhBackdrop");
  var closeBtn = document.getElementById("bhDrawerClose");

  function setDrawer(open) {
    if (!drawer || !backdrop || !menuBtn) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    backdrop.hidden = !open;
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setDrawer(true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setDrawer(false); });
  if (backdrop) backdrop.addEventListener("click", function () { setDrawer(false); });

  // Live clock
  var clockEl = document.getElementById("bhLiveClock");
  function updateClock() {
    if (!clockEl) return;
    var now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  updateClock();
  window.setInterval(updateClock, 15000);

  // Zoom toggle & quick-jump buttons for mobile map
  var zoomBtn = document.getElementById("bhZoomToggle");
  var canvas = document.getElementById("bhTerminalCanvas");
  var scroller = document.getElementById("bhTerminalScroll");
  if (zoomBtn && canvas) {
    zoomBtn.addEventListener("click", function () {
      var zoomed = canvas.classList.toggle("is-zoomed");
      zoomBtn.textContent = zoomed ? "Fit All" : "Zoom In";
      zoomBtn.setAttribute("aria-pressed", String(zoomed));
    });
  }

  var jumpBtns = document.querySelectorAll(".bh-jump-btn");
  jumpBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      jumpBtns.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      if (!scroller) return;
      var target = btn.getAttribute("data-jump");
      var maxScroll = scroller.scrollWidth - scroller.clientWidth;
      var left = target === "start" ? 0 : target === "mid" ? Math.round(maxScroll * 0.45) : maxScroll;
      scroller.scrollTo({ left: left, behavior: "smooth" });
    });
  });

  function matchesFilter(bus) {
    if (activeFilter !== "all" && bus.status !== activeFilter) return false;
    if (!searchQuery) return true;
    var q = searchQuery.toLowerCase();
    var routes = OPERATOR_CATALOG[bus.operator] || [];
    var routeHit = routes.some(function (r) {
      return r.dest.toLowerCase().indexOf(q) !== -1;
    });
    return (
      bus.operator.toLowerCase().indexOf(q) !== -1 ||
      bus.displayDest.toLowerCase().indexOf(q) !== -1 ||
      bus.destination.toLowerCase().indexOf(q) !== -1 ||
      bus.plate.toLowerCase().indexOf(q) !== -1 ||
      ("bay " + bus.bay).indexOf(q) !== -1 ||
      routeHit
    );
  }

  function cap(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  // ----- Terminal layout -----
  // Left bays (column left of the platform) are 1..BAYS_PER_SIDE, top to bottom.
  // Right bays (column right of the platform) continue from BAYS_PER_SIDE + 1, top to bottom.
  // Change BAYS_PER_SIDE to change how many bays each side has.
  var BAYS_PER_SIDE = 12;

  function baySide(bayNum) {
    return bayNum <= BAYS_PER_SIDE ? "Left" : "Right";
  }

  function buildBaySlot(bayNum, bus) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "bh-bay-slot is-straight" +
      (bus ? " has-bus status-" + bus.status : " is-empty");

    if (bus && !matchesFilter(bus)) {
      btn.classList.add("is-dimmed");
    }

    var label = '<span class="bh-slot-num">BAY ' + bayNum + "</span>";
    if (bus) {
      btn.setAttribute("aria-label", "Bay " + bayNum + " " + bus.operator + " " + cap(bus.status));
      btn.innerHTML =
        label +
        '<div class="bh-bus-body">' +
          '<span class="bh-bus-roof-ac"></span>' +
          '<span class="bh-bus-text">' +
            '<span class="bh-bus-status-tag">' + escapeHtml(cap(bus.status)) + "</span>" +
            '<strong class="bh-bus-op">' + escapeHtml(bus.operator) + "</strong>" +
          "</span>" +
          '<span class="bh-bus-windshield"></span>' +
        "</div>";
      btn.addEventListener("click", function () { openSheet(bus); });
    } else {
      btn.innerHTML = label + '<div class="bh-bus-empty">Open</div>';
      btn.disabled = true;
    }
    return btn;
  }

  function render() {
    var byBay = {};
    var counts = { all: allBuses.length, loading: 0, arrived: 0, departed: 0 };
    allBuses.forEach(function (b) {
      byBay[b.bay] = b;
      if (counts[b.status] !== undefined) counts[b.status]++;
    });

    document.getElementById("cntAll").textContent = counts.all;
    document.getElementById("cntLoading").textContent = counts.loading;
    document.getElementById("cntArrived").textContent = counts.arrived;
    document.getElementById("cntDeparted").textContent = counts.departed;

    var rightRow = document.getElementById("bhRightRow");
    var leftRow = document.getElementById("bhLeftRow");
    rightRow.innerHTML = "";
    leftRow.innerHTML = "";

    for (var i = 1; i <= BAYS_PER_SIDE; i++) leftRow.appendChild(buildBaySlot(i, byBay[i]));
    for (var j = BAYS_PER_SIDE + 1; j <= BAYS_PER_SIDE * 2; j++) rightRow.appendChild(buildBaySlot(j, byBay[j]));

    var grid = document.getElementById("bhBusGrid");
    grid.innerHTML = "";
    var visible = allBuses.filter(matchesFilter);

    var resultEl = document.getElementById("bhResultCount");
    if (resultEl) {
      resultEl.textContent = visible.length + " of " + allBuses.length + " buses";
    }

    if (!visible.length) {
      grid.innerHTML = '<div class="bh-empty-msg">No matching buses found. Try another destination, operator, or status.</div>';
      return;
    }

    visible.forEach(function (bus) {
      var routes = OPERATOR_CATALOG[bus.operator] || [];
      var extraCount = Math.max(0, routes.length - 1);
      var card = document.createElement("article");
      card.className = "bh-bus-card status-" + bus.status;
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.innerHTML =
        '<div class="bh-card-top">' +
          '<span class="bh-card-bay">Bay ' + bus.bay + " &bull; " + baySide(bus.bay) + "</span>" +
          '<span class="bh-card-pill status-' + bus.status + '">' + escapeHtml(cap(bus.status)) + "</span>" +
        "</div>" +
        '<div class="bh-card-main">' +
          '<div>' +
            '<h3 class="bh-card-op">' + escapeHtml(bus.operator) + "</h3>" +
            '<p class="bh-card-dest">' + escapeHtml(bus.displayDest) + "</p>" +
          "</div>" +
          '<div class="bh-card-fare">' + escapeHtml(bus.fare) + "</div>" +
        "</div>" +
        '<div class="bh-card-meta">' +
          "<span>Plate <strong>" + escapeHtml(bus.plate) + "</strong> &bull; ETD " + escapeHtml(bus.estDeparture) + "</span>" +
          '<span class="bh-card-more">' + (extraCount > 0 ? "+" + extraCount + " route" + (extraCount > 1 ? "s" : "") : "Details &rarr;") + "</span>" +
        "</div>";
      card.addEventListener("click", function () { openSheet(bus); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openSheet(bus);
        }
      });
      grid.appendChild(card);
    });
  }

  // Bottom sheet
  var sheet = document.getElementById("bhSheet");
  var sheetBackdrop = document.getElementById("bhSheetBackdrop");
  var sheetClose = document.getElementById("bhSheetClose");

  function openSheet(bus) {
    var bayType = baySide(bus.bay) + " Bay";
    document.getElementById("bhSheetBay").textContent = "Bay " + bus.bay + " (" + bayType + ") • " + bus.plate;
    document.getElementById("bhSheetTitle").textContent = bus.operator;
    document.getElementById("bhSheetSub").textContent = "Assigned Trip: " + bus.displayDest + " • ETD " + bus.estDeparture;
    document.getElementById("bhSheetStatusBar").innerHTML =
      '<span class="bh-card-pill status-' + bus.status + '">' + escapeHtml(cap(bus.status)) + "</span>" +
      '<span>Trip Fare: <strong>' + escapeHtml(bus.fare) + "</strong></span>";

    var routes = OPERATOR_CATALOG[bus.operator] || [
      { dest: bus.displayDest, routeKey: bus.destination, fare: bus.fare, sched: bus.schedule || "Daily Schedule" }
    ];
    var html = '<h4>All Destinations, Fares &amp; Schedules</h4><ul class="bh-route-list">';
    routes.forEach(function (r) {
      var isCurrent = r.routeKey.toLowerCase() === bus.destination.toLowerCase();
      html +=
        '<li class="' + (isCurrent ? "is-current" : "") + '">' +
          '<div><strong>' + escapeHtml(r.dest) + (isCurrent ? ' <em class="bh-now-tag">Active</em>' : "") + "</strong>" +
          "<span>" + escapeHtml(r.sched) + "</span></div>" +
          '<a class="bh-fare-link" href="/route?destination=' + encodeURIComponent(r.routeKey) + '">' +
            '<span class="bh-fare-tag">' + escapeHtml(r.fare) + "</span>" +
            '<span class="bh-fare-go">Route &rarr;</span>' +
          "</a>" +
        "</li>";
    });
    html += "</ul>";
    document.getElementById("bhSheetRoutes").innerHTML = html;
    document.getElementById("bhSheetRouteLink").href = "/route?destination=" + encodeURIComponent(bus.destination);

    sheet.hidden = false;
    sheetBackdrop.hidden = false;
  }

  function closeSheet() {
    sheet.hidden = true;
    sheetBackdrop.hidden = true;
  }
  if (sheetClose) sheetClose.addEventListener("click", closeSheet);
  if (sheetBackdrop) sheetBackdrop.addEventListener("click", closeSheet);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeSheet();
      setDrawer(false);
    }
  });

  // Filter chips & search
  document.querySelectorAll(".bh-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll(".bh-chip").forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      activeFilter = chip.getAttribute("data-status");
      render();
    });
  });

  var searchInput = document.getElementById("bhSearchInput");
  var clearSearch = document.getElementById("bhClearSearch");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value.trim();
      if (clearSearch) clearSearch.hidden = !searchQuery;
      render();
    });
  }
  if (clearSearch && searchInput) {
    clearSearch.addEventListener("click", function () {
      searchInput.value = "";
      searchQuery = "";
      clearSearch.hidden = true;
      render();
      searchInput.focus();
    });
  }

  render();

  // Live refresh every 30s when page is visible and user is not interacting with drawer/sheet/search
  window.setInterval(function () {
    var drawerOpen = drawer && drawer.classList.contains("is-open");
    if (!document.hidden && sheet.hidden && !drawerOpen && !searchQuery) {
      window.location.replace("/board");
    }
  }, 30000);
})();
