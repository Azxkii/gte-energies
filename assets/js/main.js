/* GTE Énergies — script unique, sans dépendance (~ quelques Ko) */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.remove("no-js");

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  /* ---------- Thème clair / sombre ---------- */
  var tbtn = $(".theme-toggle");
  function isDark() {
    var t = root.getAttribute("data-theme");
    return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function syncThemeBtn() { if (tbtn) { tbtn.setAttribute("aria-pressed", isDark()); tbtn.setAttribute("aria-label", isDark() ? "Passer en mode clair" : "Passer en mode sombre"); } }
  if (tbtn) {
    syncThemeBtn();
    tbtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next); store("gte-theme", next); syncThemeBtn();
    });
  }

  /* ---------- Header : ombre au défilement + menu mobile ---------- */
  var header = $(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var mbtn = $(".menu-btn"), nav = $(".nav");
  if (mbtn && nav) {
    mbtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      mbtn.setAttribute("aria-expanded", open);
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("is-open"); mbtn.setAttribute("aria-expanded", "false"); }); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { nav.classList.remove("is-open"); mbtn.setAttribute("aria-expanded", "false"); mbtn.focus(); } });
  }

  /* ---------- Apparition au défilement ---------- */
  var rev = $$(".reveal");
  if ("IntersectionObserver" in window && rev.length) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("is-in"); });

  /* ---------- Bandeau RGPD ----------
     Le site ne dépose aucun cookie de suivi par défaut.
     Si un outil de mesure d'audience est ajouté plus tard, le charger
     uniquement dans loadOptional() : il ne s'exécutera qu'après accord. */
  var banner = $(".consent-banner");
  function loadOptional() { /* Ex. : statistiques respectueuses de la vie privée, à ajouter ici. */ }
  function setConsent(v) { store("gte-consent", v + "|" + Date.now()); if (banner) banner.hidden = true; if (v === "yes") loadOptional(); }
  if (banner) {
    var c = store("gte-consent"), valid = false;
    if (c) { var ts = +c.split("|")[1]; valid = Date.now() - ts < 1000 * 60 * 60 * 24 * 180; /* 6 mois */ }
    if (!valid) banner.hidden = false; else if (c.indexOf("yes") === 0) loadOptional();
    $$("[data-consent]").forEach(function (b) { b.addEventListener("click", function () { setConsent(b.getAttribute("data-consent")); }); });
  }
  $$(".open-consent").forEach(function (b) { b.addEventListener("click", function () { if (banner) { banner.hidden = false; var f = $("button", banner); if (f) f.focus(); } }); });

  /* ---------- Comparateur avant / après ---------- */
  $$(".ba").forEach(function (ba) {
    var r = $("input[type=range]", ba);
    if (!r) return;
    function set() { ba.style.setProperty("--pos", r.value + "%"); }
    function touch() { ba.classList.add("is-touched"); }
    r.addEventListener("input", function () { set(); touch(); });
    r.addEventListener("pointerdown", touch);
    set();
    /* Petite démonstration du curseur au premier affichage (désactivée si mouvement réduit) */
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var demo = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        demo.disconnect();
        var keys = [50, 30, 70, 50], i = 0;
        (function step() {
          if (ba.classList.contains("is-touched") || i >= keys.length) return;
          var from = +r.value, to = keys[i++], t0 = null;
          function anim(ts) {
            if (ba.classList.contains("is-touched")) return;
            if (!t0) t0 = ts;
            var k = Math.min((ts - t0) / 550, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            r.value = from + (to - from) * e; set();
            if (k < 1) requestAnimationFrame(anim); else setTimeout(step, 120);
          }
          requestAnimationFrame(anim);
        })();
      }, { threshold: .6 });
      demo.observe(ba);
    }
  });

  /* ---------- Carte d'intervention ---------- */
  var map = $(".map");
  if (map) {
    var out = $(".map-out");
    var cities = $$(".city", map), depts = $$(".dept", map), all = cities.concat(depts);
    function say(t) { if (out) out.textContent = t; }
    function clear() { all.forEach(function (o) { o.classList.remove("is-active"); }); }
    cities.forEach(function (c) {
      function on() { clear(); c.classList.add("is-active"); say(c.getAttribute("data-label")); }
      c.addEventListener("mouseenter", on); c.addEventListener("focus", on); c.addEventListener("click", on);
    });
    depts.forEach(function (dp) {
      dp.addEventListener("mouseenter", function () { var t = $("title", dp); if (t) say(t.textContent + " — Auvergne-Rhône-Alpes"); });
    });
    $$(".zones-list button").forEach(function (b) {
      b.addEventListener("click", function () {
        var z = b.getAttribute("data-zone"), pressed = b.getAttribute("aria-pressed") === "true";
        $$(".zones-list button").forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
        clear();
        if (!pressed) {
          b.setAttribute("aria-pressed", "true");
          all.forEach(function (c) { if ((" " + (c.getAttribute("data-zone") || "") + " ").indexOf(" " + z + " ") > -1) c.classList.add("is-active"); });
          say(b.getAttribute("data-say"));
        } else say("");
      });
    });
  }

  /* ---------- Réalisations : filtres + visionneuse ---------- */
  var chips = $$(".filters .chip");
  chips.forEach(function (ch) {
    ch.addEventListener("click", function () {
      var f = ch.getAttribute("data-filter");
      chips.forEach(function (o) { o.setAttribute("aria-pressed", o === ch); });
      $$(".shot").forEach(function (s) { s.hidden = !(f === "all" || s.getAttribute("data-cat") === f); });
    });
  });
  var lb = $("dialog.lightbox");
  if (lb && lb.showModal) {
    var media = $(".lb-media", lb), cap = $(".lb-cap", lb), idx = 0;
    function visible() { return $$(".shot").filter(function (s) { return !s.hidden; }); }
    function show(i) {
      var v = visible(); if (!v.length) return;
      idx = (i + v.length) % v.length;
      var s = v[idx], src = $(".thumb", s).firstElementChild.cloneNode(true);
      if (src.tagName === "IMG" && src.getAttribute("data-full")) src.src = src.getAttribute("data-full");
      media.innerHTML = ""; media.appendChild(src);
      cap.innerHTML = "<strong>" + $("strong", s).textContent + "</strong><br><small>" + $("figcaption span", s).textContent + "</small>";
    }
    $$(".shot button").forEach(function (b) {
      b.addEventListener("click", function () { show(visible().indexOf(b.closest(".shot"))); lb.showModal(); });
    });
    $(".lb-prev", lb).addEventListener("click", function () { show(idx - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(idx + 1); });
    $(".lb-close", lb).addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(idx - 1); if (e.key === "ArrowRight") show(idx + 1); });
  }

  /* ---------- Simulateur de pré-demande ---------- */
  var sim = $(".sim");
  if (sim) {
    var steps = $$(".sim-step", sim), bars = $$(".sim-progress span", sim), ans = {}, cur = 0;
    function go(n) {
      cur = n;
      steps.forEach(function (s, i) { s.hidden = i !== n; });
      bars.forEach(function (b, i) { b.classList.toggle("on", i <= n); });
      var h = $("h3", steps[n]); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      if (n === steps.length - 1) {
        $("[data-out=besoin]", sim).textContent = ans.besoin || "—";
        $("[data-out=batiment]", sim).textContent = ans.batiment || "—";
        $("[data-out=urgence]", sim).textContent = ans.urgence || "—";
      }
    }
    $$(".opt", sim).forEach(function (o) {
      o.addEventListener("click", function () {
        ans[o.closest(".sim-step").getAttribute("data-key")] = o.getAttribute("data-value");
        go(Math.min(cur + 1, steps.length - 1));
      });
    });
    $$(".sim-back", sim).forEach(function (b) { b.addEventListener("click", function () { go(Math.max(cur - 1, 0)); }); });
    var restart = $(".sim-restart", sim); if (restart) restart.addEventListener("click", function () { ans = {}; go(0); });
    var apply = $(".sim-apply", sim);
    if (apply) apply.addEventListener("click", function () {
      var form = $("#form-devis"); if (!form) return;
      $$("input[data-group=domaine]", form).forEach(function (i) { if (i.value === ans.besoin) i.checked = true; });
      $$("input[data-group=secteur]", form).forEach(function (i) { if (i.value === ans.batiment) i.checked = true; });
      var u = $("#f-delai", form); if (u && ans.urgence) u.value = ans.urgence;
      var m = $("#f-msg", form);
      if (m && !m.value) m.value = "Pré-demande : " + (ans.besoin || "") + " — " + (ans.batiment || "") + " — délai : " + (ans.urgence || "") + ".\n\nPrécisions sur le projet : ";
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () { var n = $("#f-nom", form); if (n) n.focus({ preventScroll: true }); }, 500);
    });
    go(0);
  }

  /* ---------- Formulaire de devis (envoi via FormSubmit) ----------
     Envoi classique (non AJAX) pour que les pièces jointes partent bien.
     FormSubmit limite les pièces jointes à 10 Mo AU TOTAL par demande. */
  var form = $("#form-devis");
  if (form) {
    var MAXTOTAL = 10 * 1024 * 1024, MAXFILES = 3, OK = /\.(pdf|jpe?g|png|webp|dwg|dxf|zip)$/i;
    var input = $("#f-files", form), slots = $$(".file-slot", form), list = $(".files", form), drop = $(".drop", form), status = $(".form-status", form);
    var canSplit = (function () { try { return !!new DataTransfer(); } catch (e) { return false; } })();
    var validFiles = true;
    function renderFiles() {
      list.innerHTML = ""; validFiles = true;
      var fs = Array.prototype.slice.call(input.files || []), total = 0;
      fs.forEach(function (f) {
        total += f.size;
        var bad = !OK.test(f.name);
        if (bad) validFiles = false;
        var li = d.createElement("li"); if (bad) li.className = "bad";
        li.textContent = f.name;
        var sp = d.createElement("span"); sp.textContent = bad ? "format non accepté" : (f.size / 1048576).toFixed(1) + " Mo";
        li.appendChild(sp); list.appendChild(li);
      });
      function warn(t) { validFiles = false; var li = d.createElement("li"); li.className = "bad"; li.textContent = t; list.appendChild(li); }
      if (fs.length > MAXFILES) warn("3 fichiers maximum.");
      if (total > MAXTOTAL) warn("Total trop lourd : " + (total / 1048576).toFixed(1) + " Mo (10 Mo maximum au total).");
      /* Répartit les fichiers dans 3 champs séparés (meilleure compatibilité avec FormSubmit) */
      if (canSplit && slots.length) {
        slots.forEach(function (sl, i) { var dt = new DataTransfer(); if (fs[i]) dt.items.add(fs[i]); sl.files = dt.files; });
        input.removeAttribute("name");
      }
    }
    input.addEventListener("change", renderFiles);
    ["dragenter", "dragover"].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.add("is-over"); }); });
    ["dragleave", "drop"].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.remove("is-over"); }); });

    function msg(t, ok) { status.className = "form-status " + (ok ? "ok" : "err"); status.textContent = t; status.setAttribute("tabindex", "-1"); status.focus(); }
    function join(group) { return $$("input[data-group=" + group + "]:checked", form).map(function (i) { return i.value; }).join(", "); }

    form.addEventListener("submit", function (e) {
      if (!form.checkValidity()) { e.preventDefault(); form.reportValidity(); return; }
      var sect = join("secteur");
      if (!sect) { e.preventDefault(); msg("Merci d'indiquer au moins un type de projet (Tertiaire, Industrie…).", false); return; }
      if (!validFiles) { e.preventDefault(); msg("Vérifiez les fichiers joints : PDF, images, DWG/DXF ou ZIP, 3 fichiers et 10 Mo maximum au total.", false); return; }
      $("input[name='Type de projet']", form).value = sect;
      $("input[name='Domaines']", form).value = join("domaine") || "Non précisé";
      /* Page de remerciement : même site que la page actuelle (fonctionne aussi en local) */
      if (/^https?:$/.test(location.protocol)) $("input[name=_next]", form).value = new URL("merci.html", location.href).href;
      var btn = $("button[type=submit]", form);
      btn.disabled = true; btn.textContent = "Envoi en cours…";
      /* Réactive le bouton si l'utilisateur revient en arrière */
      window.addEventListener("pageshow", function () { btn.disabled = false; btn.textContent = "Envoyer ma demande"; }, { once: true });
    });
  }

  /* ---------- Année du pied de page ---------- */
  $$(".year").forEach(function (y) { y.textContent = new Date().getFullYear(); });
})();
