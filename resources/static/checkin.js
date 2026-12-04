// ByaHero Bus Check-In helper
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

  var plateInput = document.getElementById("bhPlateInput");
  if (plateInput) {
    plateInput.addEventListener("input", function () {
      plateInput.value = plateInput.value.toUpperCase();
    });
  }

  var depInput = document.getElementById("bhEstDepInput");
  document.querySelectorAll(".bh-time-pills button[data-add-mins]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!depInput) return;
      var mins = parseInt(btn.getAttribute("data-add-mins"), 10) || 30;
      var d = new Date(Date.now() + mins * 60000);
      var hh = String(d.getHours()).padStart(2, "0");
      var mm = String(d.getMinutes()).padStart(2, "0");
      depInput.value = hh + ":" + mm;
    });
  });

  var form = document.getElementById("bhCheckinForm");
  var submitBtn = document.getElementById("bhCheckinSubmit");
  if (form && submitBtn) {
    form.addEventListener("submit", function () {
      submitBtn.disabled = true;
      submitBtn.textContent = "Checking in...";
    });
  }
})();
