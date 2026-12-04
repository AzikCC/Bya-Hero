// ByaHero Admin Login helper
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

  var passInput = document.getElementById("bhPassword");
  var passToggle = document.getElementById("bhPassToggle");
  if (passInput && passToggle) {
    passToggle.addEventListener("click", function () {
      var show = passInput.type === "password";
      passInput.type = show ? "text" : "password";
      passToggle.textContent = show ? "Hide" : "Show";
      passToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
      passToggle.setAttribute("aria-pressed", String(show));
      passInput.focus();
    });
  }

  var form = document.getElementById("bhLoginForm");
  var submitBtn = document.getElementById("bhLoginSubmit");
  if (form && submitBtn) {
    form.addEventListener("submit", function () {
      submitBtn.disabled = true;
      submitBtn.textContent = "Logging in...";
    });
  }
})();
