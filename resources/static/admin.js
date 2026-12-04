// ByaHero Admin Panel interactions
(function () {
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

  function setCount(tableId, statId) {
    var tbl = document.getElementById(tableId);
    var stat = document.getElementById(statId);
    if (tbl && stat) stat.textContent = String(tbl.querySelectorAll("tbody tr").length);
  }
  setCount("tblBuses", "statBuses");
  setCount("tblFares", "statFares");
  setCount("tblRoutes", "statRoutes");
  setCount("tblOperators", "statOperators");
  setCount("tblAccounts", "statAccounts");

  var busRows = document.querySelectorAll("#tblBuses tbody tr");
  busRows.forEach(function (row) {
    var statusCell = row.cells[4];
    if (!statusCell) return;
    var raw = statusCell.textContent.trim().toUpperCase();
    var cls = "bh-pill-arrived";
    if (raw === "LOADING") cls = "bh-pill-loading";
    else if (raw === "DEPARTED") cls = "bh-pill-departed";
    statusCell.innerHTML = '<span class="bh-status-pill ' + cls + '">' + raw + "</span>";
  });

  var tabs = document.querySelectorAll(".bh-admin-tab");
  var sections = document.querySelectorAll(".bh-admin-card[data-section]");
  var STORAGE_KEY = "byahero_admin_tab";

  function applyTab(tabName) {
    tabs.forEach(function (btn) {
      var active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    sections.forEach(function (sec) {
      var show = tabName === "all" || sec.getAttribute("data-section") === tabName;
      sec.hidden = !show;
    });
    try { sessionStorage.setItem(STORAGE_KEY, tabName); } catch (e) {}
  }

  tabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTab(btn.getAttribute("data-tab"));
    });
  });

  document.querySelectorAll("[data-jump-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-jump-tab");
      applyTab(target);
      var sec = document.querySelector('.bh-admin-card[data-section="' + target + '"]');
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  try {
    var saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) applyTab(saved);
  } catch (e) {}

  document.querySelectorAll(".bh-table-search").forEach(function (input) {
    input.addEventListener("input", function () {
      var tbl = document.getElementById(input.getAttribute("data-target"));
      if (!tbl) return;
      var q = input.value.trim().toLowerCase();
      tbl.querySelectorAll("tbody tr").forEach(function (tr) {
        tr.hidden = q !== "" && tr.textContent.toLowerCase().indexOf(q) === -1;
      });
    });
  });

  document.querySelectorAll(".bh-admin-table[data-autofill]").forEach(function (tbl) {
    var kind = tbl.getAttribute("data-autofill");
    var card = tbl.closest(".bh-admin-card");
    if (!card) return;
    var form = card.querySelector("form");
    if (!form) return;

    function setField(name, value) {
      var el = form.querySelector('[name="' + name + '"]');
      if (el) el.value = value;
    }

    tbl.querySelectorAll("tbody tr").forEach(function (tr) {
      tr.addEventListener("click", function () {
        tbl.querySelectorAll("tbody tr.is-selected").forEach(function (r) {
          r.classList.remove("is-selected");
        });
        tr.classList.add("is-selected");

        var vals = Array.prototype.map.call(tr.cells, function (c) {
          return c.textContent.trim();
        });

        if (kind === "bus" && vals.length >= 7) {
          setField("plate", vals[0]);
          setField("busType", vals[1].toUpperCase());
          setField("operator", vals[2]);
          setField("destination", vals[3]);
          setField("status", vals[4].toUpperCase());
          setField("bay", vals[5]);
          setField("estDeparture", vals[6]);
        } else if (kind === "fare" && vals.length >= 2) {
          setField("destination", vals[0]);
          setField("baseFare", vals[1]);
        } else if (kind === "route" && vals.length >= 4) {
          setField("destination", vals[0]);
          setField("stopOrder", vals[1]);
          setField("stopName", vals[2]);
          setField("road", vals[3]);
        } else if (kind === "operator" && vals.length >= 2) {
          setField("name", vals[0]);
          setField("contactNumber", vals[1]);
        } else if (kind === "account" && vals.length >= 1) {
          setField("username", vals[0]);
        }
      });
    });
  });

  document.querySelectorAll('.bh-admin-form button[value="delete"]').forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (!window.confirm("Are you sure you want to delete this record?")) {
        e.preventDefault();
      }
    });
  });
})();
