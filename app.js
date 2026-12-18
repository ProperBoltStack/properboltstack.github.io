// Proper BoltStack page logic.
//
// FORMSPREE SETUP: create a form at formspree.io, copy its ID (the part after /f/ in
// https://formspree.io/f/XXXXXXXX) and paste it below. Until then the form stays switched off.
var FORMSPREE_FORM_ID = "mgakrpob";

// Where the "Get on LotDaze" button goes. LotDaze is in alpha on this address for now;
// when it moves to its production address, change this one line.
var LOTDAZE_URL = "https://lotdaze.recd-it.app";

document.getElementById("lotdaze-link").href = LOTDAZE_URL;

// THE LIST lives in the Proper BoltStack database (the LotDaze Supabase project), not in this repo.
// The page reads it through fn_pbs_catalog(), a read-only function anyone may call. How to change the
// list: https://github.com/narlaq/lotdaze/blob/develop/docs/pbs-catalog.md
//
// SUPABASE_KEY is the project's publishable ("anon") key. It is meant to be public (every visitor's
// browser gets it), so it's fine in this file. Never put the secret/service_role key here.
var SUPABASE_URL = "https://patqhjoxxicpmohrepfu.supabase.co";
var SUPABASE_KEY = "sb_publishable_RuwrFsyjDD1plBBxRw3xoQ_hnDprqy4";

function loadList() {
  if (!SUPABASE_KEY) return Promise.reject(new Error("SUPABASE_KEY is empty"));
  return fetch(SUPABASE_URL + "/rest/v1/rpc/fn_pbs_catalog", {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-cache"
  }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
}

// Turn the database rows into what the page draws: vibes in list order, items by number.
// "SEAT_TIME" becomes the key "seat-time". A name with a description reads "Name: what to do".
function fromRows(rows) {
  var vibes = [], seen = {}, items = [];
  rows.forEach(function (r) {
    if (r.number == null) return;               // only numbered items are on the public list
    var key = r.vibe_code.toLowerCase().replace(/_/g, "-");
    if (!seen[key]) {
      seen[key] = true;
      vibes.push({ key: key, name: r.vibe, color: r.vibe_color || "#6b7178", note: r.vibe_description || "" });
    }
    var title = r.description ? r.name + ": " + r.description.charAt(0).toLowerCase() + r.description.slice(1) : r.name;
    items.push({ n: r.number, vibe: key, title: title, proof: r.evidence_guidance || "", capstone: !!r.is_capstone, series: r.kind });
  });
  items.sort(function (x, y) { return x.n - y.n; });
  return { vibes: vibes, items: items };
}

loadList()
  .then(function (rows) { var l = fromRows(rows); init(l.vibes, l.items); })
  .catch(function () {
    document.getElementById("groups").innerHTML =
      '<p class="empty">The list didn\'t load. Refresh the page to try again.</p>';
  });

function init(vibes, items) {
  var byKey = {};
  vibes.forEach(function (v) { byKey[v.key] = v; });

  // Black washers need an outline to show on the dark background.
  function swatch(el, color) {
    el.style.background = color;
    if (color === "#1c1c1c") el.style.boxShadow = "inset 0 0 0 1px #6b7178";
  }

  // --- Hero rod: every proper on the list, in number order, capstones taller ---
  // Each washer is a button: tapping it opens that item in the list below.
  var byNum = {};
  var rod = document.getElementById("rod");
  // Rod parts: hex nut, the washers, a second nut. The threaded rod behind them is drawn in CSS (.rod::before).
  var head = document.createElement("div"); head.className = "nut"; rod.appendChild(head);
  var washers = document.createElement("div"); washers.className = "washers"; rod.appendChild(washers);
  items.forEach(function (it) {
    var v = byKey[it.vibe];
    var w = document.createElement("button");
    w.type = "button";
    w.className = "washer" + (it.capstone ? " cap" : "");
    // A light-to-dark shine on top of the vibe color makes it read as metal.
    // The shine itself is in the CSS (.rod .washer), so it can turn with the rod on phones.
    w.style.setProperty("--c", v.color);
    if (v.color === "#1c1c1c") w.classList.add("dark");
    w.title = "#" + String(it.n).padStart(3, "0") + " " + it.title;
    w.setAttribute("aria-label", "#" + it.n + ": " + it.title + " (" + v.name + ")");
    w.addEventListener("click", function () { showItem(it.n); });
    washers.appendChild(w);
  });
  var nut = document.createElement("div"); nut.className = "nut tail"; rod.appendChild(nut);

  // Color key under the rod: one dot per vibe.
  var legend = document.getElementById("legend");
  vibes.forEach(function (v) {
    var s = document.createElement("span");
    var dot = document.createElement("i"); swatch(dot, v.color);
    s.appendChild(dot); s.appendChild(document.createTextNode(v.name));
    legend.appendChild(s);
  });

  // Open the item's vibe in the list, scroll to it and flash it.
  function showItem(n) {
    search.value = "";
    active = "all";
    Array.prototype.forEach.call(chips.children, function (c, i) { c.setAttribute("aria-pressed", i === 0 ? "true" : "false"); });
    var it = items.filter(function (x) { return x.n === n; })[0];
    openVibes[it.vibe] = true;
    render();
    var li = document.getElementById("p-" + n);
    li.scrollIntoView({ behavior: "smooth", block: "center" });
    li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash");
  }

  // --- Filter chips ---
  var active = "all";
  var chips = document.getElementById("chips");
  function addChip(key, label, color) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.setAttribute("aria-pressed", key === active ? "true" : "false");
    if (color) { var d = document.createElement("span"); d.className = "dot"; swatch(d, color); b.appendChild(d); }
    b.appendChild(document.createTextNode(label));
    b.addEventListener("click", function () {
      active = key;
      Array.prototype.forEach.call(chips.children, function (c) { c.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      render();
    });
    chips.appendChild(b);
  }
  addChip("all", "All vibes", null);
  vibes.forEach(function (v) { addChip(v.key, v.name, v.color); });

  // --- List ---
  var openVibes = {};
  var search = document.getElementById("search");
  var groups = document.getElementById("groups");
  var count = document.getElementById("count");
  search.addEventListener("input", render);

  function render() {
    var q = search.value.trim().toLowerCase();
    groups.innerHTML = "";
    var shown = 0;
    vibes.forEach(function (v) {
      if (active !== "all" && active !== v.key) return;
      var list = items.filter(function (it) {
        return it.vibe === v.key && (!q || (it.title + " " + it.proof + " " + it.n).toLowerCase().indexOf(q) !== -1);
      });
      if (!list.length) return;
      shown += list.length;

      var wrap = document.createElement("details"); wrap.className = "vibe";
      wrap.dataset.vibe = v.key;
      // Closed by default; opened when filtering to one vibe or searching, or if the rider opened it.
      wrap.open = !!(q || active === v.key || openVibes[v.key]);
      wrap.addEventListener("toggle", function () { if (!q && active === "all") openVibes[v.key] = wrap.open; });
      var sum = document.createElement("summary");
      var icon = document.createElement("span"); icon.className = "washer-icon"; icon.style.setProperty("--c", v.color);
      var h = document.createElement("h3"); h.textContent = v.name;
      var meta = document.createElement("span"); meta.className = "meta";
      var total = items.filter(function (it) { return it.vibe === v.key; }).length;
      meta.textContent = q ? list.length + " of " + total + " match" : total + " deep";
      var chev = document.createElement("span"); chev.className = "chev"; chev.setAttribute("aria-hidden", "true"); chev.textContent = "\u203A";
      sum.appendChild(icon); sum.appendChild(h); sum.appendChild(meta); sum.appendChild(chev);
      wrap.appendChild(sum);
      var note = document.createElement("p"); note.className = "vibe-note"; note.textContent = v.note; wrap.appendChild(note);

      var ol = document.createElement("ol"); ol.className = "items";
      list.forEach(function (it) {
        var li = document.createElement("li");
        var num = document.createElement("span"); num.className = "num"; num.textContent = "#" + String(it.n).padStart(3, "0");
        var t = document.createElement("span"); t.className = "title"; t.textContent = it.title;
        if (it.capstone) {
          var cap = document.createElement("span"); cap.className = "cap-badge"; cap.textContent = "Capstone";
          cap.style.borderColor = v.color === "#1c1c1c" ? "#9aa0a6" : v.color;
          t.appendChild(cap);
        }
        var p = document.createElement("span"); p.className = "proof"; p.textContent = it.proof;
        li.id = "p-" + it.n;
        li.appendChild(num); li.appendChild(t); li.appendChild(p);
        ol.appendChild(li);
      });
      wrap.appendChild(ol);
      groups.appendChild(wrap);
    });
    if (!shown) {
      var e = document.createElement("p"); e.className = "empty"; e.textContent = "Nothing matches that. Sounds like one to propose.";
      groups.appendChild(e);
    }
    count.textContent = shown === items.length ? "Showing all " + shown + "." : "Showing " + shown + " of " + items.length + ".";
  }
  render();

  // --- Proposal form ---
  var fold = document.getElementById("propose-fold");
  function openFoldFromHash() { if (location.hash === "#propose") fold.open = true; }
  window.addEventListener("hashchange", openFoldFromHash);
  openFoldFromHash();
  var form = document.getElementById("propose-form");
  var select = document.getElementById("vibe-select");
  var status = document.getElementById("form-status");
  var submit = form.querySelector("button.submit");

  var ph = document.createElement("option"); ph.value = ""; ph.textContent = "Pick one"; select.appendChild(ph);
  vibes.forEach(function (v) { var o = document.createElement("option"); o.value = v.name; o.textContent = v.name; select.appendChild(o); });
  var nv = document.createElement("option"); nv.value = "New vibe"; nv.textContent = "Doesn't fit any of these"; select.appendChild(nv);

  if (!FORMSPREE_FORM_ID) {
    document.getElementById("form-off").hidden = false;
    Array.prototype.forEach.call(form.elements, function (el) { el.disabled = true; });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    status.className = "status"; status.textContent = "";
    var data = new FormData(form);
    if (!data.get("accomplishment") || !data.get("vibe") || !data.get("proof")) {
      status.className = "status err";
      status.textContent = "Fill in the accomplishment, the vibe, and how a stamper would check it.";
      return;
    }
    submit.disabled = true;
    status.textContent = "Sending...";
    fetch("https://formspree.io/f/" + FORMSPREE_FORM_ID, {
      method: "POST",
      body: data,
      headers: { "Accept": "application/json" }
    }).then(function (r) {
      if (r.ok) {
        form.reset();
        status.className = "status ok";
        status.textContent = "Got it, thanks. If it makes the list, you'll see it here.";
      } else {
        throw new Error();
      }
    }).catch(function () {
      status.className = "status err";
      status.textContent = "That didn't go through. Give it a minute and try again.";
    }).then(function () { submit.disabled = false; });
  });
}
