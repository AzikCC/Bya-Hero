// ByaHero Click Destination Page Controller
// Hydrates clickable destination cards, visual stop timeline, live bays, and map link.
(function () {
  var data = window.BYAHERO_DATA;
  if (!data) return;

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
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setDrawer(false);
  });

  var clockEl = document.getElementById("bhLiveClock");
  function updateClock() {
    if (!clockEl) return;
    clockEl.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  updateClock();
  window.setInterval(updateClock, 15000);

  function buildAllDestinations() {
    var list = data.destinations.slice();
    var known = {};
    list.forEach(function (d) { known[d.key.toLowerCase()] = true; });

    var select = document.getElementById("bhDestSelect");
    if (select) {
      Array.prototype.forEach.call(select.options, function (opt) {
        var val = (opt.value || "").trim();
        if (val && !known[val.toLowerCase()]) {
          known[val.toLowerCase()] = true;
          list.push({
            key: val,
            label: val,
            zone: "metro",
            zoneLabel: "Terminal Route",
            fareText: "See fares",
            schedule: "Daily trips",
            aliases: [val.toLowerCase()],
            operators: []
          });
        }
      });
    }
    return list;
  }

  var allDestinations = buildAllDestinations();
  var detailSection = document.getElementById("bhDestDetail");
  var selectedKey = (detailSection ? detailSection.getAttribute("data-destination") : "").trim();
  var activeZone = "all";
  var searchQuery = "";
  var liveBuses = [];

  function renderSelectedDetail() {
    if (!detailSection) return;
    if (!selectedKey) {
      detailSection.hidden = true;
      return;
    }
    detailSection.hidden = false;

    var info = data.findDestinationByKey(selectedKey) || {
      key: selectedKey,
      label: selectedKey,
      zoneLabel: "Terminal Route",
      fareText: "See terminal",
      schedule: "Daily departures",
      operators: []
    };

    var titleEl = document.getElementById("bhDetailTitle");
    var regionEl = document.getElementById("bhDetailRegion");
    var schedEl = document.getElementById("bhDetailSched");
    var fareEl = document.getElementById("bhDetailFare");
    if (titleEl) titleEl.textContent = info.label;
    if (regionEl) regionEl.textContent = info.zoneLabel;
    if (schedEl) schedEl.textContent = "Operating Hours: " + info.schedule;
    if (fareEl) fareEl.textContent = info.fareText;

    var opsBox = document.getElementById("bhDetailOps");
    if (opsBox) {
      if (info.operators && info.operators.length) {
        opsBox.innerHTML =
          '<p class="bh-detail-sublabel">Bus Operators &amp; Fares</p>' +
          '<div class="bh-op-chips">' +
          info.operators.map(function (o) {
            return (
              '<div class="bh-op-chip">' +
                '<strong>' + data.escapeHtml(o.name) + '</strong>' +
                '<span>' + data.escapeHtml(o.fare) + ' &bull; ' + data.escapeHtml(o.sched) + '</span>' +
              '</div>'
            );
          }).join("") +
          "</div>";
      } else {
        opsBox.innerHTML = "";
      }
    }

    renderDetailLiveBays(info);

    var tbody = document.getElementById("bhRouteRowsSource");
    var timeline = document.getElementById("bhRouteTimeline");
    var tableWrap = document.getElementById("bhRouteTableWrap");
    var countEl = document.getElementById("bhStopCount");

    if (tbody && timeline) {
      var rows = tbody.querySelectorAll("tr");
      if (rows.length > 0) {
        var html =
          '<li class="bh-tl-item is-origin">' +
            '<span class="bh-tl-dot">START</span>' +
            '<div class="bh-tl-content">' +
              '<strong>ByaHero Main Terminal</strong>' +
              '<span class="bh-road-tag">Origin Boarding Platform</span>' +
            '</div>' +
          '</li>';

        rows.forEach(function (tr, idx) {
          var cells = tr.querySelectorAll("td");
          var order = cells[0] ? cells[0].textContent.trim() : String(idx + 1);
          var stopName = cells[1] ? cells[1].textContent.trim() : "";
          var road = cells[2] ? cells[2].textContent.trim() : "";
          var isLast = idx === rows.length - 1;
          html +=
            '<li class="bh-tl-item' + (isLast ? " is-final" : "") + '">' +
              '<span class="bh-tl-dot">' + data.escapeHtml(order) + '</span>' +
              '<div class="bh-tl-content">' +
                '<strong>' + data.escapeHtml(stopName) + (isLast ? ' <em class="bh-final-tag">Destination</em>' : "") + '</strong>' +
                '<span class="bh-road-tag">&#128739; ' + data.escapeHtml(road) + '</span>' +
              '</div>' +
            '</li>';
        });

        timeline.innerHTML = html;
        if (countEl) countEl.textContent = rows.length + " stop" + (rows.length > 1 ? "s" : "");
        if (tableWrap) tableWrap.classList.add("visually-hidden");
      } else {
        timeline.innerHTML = '<li class="bh-tl-empty">No route stops are listed yet for this destination.</li>';
        if (countEl) countEl.textContent = "0 stops";
        if (tableWrap) tableWrap.classList.add("visually-hidden");
      }
    }

    var mapWrap = document.getElementById("bhMapFrameWrap");
    var mapCard = document.getElementById("bhMapCard");
    var gmapsLink = document.getElementById("bhOpenMapsLink");
    if (mapCard && mapWrap) {
      var hasIframe = !!mapWrap.querySelector("iframe");
      mapCard.hidden = !hasIframe;
      if (gmapsLink) {
        gmapsLink.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(info.label + " bus terminal");
      }
    }

    var dirHeading = document.getElementById("bhDirHeading");
    if (dirHeading) dirHeading.textContent = "Switch Destination";
  }

  function renderDetailLiveBays(info) {
    var box = document.getElementById("bhDetailLiveBays");
    if (!box) return;
    var active = liveBuses.filter(function (b) {
      return b.destination.toLowerCase() === info.key.toLowerCase() && b.status !== "departed";
    });
    if (active.length) {
      box.innerHTML =
        '<span class="bh-live-bays-title"><i class="dot dot-loading"></i> Active Bus in Terminal</span>' +
        '<div class="bh-live-bay-pills">' +
        active.map(function (b) {
          var statusCap = b.status.charAt(0).toUpperCase() + b.status.slice(1);
          return (
            '<a class="bh-live-bay-pill status-' + b.status + '" href="/board">' +
              '<strong>Bay ' + b.bay + '</strong> &bull; ' + data.escapeHtml(b.operator) +
              ' <span>' + data.escapeHtml(statusCap) + ' &bull; ETD ' + data.escapeHtml(b.estDeparture) + '</span>' +
            '</a>'
          );
        }).join("") +
        "</div>";
    } else {
      box.innerHTML =
        '<div class="bh-live-bay-none">No active bus currently parked for this route &bull; <a href="/board">Check Live Bay Map &rarr;</a></div>';
    }
  }

  function renderDirectory() {
    var grid = document.getElementById("bhDestGrid");
    if (!grid) return;

    var q = searchQuery.toLowerCase();
    var visible = allDestinations.filter(function (d) {
      if (activeZone !== "all" && d.zone !== activeZone) return false;
      if (!q) return true;
      var opHit = d.operators.some(function (o) { return o.name.toLowerCase().indexOf(q) !== -1; });
      var aliasHit = (d.aliases || []).some(function (a) { return a.indexOf(q) !== -1; });
      return (
        d.label.toLowerCase().indexOf(q) !== -1 ||
        d.key.toLowerCase().indexOf(q) !== -1 ||
        d.fareText.toLowerCase().indexOf(q) !== -1 ||
        opHit ||
        aliasHit
      );
    });

    var countEl = document.getElementById("bhDestCount");
    if (countEl) countEl.textContent = visible.length + " of " + allDestinations.length + " destinations";

    if (!visible.length) {
      grid.innerHTML = '<div class="bh-empty-msg">No matching destination found. Try searching another city or bus line.</div>';
      return;
    }

    grid.innerHTML = "";
    visible.forEach(function (d) {
      var isSelected = selectedKey && d.key.toLowerCase() === selectedKey.toLowerCase();
      var live = liveBuses.filter(function (b) {
        return b.destination.toLowerCase() === d.key.toLowerCase() && b.status !== "departed";
      });

      var card = document.createElement("a");
      card.className = "bh-dest-card" + (isSelected ? " is-selected" : "");
      card.href = "/route?destination=" + encodeURIComponent(d.key);

      var opsLine = d.operators.length
        ? d.operators.map(function (o) { return o.name.replace(/ \(.+\)/, ""); }).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).join(" • ")
        : "Terminal Operators";

      var liveTag = live.length
        ? '<span class="bh-dest-live-pill status-' + live[0].status + '">Bay ' + live[0].bay + " &bull; " + live[0].status.toUpperCase() + "</span>"
        : '<span class="bh-dest-zone-pill">' + data.escapeHtml(d.zoneLabel) + "</span>";

      card.innerHTML =
        '<div class="bh-dest-card-top">' +
          liveTag +
          '<span class="bh-card-fare">' + data.escapeHtml(d.fareText) + "</span>" +
        "</div>" +
        '<h3 class="bh-dest-card-title">' + data.escapeHtml(d.label) + (isSelected ? ' <em class="bh-now-tag">Viewing</em>' : "") + "</h3>" +
        '<p class="bh-dest-card-ops">' + data.escapeHtml(opsLine) + "</p>" +
        '<div class="bh-dest-card-foot">' +
          '<span>&#9200; ' + data.escapeHtml(d.schedule) + "</span>" +
          '<span class="bh-card-more">Stops &amp; Map &rarr;</span>' +
        "</div>";

      grid.appendChild(card);
    });
  }

  document.querySelectorAll(".bh-dest-directory .bh-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      document.querySelectorAll(".bh-dest-directory .bh-chip").forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      activeZone = chip.getAttribute("data-zone");
      renderDirectory();
    });
  });

  var searchInput = document.getElementById("bhDestSearch");
  var clearBtn = document.getElementById("bhClearDestSearch");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value.trim();
      if (clearBtn) clearBtn.hidden = !searchQuery;
      renderDirectory();
    });
  }
  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", function () {
      searchInput.value = "";
      searchQuery = "";
      clearBtn.hidden = true;
      renderDirectory();
      searchInput.focus();
    });
  }

  var selectEl = document.getElementById("bhDestSelect");
  if (selectEl && selectEl.form) {
    selectEl.addEventListener("change", function () {
      if (selectEl.value) selectEl.form.submit();
    });
  }

  renderSelectedDetail();
  renderDirectory();

  data.loadLiveBuses(function (buses) {
    liveBuses = buses || [];
    if (selectedKey) {
      var info = data.findDestinationByKey(selectedKey) || { key: selectedKey, label: selectedKey };
      renderDetailLiveBays(info);
    }
    renderDirectory();
  });
})();
