// ByaHero Commuter Chatbot & Shared Route Catalog
// Runs locally with zero external API keys; reads live terminal bays from /board.
(function () {
  var DESTINATIONS = [
    {
      key: "Cubao-Kamuning",
      label: "Cubao-Kamuning",
      zone: "metro",
      zoneLabel: "Metro Manila",
      fareText: "₱287",
      schedule: "4:30 AM - 8:00 PM",
      aliases: ["cubao", "kamuning", "cubao kamuning", "qc", "quezon city"],
      operators: [
        { name: "Ceres/Goldstar", fare: "₱287", sched: "4:30 AM - 8:00 PM" }
      ]
    },
    {
      key: "Cubao / SM North Edsa",
      label: "Cubao / SM North Edsa",
      zone: "metro",
      zoneLabel: "Metro Manila",
      fareText: "₱286",
      schedule: "4:00 AM - 8:00 PM",
      aliases: ["sm north", "north edsa", "edsa", "cubao sm north", "trinoma"],
      operators: [
        { name: "DLTB Co", fare: "₱286", sched: "4:00 AM - 8:00 PM" }
      ]
    },
    {
      key: "Cubao Kamias",
      label: "Cubao, Kamias",
      zone: "metro",
      zoneLabel: "Metro Manila",
      fareText: "₱286",
      schedule: "3:30 AM - 9:00 PM",
      aliases: ["kamias", "cubao kamias", "cubao"],
      operators: [
        { name: "ALPS", fare: "₱286", sched: "4:00 AM - 9:00 PM" },
        { name: "JAM BUS LINER", fare: "₱286", sched: "3:30 AM - 8:00 PM" }
      ]
    },
    {
      key: "LRT Buendia",
      label: "LRT Buendia",
      zone: "metro",
      zoneLabel: "Metro Manila",
      fareText: "₱286 – ₱287",
      schedule: "3:30 AM - 9:00 PM",
      aliases: ["buendia", "lrt", "gil puyat", "taft", "pasay", "manila"],
      operators: [
        { name: "Ceres/Goldstar", fare: "₱287", sched: "4:30 AM - 8:00 PM" },
        { name: "DLTB Co", fare: "₱286", sched: "4:00 AM - 8:00 PM" },
        { name: "ALPS", fare: "₱286", sched: "4:00 AM - 9:00 PM" },
        { name: "JAM BUS LINER", fare: "₱286", sched: "3:30 AM - 8:00 PM" }
      ]
    },
    {
      key: "SM Mega Mall Ortigas",
      label: "SM Mega Mall Ortigas",
      zone: "metro",
      zoneLabel: "Metro Manila",
      fareText: "₱286",
      schedule: "4:00 AM - 9:00 PM",
      aliases: ["megamall", "mega mall", "ortigas", "mandaluyong", "c5"],
      operators: [
        { name: "ALPS", fare: "₱286", sched: "4:00 AM - 9:00 PM" }
      ]
    },
    {
      key: "PITX",
      label: "PITX",
      zone: "hub",
      zoneLabel: "Airport & PITX",
      fareText: "₱286 – ₱287",
      schedule: "3:30 AM - 9:00 PM",
      aliases: ["pitx", "paranaque", "coastal", "moa"],
      operators: [
        { name: "Ceres/Goldstar", fare: "₱287", sched: "4:30 AM - 8:00 PM" },
        { name: "ALPS", fare: "₱286", sched: "4:00 AM - 9:00 PM" },
        { name: "JAM BUS LINER", fare: "₱286", sched: "3:30 AM - 8:00 PM" }
      ]
    },
    {
      key: "NAIA Terminal 3",
      label: "NAIA Terminal 3",
      zone: "hub",
      zoneLabel: "Airport & PITX",
      fareText: "₱460",
      schedule: "2:00 AM - 8:30 PM",
      aliases: ["naia", "airport", "terminal 3", "t3", "flight"],
      operators: [
        { name: "RRCG", fare: "₱460", sched: "2:00 AM - 8:30 PM" }
      ]
    },
    {
      key: "Alabang Starmall",
      label: "Alabang Starmall",
      zone: "metro",
      zoneLabel: "Metro Manila",
      fareText: "₱224 – ₱259",
      schedule: "4:30 AM - 8:00 PM",
      aliases: ["starmall", "alabang starmall", "vtx", "south station"],
      operators: [
        { name: "Ceres/Goldstar", fare: "₱224", sched: "4:30 AM - 8:00 PM" },
        { name: "N. Dela Rosa", fare: "₱259", sched: "5:30 AM - 6:00 PM" }
      ]
    },
    {
      key: "Alabang",
      label: "Alabang",
      zone: "metro",
      zoneLabel: "Metro Manila",
      fareText: "₱224",
      schedule: "4:00 AM - 8:00 PM",
      aliases: ["alabang", "muntinlupa"],
      operators: [
        { name: "RRCG", fare: "₱224", sched: "4:00 AM - 8:00 PM" }
      ]
    },
    {
      key: "Calamba/Turbina",
      label: "Calamba/Turbina",
      zone: "laguna",
      zoneLabel: "Laguna",
      fareText: "₱161",
      schedule: "4:00 AM - 9:00 PM",
      aliases: ["calamba", "turbina", "laguna", "crossing"],
      operators: [
        { name: "JAPS", fare: "₱161", sched: "4:00 AM - 9:00 PM" }
      ]
    },
    {
      key: "San Pedro Laguna / Southwood",
      label: "San Pedro, Laguna / Southwood",
      zone: "laguna",
      zoneLabel: "Laguna",
      fareText: "₱255",
      schedule: "4:00 AM - 9:00 PM",
      aliases: ["san pedro", "southwood", "southwoods", "binan", "pacita"],
      operators: [
        { name: "JAPS", fare: "₱255", sched: "4:00 AM - 9:00 PM" }
      ]
    },
    {
      key: "Tanauan Batangas",
      label: "Tanauan, Batangas",
      zone: "south",
      zoneLabel: "Batangas & Quezon",
      fareText: "₱116",
      schedule: "6:00 AM - 8:00 PM",
      aliases: ["tanauan", "tanauan batangas"],
      operators: [
        { name: "RRCG", fare: "₱116", sched: "6:00 AM - 8:00 PM" }
      ]
    },
    {
      key: "Lipa Batangas",
      label: "Lipa, Batangas",
      zone: "south",
      zoneLabel: "Batangas & Quezon",
      fareText: "₱70",
      schedule: "6:00 AM - 8:00 PM",
      aliases: ["lipa", "sm lipa", "tambo"],
      operators: [
        { name: "RRCG", fare: "₱70", sched: "6:00 AM - 8:00 PM" }
      ]
    },
    {
      key: "Lucena",
      label: "Lucena",
      zone: "south",
      zoneLabel: "Batangas & Quezon",
      fareText: "₱181 – ₱201",
      schedule: "3:30 AM - 6:30 PM",
      aliases: ["lucena", "quezon", "grand central"],
      operators: [
        { name: "Supreme (Airconditioned)", fare: "₱201", sched: "3:30 AM - 6:30 PM" },
        { name: "Supreme (Ordinary)", fare: "₱181", sched: "3:30 AM - 6:30 PM" }
      ]
    },
    {
      key: "Nasugbu",
      label: "Nasugbu",
      zone: "south",
      zoneLabel: "Batangas & Quezon",
      fareText: "₱189",
      schedule: "4:30 AM - 8:30 PM",
      aliases: ["nasugbu", "tagaytay", "lemery", "lian"],
      operators: [
        { name: "BSC Nasugbu", fare: "₱189", sched: "4:30 AM - 8:30 PM" }
      ]
    },
    {
      key: "Calaca",
      label: "Calaca",
      zone: "south",
      zoneLabel: "Batangas & Quezon",
      fareText: "₱103",
      schedule: "4:30 AM - 8:30 PM",
      aliases: ["calaca", "balayan", "taal"],
      operators: [
        { name: "BSC Nasugbu", fare: "₱103", sched: "4:30 AM - 8:30 PM" }
      ]
    }
  ];

  var OPERATORS = [
    { name: "Ceres/Goldstar", aliases: ["ceres", "goldstar"] },
    { name: "DLTB Co", aliases: ["dltb"] },
    { name: "RRCG", aliases: ["rrcg"] },
    { name: "ALPS", aliases: ["alps"] },
    { name: "JAM BUS LINER", aliases: ["jam", "jam liner"] },
    { name: "N. Dela Rosa", aliases: ["dela rosa", "delarosa", "n. dela rosa"] },
    { name: "JAPS", aliases: ["japs"] },
    { name: "Supreme", aliases: ["supreme"] },
    { name: "BSC Nasugbu", aliases: ["bsc", "bsc nasugbu"] }
  ];

  var liveBusesCache = [];
  var liveFetched = false;

  function parseBoardHtml(doc) {
    var buses = [];
    var lanes = doc.querySelectorAll("#bhServerSource .lane, .lane");
    var seen = {};
    lanes.forEach(function (lane) {
      var h2 = lane.querySelector(".lane-sign h2");
      var dest = h2 ? h2.textContent.trim() : "";
      lane.querySelectorAll(".bay-card").forEach(function (card) {
        var plate = ((card.querySelector(".plate-detail strong") || {}).textContent || "").trim();
        var bayText = ((card.querySelector(".bay-number") || {}).textContent || "").trim();
        var bayNum = parseInt(bayText.replace(/\D+/g, ""), 10) || 0;
        var key = plate + "#" + bayNum;
        if (seen[key]) return;
        seen[key] = true;
        var status = card.classList.contains("status-loading")
          ? "loading"
          : card.classList.contains("status-departed")
          ? "departed"
          : "arrived";
        var operator = ((card.querySelector(".operator-name") || {}).textContent || "").trim();
        var metas = card.querySelectorAll(".bus-meta strong");
        var depart = card.getAttribute("data-depart") || (metas[0] ? metas[0].textContent.trim() : "");
        buses.push({
          bay: bayNum,
          operator: operator,
          destination: dest,
          plate: plate,
          status: status,
          estDeparture: depart
        });
      });
    });
    return buses.sort(function (a, b) { return a.bay - b.bay; });
  }

  function loadLiveBuses(callback) {
    if (document.getElementById("bhServerSource")) {
      liveBusesCache = parseBoardHtml(document);
      liveFetched = true;
      if (callback) callback(liveBusesCache);
      return;
    }
    if (liveFetched) {
      if (callback) callback(liveBusesCache);
      return;
    }
    if (typeof window.fetch !== "function") {
      if (callback) callback([]);
      return;
    }
    window.fetch("/board", { credentials: "same-origin" })
      .then(function (res) { return res.ok ? res.text() : ""; })
      .then(function (html) {
        if (!html) return;
        var parser = new DOMParser();
        var doc = parser.parseFromString(html, "text/html");
        liveBusesCache = parseBoardHtml(doc);
        liveFetched = true;
        if (callback) callback(liveBusesCache);
      })
      .catch(function () {
        if (callback) callback([]);
      });
  }

  function findDestinationByKey(key) {
    var k = (key || "").trim().toLowerCase();
    for (var i = 0; i < DESTINATIONS.length; i++) {
      if (DESTINATIONS[i].key.toLowerCase() === k || DESTINATIONS[i].label.toLowerCase() === k) {
        return DESTINATIONS[i];
      }
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  window.BYAHERO_DATA = {
    destinations: DESTINATIONS,
    operators: OPERATORS,
    findDestinationByKey: findDestinationByKey,
    loadLiveBuses: loadLiveBuses,
    getLiveBuses: function () { return liveBusesCache; },
    escapeHtml: escapeHtml
  };

  function initChatbot() {
    var root = document.createElement("div");
    root.className = "bh-chat-root";
    root.innerHTML =
      '<button type="button" class="bh-chat-fab" id="bhChatFab" aria-label="Open ByaHero Assistant" aria-expanded="false">' +
        '<span class="bh-chat-fab-ico" aria-hidden="true">&#128172;</span>' +
        '<span class="bh-chat-fab-label">Ask ByaHero</span>' +
        '<span class="bh-chat-fab-dot" aria-hidden="true"></span>' +
      '</button>' +
      '<section class="bh-chat-panel" id="bhChatPanel" role="dialog" aria-label="ByaHero Commuter Assistant" hidden>' +
        '<header class="bh-chat-head">' +
          '<div class="bh-chat-brand">' +
            '<div class="bh-chat-avatar" aria-hidden="true">&#128652;</div>' +
            '<div>' +
              '<strong>ByaHero Assistant</strong>' +
              '<span><i class="bh-chat-online"></i> Fares, Routes &amp; Live Bays</span>' +
            '</div>' +
          '</div>' +
          '<div class="bh-chat-head-actions">' +
            '<button type="button" class="bh-chat-icon-btn" id="bhChatReset" title="New chat" aria-label="Clear chat">&#8635;</button>' +
            '<button type="button" class="bh-chat-icon-btn" id="bhChatClose" title="Close chat" aria-label="Close chat">&times;</button>' +
          '</div>' +
        '</header>' +
        '<div class="bh-chat-body" id="bhChatBody" aria-live="polite"></div>' +
        '<div class="bh-chat-quickbar" id="bhChatQuickbar">' +
          '<button type="button" class="bh-qchip" data-q="Anong buses ang loading ngayon?">&#128652; Loading ngayon</button>' +
          '<button type="button" class="bh-qchip" data-q="Magkano pamasahe papuntang PITX?">&#128176; Fare to PITX</button>' +
          '<button type="button" class="bh-qchip" data-q="NAIA Terminal 3">&#9992; NAIA T3</button>' +
          '<button type="button" class="bh-qchip" data-q="Bus papuntang Cubao">&#128506; Cubao</button>' +
          '<button type="button" class="bh-qchip" data-q="First and last trip schedule">&#9200; Schedules</button>' +
          '<button type="button" class="bh-qchip" data-q="Lahat ng destinations">&#128205; Destinations</button>' +
        '</div>' +
        '<form class="bh-chat-form" id="bhChatForm" autocomplete="off">' +
          '<input id="bhChatInput" type="text" placeholder="Magtanong ng ruta, pamasahe, o bay..." aria-label="Type your message">' +
          '<button type="submit" class="bh-chat-send" aria-label="Send message">&#10148;</button>' +
        '</form>' +
      '</section>';

    document.body.appendChild(root);

    var fab = document.getElementById("bhChatFab");
    var panel = document.getElementById("bhChatPanel");
    var body = document.getElementById("bhChatBody");
    var form = document.getElementById("bhChatForm");
    var input = document.getElementById("bhChatInput");
    var closeBtn = document.getElementById("bhChatClose");
    var resetBtn = document.getElementById("bhChatReset");

    function scrollToBottom() {
      body.scrollTop = body.scrollHeight;
    }

    function addMessage(sender, html) {
      var wrap = document.createElement("div");
      wrap.className = "bh-msg bh-msg-" + sender;
      wrap.innerHTML = '<div class="bh-msg-bubble">' + html + "</div>";
      body.appendChild(wrap);
      scrollToBottom();
      return wrap;
    }

    function addWelcome() {
      body.innerHTML = "";
      addMessage(
        "bot",
        "<strong>Kumusta, Ka-ByaHero! &#128075;</strong>" +
        "<p>Tanungin mo lang ako tungkol sa <strong>pamasahe</strong>, <strong>ruta &amp; stops</strong>, <strong>bus operators</strong>, o kung <strong>anong bay</strong> nakaparada ang bus ngayon.</p>" +
        '<div class="bh-bot-hint">Try: <em>"Magkano papuntang Lucena?"</em> o <em>"Anong bay ang LRT Buendia?"</em></div>'
      );
    }

    function matchDestinations(q) {
      var matches = [];
      DESTINATIONS.forEach(function (d) {
        var score = 0;
        if (q.indexOf(d.key.toLowerCase()) !== -1 || q.indexOf(d.label.toLowerCase()) !== -1) {
          score = 10;
        } else {
          d.aliases.forEach(function (a) {
            if (q.indexOf(a) !== -1) score = Math.max(score, a.length >= 5 ? 8 : 5);
          });
        }
        if (score > 0) matches.push({ dest: d, score: score });
      });
      matches.sort(function (a, b) { return b.score - a.score; });
      return matches.map(function (m) { return m.dest; });
    }

    function matchOperators(q) {
      return OPERATORS.filter(function (op) {
        return q.indexOf(op.name.toLowerCase()) !== -1 || op.aliases.some(function (a) { return q.indexOf(a) !== -1; });
      });
    }

    function renderDestCardHtml(d) {
      var live = liveBusesCache.filter(function (b) {
        return b.destination.toLowerCase() === d.key.toLowerCase() && b.status !== "departed";
      });
      var opsHtml = d.operators.map(function (o) {
        return '<li><strong>' + escapeHtml(o.name) + '</strong><span>' + escapeHtml(o.fare) + ' &bull; ' + escapeHtml(o.sched) + '</span></li>';
      }).join("");

      var bayHtml = live.length
        ? '<div class="bh-bot-live">Live ngayon: ' + live.map(function (b) {
            return '<strong>Bay ' + b.bay + '</strong> (' + escapeHtml(b.operator) + ', ' + escapeHtml(b.status.toUpperCase()) + ', ETD ' + escapeHtml(b.estDeparture) + ')';
          }).join(" &bull; ") + "</div>"
        : '<div class="bh-bot-live is-muted">Walang naka-park na active bus sa bay ngayon para dito. I-check ang User Dashboard para sa susunod na arrival.</div>';

      return (
        '<div class="bh-bot-card">' +
          '<div class="bh-bot-card-top">' +
            '<strong>' + escapeHtml(d.label) + '</strong>' +
            '<span class="bh-bot-fare">' + escapeHtml(d.fareText) + '</span>' +
          '</div>' +
          '<ul class="bh-bot-ops">' + opsHtml + '</ul>' +
          bayHtml +
          '<a class="bh-bot-cta" href="/route?destination=' + encodeURIComponent(d.key) + '">View Route Stops &amp; Map &rarr;</a>' +
        '</div>'
      );
    }

    function generateReply(rawText) {
      var q = rawText.toLowerCase().trim();
      var destHits = matchDestinations(q);
      var opHits = matchOperators(q);

      var wantsLoading = /(loading|sakay|boarding|paalis|aalis|ngayon|available|active|bay)/.test(q);
      var wantsArrived = /(arrived|dumating|nakaparada|parked)/.test(q);
      var wantsSched = /(schedule|oras|first trip|last trip|maaga|gabi|open|close|biyahe)/.test(q);
      var wantsFare = /(magkano|pamasahe|fare|presyo|price|bayad)/.test(q);
      var wantsAll = /(lahat|all destination|list|saan pwede|destinations|ruta lahat)/.test(q);
      var isGreeting = /^(hi|hello|hey|yo|kumusta|kamusta|good morning|good afternoon|good evening|magandang)/.test(q);
      var isThanks = /(salamat|thank|ty|thanks|ayos|nice|okay|ok\b)/.test(q);

      if (destHits.length > 0) {
        var top = destHits.slice(0, 3);
        var intro = top.length === 1
          ? "Heto ang kumpletong detalye papuntang <strong>" + escapeHtml(top[0].label) + "</strong>:"
          : "May <strong>" + top.length + "</strong> biyaheng tugma sa hinahanap mo:";
        return "<p>" + intro + "</p>" + top.map(renderDestCardHtml).join("");
      }

      if (opHits.length > 0) {
        var op = opHits[0];
        var served = DESTINATIONS.filter(function (d) {
          return d.operators.some(function (o) {
            return o.name.toLowerCase().indexOf(op.name.toLowerCase()) !== -1;
          });
        });
        var opLive = liveBusesCache.filter(function (b) {
          return b.operator.toLowerCase() === op.name.toLowerCase();
        });
        var rows = served.map(function (d) {
          var matchOp = d.operators.filter(function (o) {
            return o.name.toLowerCase().indexOf(op.name.toLowerCase()) !== -1;
          });
          return matchOp.map(function (o) {
            return (
              '<li><a href="/route?destination=' + encodeURIComponent(d.key) + '">' +
              '<strong>' + escapeHtml(d.label) + (o.name.indexOf("(") !== -1 ? " " + escapeHtml(o.name.slice(o.name.indexOf("("))) : "") + '</strong>' +
              '<span>' + escapeHtml(o.fare) + ' &bull; ' + escapeHtml(o.sched) + '</span></a></li>'
            );
          }).join("");
        }).join("");

        var liveText = opLive.length
          ? '<div class="bh-bot-live">Active sa terminal: ' + opLive.map(function (b) {
              return '<strong>Bay ' + b.bay + '</strong> &rarr; ' + escapeHtml(b.destination) + ' (' + escapeHtml(b.status.toUpperCase()) + ')';
            }).join(" &bull; ") + "</div>"
          : "";

        return (
          "<p>Mga ruta at pamasahe ng <strong>" + escapeHtml(op.name) + "</strong>:</p>" +
          '<div class="bh-bot-card"><ul class="bh-bot-ops is-links">' + rows + "</ul>" + liveText + "</div>"
        );
      }

      if (wantsLoading || wantsArrived) {
        var targetStatus = wantsArrived && !wantsLoading ? "arrived" : "loading";
        var filtered = liveBusesCache.filter(function (b) { return b.status === targetStatus; });
        if (!filtered.length) {
          return (
            "<p>Wala pang naka-mark na <strong>" + targetStatus.toUpperCase() + "</strong> bus sa live board ngayon.</p>" +
            '<a class="bh-bot-cta" href="/board">Tingnan ang Live Bay Map &rarr;</a>'
          );
        }
        var items = filtered.slice(0, 6).map(function (b) {
          return (
            '<li><a href="/route?destination=' + encodeURIComponent(b.destination) + '">' +
            '<strong>Bay ' + b.bay + ' &bull; ' + escapeHtml(b.operator) + '</strong>' +
            '<span>' + escapeHtml(b.destination) + ' &bull; ETD ' + escapeHtml(b.estDeparture) + '</span></a></li>'
          );
        }).join("");
        return (
          "<p>Mga bus na <strong>" + (targetStatus === "loading" ? "LOADING (paalis na)" : "ARRIVED (nakaparada)") + "</strong> ngayon:</p>" +
          '<div class="bh-bot-card"><ul class="bh-bot-ops is-links">' + items + '</ul>' +
          '<a class="bh-bot-cta" href="/board">Buksan ang Live Bay Map &rarr;</a></div>'
        );
      }

      if (wantsSched) {
        return (
          "<p><strong>Operating Hours ng mga Bus Lines:</strong></p>" +
          '<div class="bh-bot-card"><ul class="bh-bot-ops">' +
            '<li><strong>Pinakamaagang First Trip</strong><span>2:00 AM (RRCG &ndash; NAIA Terminal 3)</span></li>' +
            '<li><strong>3:30 AM First Trips</strong><span>JAM BUS LINER &amp; Supreme (Lucena)</span></li>' +
            '<li><strong>4:00 &ndash; 4:30 AM Regular</strong><span>DLTB Co, ALPS, JAPS, Ceres/Goldstar, BSC</span></li>' +
            '<li><strong>Pinakahuling Last Trip</strong><span>9:00 PM (ALPS &amp; JAPS)</span></li>' +
          '</ul></div>' +
          '<p class="bh-bot-note">I-type lang ang destination (hal. <em>"PITX"</em> o <em>"Lipa"</em>) para makita ang eksaktong schedule.</p>'
        );
      }

      if (wantsFare) {
        return (
          "<p><strong>Quick Fare Guide (mula terminal):</strong></p>" +
          '<div class="bh-bot-card"><ul class="bh-bot-ops is-links">' +
            '<li><a href="/route?destination=Lipa%20Batangas"><strong>Lipa, Batangas</strong><span>₱70</span></a></li>' +
            '<li><a href="/route?destination=Calamba%2FTurbina"><strong>Calamba / Turbina</strong><span>₱161</span></a></li>' +
            '<li><a href="/route?destination=Lucena"><strong>Lucena</strong><span>₱181 Ord / ₱201 AC</span></a></li>' +
            '<li><a href="/route?destination=Alabang%20Starmall"><strong>Alabang Starmall</strong><span>₱224 &ndash; ₱259</span></a></li>' +
            '<li><a href="/route?destination=PITX"><strong>PITX / Buendia / Cubao</strong><span>₱286 &ndash; ₱287</span></a></li>' +
            '<li><a href="/route?destination=NAIA%20Terminal%203"><strong>NAIA Terminal 3</strong><span>₱460</span></a></li>' +
          '</ul></div>' +
          '<p class="bh-bot-note">Mag-type ng kahit anong destination para sa eksaktong pamasahe at bus line.</p>'
        );
      }

      if (wantsAll) {
        var pills = DESTINATIONS.map(function (d) {
          return '<a class="bh-bot-pill" href="/route?destination=' + encodeURIComponent(d.key) + '">' + escapeHtml(d.label) + ' <b>' + escapeHtml(d.fareText) + '</b></a>';
        }).join("");
        return (
          "<p>Heto ang lahat ng <strong>" + DESTINATIONS.length + " destinations</strong> (i-tap para makita ang stops &amp; map):</p>" +
          '<div class="bh-bot-pills">' + pills + "</div>"
        );
      }

      if (isGreeting) {
        return (
          "<p>Hello! &#128522; Saan ang biyahe mo ngayon? Sabihin mo lang ang <strong>destination</strong> (hal. <em>Cubao</em>, <em>PITX</em>, <em>NAIA T3</em>, <em>Lucena</em>) o <strong>bus line</strong> at ibibigay ko agad ang pamasahe, schedule, at bay.</p>"
        );
      }

      if (isThanks) {
        return "<p>Walang anuman! Ingat sa biyahe, Ka-ByaHero! &#128652;&#10024; Sabihin mo lang kung may isa pang ruta kang gustong i-check.</p>";
      }

      return (
        "<p>Hmm, hindi ko pa nakita ang eksaktong ruta para sa <em>\"" + escapeHtml(rawText) + "\"</em>.</p>" +
        "<p>Subukan mong mag-type ng destination tulad ng <strong>Cubao</strong>, <strong>LRT Buendia</strong>, <strong>PITX</strong>, <strong>NAIA Terminal 3</strong>, <strong>Alabang</strong>, <strong>Lucena</strong>, o <strong>Nasugbu</strong> — o i-tap ang mga quick buttons sa ibaba!</p>"
      );
    }

    function sendUserQuery(text) {
      var clean = (text || "").trim();
      if (!clean) return;
      addMessage("user", escapeHtml(clean));
      var typing = addMessage("bot", '<span class="bh-typing"><i></i><i></i><i></i></span>');

      loadLiveBuses(function () {
        window.setTimeout(function () {
          typing.remove();
          addMessage("bot", generateReply(clean));
        }, 220);
      });
    }

    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", String(open));
      fab.classList.toggle("is-open", open);
      if (open) {
        loadLiveBuses();
        if (input && window.innerWidth > 540) input.focus();
      }
    }

    fab.addEventListener("click", function () { setOpen(panel.hidden); });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    resetBtn.addEventListener("click", addWelcome);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = input.value;
      input.value = "";
      sendUserQuery(val);
    });

    root.querySelectorAll(".bh-qchip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        sendUserQuery(chip.getAttribute("data-q"));
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) setOpen(false);
    });

    window.BYAHERO_CHAT = {
      openWithQuery: function (queryText) {
        setOpen(true);
        if (queryText) sendUserQuery(queryText);
      },
      open: function () { setOpen(true); }
    };

    addWelcome();
    loadLiveBuses();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initChatbot);
  } else {
    initChatbot();
  }
})();
