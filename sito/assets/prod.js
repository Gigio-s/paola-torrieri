/* Paola Torrieri - paolatorrieri.it (Studio Digital Italia) */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var CFG = window.PT_CFG || {};
    var PT_URL = "https://vdwuradyigrqbtkblzzk.supabase.co", PT_KEY = "sb_publishable_saNLAtumDIk7oeHwiJe44A_l1awF-nG";
    /* Effetti 3D (attivi solo nelle versioni 3 e 4) */
    var fine = window.matchMedia("(pointer: fine)").matches, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function is3d() { var v = document.documentElement.getAttribute("data-v"); return v === "3" || v === "4"; }
    var hero = document.querySelector(".hero3d");
    if (hero && !still) {
      var stage = hero.querySelector(".h3-stage");
      var move = function (x, y) { hero.style.setProperty("--mx", x.toFixed(3)); hero.style.setProperty("--my", y.toFixed(3)); if (stage) { stage.style.setProperty("--ry", (x * 10).toFixed(2) + "deg"); stage.style.setProperty("--rx", (y * -8).toFixed(2) + "deg"); } };
      if (fine) hero.addEventListener("pointermove", function (e) { if (!is3d()) return; var r = hero.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
      hero.addEventListener("pointerleave", function () { move(0, 0); });
      if (!fine) { var t0 = 0; (function loop(t) { if (is3d() && hero.getBoundingClientRect().bottom > 0) { var k = t / 2400; move(Math.sin(k) * .6, Math.cos(k * .8) * .4); } requestAnimationFrame(loop); })(t0); }
    }
    if (fine && !still) document.querySelectorAll(".tilt").forEach(function (c) {
      c.addEventListener("pointermove", function (e) { if (!is3d()) return; var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty("--ry", (x * 12).toFixed(2) + "deg"); c.style.setProperty("--rx", (y * -10).toFixed(2) + "deg"); });
      c.addEventListener("pointerleave", function () { c.style.setProperty("--ry", "0deg"); c.style.setProperty("--rx", "0deg"); });
    });
    /* Menu mobile */
    var burger = document.querySelector(".burger"), menu = document.querySelector(".menu");
    if (burger) burger.addEventListener("click", function () { var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });

    /* Accordion FAQ */
    document.querySelectorAll(".acc button").forEach(function (b) {
      b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function () {
        var it = b.parentNode, a = it.querySelector(".ans"), o = it.classList.toggle("open");
        b.setAttribute("aria-expanded", o); a.style.maxHeight = o ? a.scrollHeight + "px" : null;
      });
    });

    /* Comparsa leggera */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .1 });
      document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
    } else document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });

    /* Modali */
    function open(id) { var m = document.getElementById(id); if (m) { m.classList.add("show"); var f = m.querySelector("button, input"); if (f) f.focus(); } }
    function close(m) { m.classList.remove("show"); }
    document.querySelectorAll(".modal").forEach(function (m) {
      m.addEventListener("click", function (e) { if (e.target === m || e.target.classList.contains("x") || e.target.hasAttribute("data-close")) close(m); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.querySelectorAll(".modal.show").forEach(close); });
    function toast(t) { var el = document.querySelector(".toast"); el.textContent = t; el.classList.add("show"); setTimeout(function () { el.classList.remove("show"); }, 4200); }

    /* Prenotazione incontro conoscitivo: Calendly se configurato, altrimenti pagina contatti */
    if (CFG.calendly) document.querySelectorAll("[data-book]").forEach(function (b) { b.href = CFG.calendly; b.target = "_blank"; b.rel = "noopener"; });

    /* Corsi dal gestionale di Paola (Supabase): se il collegamento non risponde restano le schede scritte nella pagina */
    function ptApi(path, o) {
      o = o || {}; o.headers = Object.assign({ apikey: PT_KEY, Authorization: "Bearer " + PT_KEY, "Content-Type": "application/json" }, o.headers || {});
      return fetch(PT_URL + "/rest/v1/" + path, o).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
    }
    function escH(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function euro(n) { n = Number(n) || 0; return (n % 1 ? n.toFixed(2) : String(n)).replace(".", ",") + " €"; }
    var lists = document.querySelectorAll("[data-pt-list]");
    if (lists.length && window.fetch) ptApi("pt_products?select=id,type,title,short,descr,price,cover,stripe_link,pos&status=eq.pubblicato&type=in.(corso,presenza)&order=pos.asc,title.asc").then(function (rows) {
      if (!rows.length) return;
      var html = rows.map(function (p) {
        var img = /^https?:/.test(p.cover) ? p.cover : (p.cover ? "/" + p.cover.replace(/^\//, "") : "/img/luce.jpg"), price = Number(p.price) ? euro(p.price) : "";
        var pill = p.type === "presenza" ? "In presenza" : (/^c-base$/.test(p.id) ? "Corso base" : "Corso sugli oli");
        return '<article class="course tilt reveal in"><img src="' + escH(img) + '" alt="" loading="lazy"><div class="cb lift"><span class="pill">' + pill + "</span><h3>" + escH(p.title) + "</h3>" +
          '<ul class="facts"><li><b>Formato:</b> ' + (p.type === "presenza" ? "in presenza" : "online, da seguire quando vuoi") + "</li>" + (p.descr ? "<li>" + escH(p.descr) + "</li>" : "") + "</ul>" +
          '<p class="price-s">' + (price ? "Contributo " + price : "Contributo in arrivo") + "</p>" +
          '<button class="btn btn-ghost" data-buy="' + escH(p.title + (price ? " · " + price : "")) + '" data-pid="' + escH(p.id) + '"' + (p.stripe_link ? ' data-pay="' + escH(p.stripe_link) + '"' : "") + ">Iscriviti</button></div></article>";
      });
      lists.forEach(function (l) { var max = +l.dataset.ptMax || html.length; l.innerHTML = html.slice(0, max).join(""); });
    }).catch(function () {});

    /* Iscrizione ai corsi: link di pagamento Stripe di ogni corso */
    var cur = null;
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-buy]"); if (!b) return;
      (function () {
        cur = b;
        var m = document.getElementById("m-buy"), has = !!b.dataset.pay;
        m.querySelector(".what").textContent = b.dataset.buy;
        m.querySelector(".pay").hidden = !has; m.querySelector(".nopay").hidden = has;
        var wa = m.querySelector(".wa-link"); if (wa) wa.href = "https://wa.me/393474184718?text=" + encodeURIComponent("Ciao Paola, vorrei iscrivermi a: " + b.dataset.buy);
        var ml = m.querySelector(".mail-link"); if (ml) ml.href = "mailto:dott.p.torrieri@gmail.com?subject=" + encodeURIComponent("Iscrizione: " + b.dataset.buy);
        open("m-buy");
      })();
    });
    var go = document.querySelector("#m-buy .go");
    if (go) go.addEventListener("click", function () {
      var m = document.getElementById("m-buy"), boxes = m.querySelectorAll(".pay input[type=checkbox]");
      for (var i = 0; i < boxes.length; i++) if (!boxes[i].checked) { toast("Per continuare spunta le due caselle."); return; }
      var em = document.getElementById("buy-e"), url = cur.dataset.pay;
      if (em.value && em.checkValidity()) url += (url.indexOf("?") < 0 ? "?" : "&") + "prefilled_email=" + encodeURIComponent(em.value.trim());
      if (cur.dataset.pid) url += (url.indexOf("?") < 0 ? "?" : "&") + "client_reference_id=" + encodeURIComponent(cur.dataset.pid);
      location.href = url;
    });

    /* Moduli (Netlify Forms) */
    document.querySelectorAll("form[data-netlify]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        if (!window.fetch) return;
        e.preventDefault();
        var btn = f.querySelector("button[type=submit], button:not([type])"); if (btn) btn.disabled = true;
        var fd = new FormData(f);
        if (/newsletter/.test(fd.get("form-name") || "") && fd.get("email")) ptApi("rpc/pt_subscribe", { method: "POST", body: JSON.stringify({ p_email: String(fd.get("email")) }) }).catch(function () {});
        fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fd).toString() })
          .then(function (r) { if (!r.ok) throw 0; toast(f.dataset.ok || "Grazie! Messaggio ricevuto."); f.reset(); })
          .catch(function () { toast("Invio non riuscito. Riprova o scrivimi su WhatsApp."); })
          .then(function () { if (btn) btn.disabled = false; });
      });
    });

    /* Testimonianze: scorrimento e filtri */
    document.querySelectorAll(".rv-scroll").forEach(function (w) {
      var row = w.querySelector(".rv-row"), pv = w.querySelector(".prev"), nx = w.querySelector(".next");
      function upd() { pv.disabled = row.scrollLeft < 10; nx.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 10; }
      pv.addEventListener("click", function () { row.scrollBy({ left: -330, behavior: "smooth" }); });
      nx.addEventListener("click", function () { row.scrollBy({ left: 330, behavior: "smooth" }); });
      row.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
    });
    var rf = document.querySelector(".rv-filters");
    if (rf) rf.querySelectorAll("[data-rf]").forEach(function (b) { b.addEventListener("click", function () {
      rf.querySelectorAll("[data-rf]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      document.querySelectorAll(".rv-wall .rv").forEach(function (r) { r.hidden = b.dataset.rf !== "all" && r.dataset.cat !== b.dataset.rf; });
    }); });

    /* Frasi che ruotano nella Home */
    document.querySelectorAll("[data-qrot]").forEach(function (box) {
      var qs = box.querySelectorAll(".q"), ds = box.querySelectorAll(".qdots i"), i = 0;
      if (qs.length < 2) return;
      setInterval(function () {
        qs[i].classList.remove("on"); if (ds[i]) ds[i].classList.remove("on");
        i = (i + 1) % qs.length;
        qs[i].classList.add("on"); if (ds[i]) ds[i].classList.add("on");
      }, 7000);
    });

    /* Barra azioni su telefono e torna su */
    var mbar = document.querySelector(".mbar");
    if (mbar) { var showBar = function () { mbar.classList.toggle("show", window.scrollY > 420); }; window.addEventListener("scroll", showBar, { passive: true }); showBar(); }
    var tt = document.querySelector(".totop");
    window.addEventListener("scroll", function () { tt.classList.toggle("show", window.scrollY > 900); }, { passive: true });
    tt.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
  });
})();
