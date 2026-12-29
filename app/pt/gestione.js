/* Gestionale di Paola Torrieri (Studio Digital Italia) - dati su Supabase, file nell'archivio pt-media / pt-covers */
(function () {
  var P = window.PT, sb = P.sb, esc = P.esc, eur = P.eur, fdate = P.fdate, toast = P.toast;
  var root = document.getElementById("gx-root");
  var SECT = [["panoramica", "Panoramica"], ["corsi", "Corsi e contenuti"], ["clienti", "Clienti e accessi"], ["pagamenti", "Pagamenti"], ["newsletter", "Newsletter"], ["selezione", "Selezione del mese"]];
  var ST = { pubblicato: ["Pubblicato", "ok"], bozza: ["Bozza", "warn"], riservato: ["Riservato alle clienti", "info"], programmato: ["Programmato", "info"], attesa: ["Da preparare", "mute"] };
  var db = null, me = null, editing = null, editMonth = null, q = "";
  var SEL_ON = false; /* selezione del mese bloccata finché non la sistemiamo (29/12/2026) */

  function pill(t, c) { return '<span class="gp ' + (c || "") + '">' + t + "</span>"; }
  function prod(id) { return db.products.filter(function (p) { return p.id === id; })[0] || null; }
  function lessonsOf(id) { return db.lessons.filter(function (l) { return l.product_id === id; }).sort(function (a, b) { return a.pos - b.pos; }); }
  function matsOf(id) { return db.materials.filter(function (m) { return m.product_id === id; }).sort(function (a, b) { return a.pos - b.pos; }); }
  function profileOf(email) { email = P.norm(email); return db.profiles.filter(function (p) { return P.norm(p.email) === email; })[0] || null; }
  function owned(email) {
    email = P.norm(email); var ids = [];
    function add(id) { var p = prod(id); if (!p || ids.indexOf(id) >= 0) return; if (p.type === "pacchetto") { ids.push(id); (p.includes || []).forEach(add); return; } ids.push(id); (p.gift || []).forEach(add); }
    db.payments.forEach(function (p) { if (!p.revoked && P.norm(p.email) === email && p.product_id) add(p.product_id); });
    db.grants.forEach(function (g) { if (P.norm(g.email) === email) add(g.product_id); });
    return ids;
  }
  function clients() {
    var map = {};
    function k(e, n) { e = P.norm(e); if (!e) return; map[e] = map[e] || { email: e, name: "" }; if (n && !map[e].name) map[e].name = n; }
    db.payments.forEach(function (p) { k(p.email, p.name); });
    db.grants.forEach(function (g) { k(g.email, ""); });
    db.profiles.forEach(function (p) { k(p.email, p.name); });
    return Object.keys(map).map(function (e) { var c = map[e]; c.profile = profileOf(e); c.ids = owned(e); c.pays = db.payments.filter(function (p) { return P.norm(p.email) === e; }); c.grants = db.grants.filter(function (g) { return P.norm(g.email) === e; }); return c; })
      .sort(function (a, b) { return (a.name || a.email).localeCompare(b.name || b.email); });
  }
  function nlList() {
    var l = {}; db.subs.forEach(function (s) { l[P.norm(s.email)] = { email: P.norm(s.email), date: s.created_at, src: "Modulo del sito" }; });
    db.profiles.forEach(function (p) { if (p.newsletter && !l[P.norm(p.email)]) l[P.norm(p.email)] = { email: P.norm(p.email), date: p.created_at, src: "Area clienti" }; });
    return Object.keys(l).map(function (k) { return l[k]; }).sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
  }
  function filled(m) { var n = 0; ["olio_t", "corso_pid", "medit_pid", "lettura_t", "rituale_t"].forEach(function (k) { if (m[k]) n++; }); return n; }
  function chk(r) { if (r.error) throw r.error; return r.data; }

  async function loadAll() {
    var t = ["pt_products", "pt_lessons", "pt_materials", "pt_payments", "pt_grants", "pt_profiles", "pt_subscribers", "pt_months"];
    var r = await Promise.all(t.map(function (n) { return sb.from(n).select("*"); }));
    r.forEach(function (x) { if (x.error) throw x.error; });
    db = { products: r[0].data.sort(function (a, b) { return a.pos - b.pos || a.title.localeCompare(b.title); }), lessons: r[1].data, materials: r[2].data,
      payments: r[3].data.sort(function (a, b) { return (b.paid_at || "").localeCompare(a.paid_at || ""); }), grants: r[4].data, profiles: r[5].data, subs: r[6].data,
      months: r[7].data.sort(function (a, b) { return a.key.localeCompare(b.key); }) };
  }
  async function refresh() { try { await loadAll(); render(); } catch (e) { toast(P.errText(e), true); } }

  /* ---------- accesso ---------- */
  function login(msg) {
    root.className = "gx-login";
    root.innerHTML = '<form class="gx-lcard" id="gl"><img src="/pt/img/logo-paola.png" alt="" width="70"><h1>Gestionale</h1><p class="muted">Accesso riservato a Paola</p>' +
      '<label for="ge">Email</label><input id="ge" type="email" autocomplete="username" required><label for="gpw">Password</label><input id="gpw" type="password" autocomplete="current-password" required>' +
      '<p class="err" id="gerr">' + esc(msg || "") + '</p><button class="gb">Entra</button><button type="button" class="linkbtn" id="gforgot">Ho dimenticato la password</button></form>';
    var f = root.querySelector("#gl");
    f.addEventListener("submit", async function (e) {
      e.preventDefault(); var b = f.querySelector(".gb"); b.disabled = true; b.textContent = "Accesso…";
      var r = await sb.auth.signInWithPassword({ email: P.norm(f.querySelector("#ge").value), password: f.querySelector("#gpw").value });
      b.disabled = false; b.textContent = "Entra";
      if (r.error) { f.querySelector("#gerr").textContent = P.errText(r.error); return; }
      start();
    });
    root.querySelector("#gforgot").addEventListener("click", async function () {
      var em = P.norm(f.querySelector("#ge").value); if (!em) { f.querySelector("#gerr").textContent = "Scrivi prima la tua email."; return; }
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + "/gestione/#nuova-password" });
      f.querySelector("#gerr").textContent = r.error ? P.errText(r.error) : "Se l'email è giusta, ti arriva un link per scegliere una nuova password.";
    });
  }
  function newPassword() {
    root.className = "gx-login";
    root.innerHTML = '<form class="gx-lcard" id="np"><img src="/pt/img/logo-paola.png" alt="" width="70"><h1>Nuova password</h1><label for="np1">Nuova password (almeno 8 caratteri)</label><input id="np1" type="password" minlength="8" autocomplete="new-password" required><p class="err" id="nperr"></p><button class="gb">Salva</button></form>';
    var f = root.querySelector("#np");
    f.addEventListener("submit", async function (e) {
      e.preventDefault(); var r = await sb.auth.updateUser({ password: f.querySelector("#np1").value });
      if (r.error) { f.querySelector("#nperr").textContent = P.errText(r.error); return; }
      history.replaceState(null, "", "#panoramica"); toast("Password aggiornata."); start();
    });
  }
  async function start() {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return login();
    if (/nuova-password/.test(location.hash)) return newPassword();
    me = s.user;
    var a = await sb.rpc("pt_is_admin");
    if (a.error || !a.data) { await sb.auth.signOut(); return login("Questo account non è abilitato al gestionale."); }
    root.className = ""; root.innerHTML = '<div class="gx-loading">Carico i dati…</div>';
    try { await loadAll(); } catch (e) { root.innerHTML = '<div class="gx-loading">' + esc(P.errText(e)) + "</div>"; return; }
    if (!location.hash || location.hash.length < 2) history.replaceState(null, "", "#panoramica");
    render();
  }
  sb.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") { history.replaceState(null, "", "#nuova-password"); newPassword(); } });

  /* ---------- struttura ---------- */
  function cur() { var h = location.hash.replace("#", "").split("/")[0]; return SECT.some(function (s) { return s[0] === h; }) ? h : "panoramica"; }
  function shell(c, body) {
    root.className = "gx";
    root.innerHTML = '<aside class="gx-side"><a class="gx-brand" href="#panoramica"><img src="/pt/img/logo-paola.png" alt=""><span>Paola Torrieri<small>Gestionale</small></span></a><nav>' +
      SECT.map(function (s) { var lock = s[0] === "selezione" && !SEL_ON; return '<a href="#' + s[0] + '"' + (s[0] === c ? ' aria-current="page"' : "") + (lock ? ' class="lock"' : "") + ">" + s[1] + (lock ? ' <small>in arrivo</small>' : "") + "</a>"; }).join("") +
      '</nav><div class="gx-foot"><a href="/" target="_blank" rel="noopener">Apri il sito ↗</a><a href="/area-clienti/" target="_blank" rel="noopener">Apri l\'area clienti ↗</a><button type="button" id="g-rel">Aggiorna i dati</button><button type="button" id="g-out">Esci</button></div></aside>' +
      '<main class="gx-main"><div class="gx-top"><h1>' + SECT.filter(function (s) { return s[0] === c; })[0][1] + '</h1><span class="gx-env">' + esc(me.email) + "</span></div>" + body + "</main>";
    root.querySelector("#g-out").addEventListener("click", async function () { await sb.auth.signOut(); login(); });
    root.querySelector("#g-rel").addEventListener("click", refresh);
  }
  function render() {
    if (!db) return;
    var c = cur(), V = { panoramica: [vPanoramica, null], corsi: [vCorsi, wireCorsi], clienti: [vClienti, wireClienti], pagamenti: [vPagamenti, wirePagamenti], newsletter: [vNewsletter, wireNewsletter], selezione: [vSelezione, wireSelezione] }[c];
    shell(c, V[0]()); if (V[1]) V[1]();
  }
  window.addEventListener("hashchange", function () { if (db && !/nuova-password/.test(location.hash)) { editing = null; editMonth = null; render(); } });

  /* ---------- panoramica ---------- */
  function vPanoramica() {
    var cl = clients(), reg = cl.filter(function (c) { return c.profile; }).length, wait = cl.filter(function (c) { return !c.profile && c.ids.length; });
    var mk = P.curKey(), inc = db.payments.filter(function (p) { return !p.revoked && (p.paid_at || "").slice(0, 7) === mk; }).reduce(function (a, p) { return a + Number(p.amount); }, 0);
    var todo = [];
    db.products.forEach(function (p) {
      if (p.status !== "pubblicato") return;
      if (!Number(p.price) && p.type !== "pacchetto") todo.push('"' + esc(p.short || p.title) + '" è pubblicato senza prezzo. <a href="#corsi">Sistema</a>');
      if (!p.stripe_link && Number(p.price)) todo.push('"' + esc(p.short || p.title) + '": manca il link di pagamento Stripe. <a href="#corsi">Aggiungilo</a>');
      if (p.type === "corso" && !lessonsOf(p.id).some(function (l) { return l.video_path; })) todo.push('"' + esc(p.short || p.title) + '": non ci sono ancora video. <a href="#corsi">Caricali</a>');
    });
    wait.forEach(function (c) { todo.push(esc(c.name || c.email) + " ha un acquisto ma non ha ancora creato l'accesso all'area clienti."); });
    var nm = db.months.filter(function (m) { return m.key > mk; })[0];
    if (SEL_ON && nm && filled(nm) < 5) todo.push("Selezione di " + P.mlabel(nm.key).toLowerCase() + ": mancano " + (5 - filled(nm)) + " voci. <a href=\"#selezione\">Completala</a>");
    if (!todo.length) todo.push("Tutto in ordine.");
    var last = db.payments.slice(0, 6);
    return '<div class="gx-stats"><div><b>' + reg + "</b><span>clienti con accesso all'area</span></div><div><b>" + wait.length + "</b><span>hanno acquistato, non ancora registrate</span></div><div><b>" + nlList().length + "</b><span>iscritte alla newsletter</span></div><div><b>" + eur(inc) + "</b><span>incassi di " + P.MESI[new Date().getMonth()] + "</span></div></div>" +
      '<div class="gx-two"><section class="gx-box"><h2>Da fare</h2><ul class="gx-todo">' + todo.map(function (t) { return "<li>" + t + "</li>"; }).join("") + '</ul></section><section class="gx-box"><h2>Ultimi pagamenti</h2>' +
      (last.length ? '<ul class="gx-feed">' + last.map(function (p) { var pr = prod(p.product_id); return "<li><b>" + esc(p.name || p.email) + "</b><small>" + esc(pr ? pr.short || pr.title : "") + "</small><span>" + fdate(p.paid_at) + " · " + eur(p.amount) + (p.revoked ? " · annullato" : "") + "</span></li>"; }).join("") + "</ul>" : '<p class="muted">Ancora nessun pagamento. Quando qualcuno compra dal sito, lo vedi qui in automatico.</p>') + "</section></div>";
  }

  /* ---------- corsi e contenuti ---------- */
  function vCorsi() {
    var cl = clients();
    var rows = db.products.map(function (p) {
      var n = cl.filter(function (c) { return c.ids.indexOf(p.id) >= 0; }).length, les = lessonsOf(p.id), vids = les.filter(function (l) { return l.video_path; }).length;
      var cont = p.type === "pacchetto" ? "contiene " + (p.includes || []).length + " contenuti" : vids + " / " + les.length + " video · " + matsOf(p.id).length + " materiali";
      return '<tr><td><img class="th" src="' + esc(P.cover(p.cover)) + '" alt=""></td><td><b>' + esc(p.title) + '</b><br><small class="muted">' + P.TYPE[p.type] + "</small></td><td>" + eur(p.price) + "</td><td>" + cont + "</td><td>" + n + "</td><td>" + pill(ST[p.status][0], ST[p.status][1]) + (p.stripe_link || !Number(p.price) ? "" : " " + pill("Senza Stripe", "warn")) + '</td><td><button type="button" class="gl" data-ed="' + esc(p.id) + '">Modifica</button></td></tr>';
    }).join("");
    var form = editing ? editForm(editing === "new" ? { id: "", type: "corso", title: "", short: "", descr: "", price: 0, cover: "", status: "bozza", stripe_link: "", includes: [], gift: [] } : prod(editing)) : "";
    return '<div class="gx-bar"><p class="muted">Quello che pubblichi qui compare sul sito. Chi paga con Stripe trova il contenuto nella sua area clienti in automatico.</p><button type="button" class="gb" id="c-new">+ Nuovo corso o contenuto</button></div>' + form +
      '<div class="gx-box tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Titolo</th><th>Prezzo</th><th>Contenuti</th><th>Clienti</th><th>Stato</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<div class="gx-note"><b>Video protetti.</b> I video si guardano solo dentro l\'area clienti, da chi ha acquistato, con link che scadono dopo poche ore e senza pulsante di download. Ogni file può pesare al massimo ' + P.MAXMB + " MB: esporta i video in 720p (circa 10-15 minuti per file).</div>";
  }
  function editForm(p) {
    var types = Object.keys(P.TYPE).map(function (t) { return '<option value="' + t + '"' + (p.type === t ? " selected" : "") + ">" + P.TYPE[t] + "</option>"; }).join("");
    var st = ["bozza", "pubblicato", "riservato"].map(function (s) { return '<option value="' + s + '"' + (p.status === s ? " selected" : "") + ">" + { bozza: "Bozza (non visibile)", pubblicato: "Pubblicato sul sito", riservato: "Riservato (solo a chi lo riceve)" }[s] + "</option>"; }).join("");
    var others = db.products.filter(function (o) { return o.id !== p.id; });
    function chips(key, label) {
      return '<fieldset class="full"><legend>' + label + '</legend><div class="gx-chips">' + others.map(function (o) { var on = (p[key] || []).indexOf(o.id) >= 0; return '<label class="chk"><input type="checkbox" data-' + key + '="' + esc(o.id) + '"' + (on ? " checked" : "") + "> " + esc(o.short || o.title) + "</label>"; }).join("") + "</div></fieldset>";
    }
    var les = p.id ? lessonsOf(p.id) : [], mats = p.id ? matsOf(p.id) : [];
    return '<form class="gx-box gx-form" id="c-form"><h2>' + (p.id ? "Modifica: " + esc(p.short || p.title) : "Nuovo contenuto") + '</h2><div class="g2">' +
      '<label>Titolo<input id="cf-t" value="' + esc(p.title) + '" required></label><label>Nome breve<input id="cf-s" value="' + esc(p.short) + '" placeholder="Come appare nelle schede"></label>' +
      '<label>Tipo<select id="cf-y">' + types + '</select></label><label>Prezzo (€)<input id="cf-p" type="number" min="0" step="0.01" value="' + Number(p.price) + '"></label>' +
      '<label class="full">Descrizione<textarea id="cf-d" rows="3">' + esc(p.descr) + "</textarea></label>" +
      '<label class="full">Link di pagamento Stripe<input id="cf-k" type="url" value="' + esc(p.stripe_link) + '" placeholder="https://buy.stripe.com/..."><small class="muted">Lo crei in Stripe > Link di pagamento. Il sito ci aggiunge da solo l\'email della cliente e il codice del contenuto.</small></label>' +
      '<label>Copertina<input id="cf-c" type="file" accept="image/jpeg,image/png,image/webp"><img class="cov-prev" id="cf-cp" src="' + esc(P.cover(p.cover)) + '" alt=""></label>' +
      '<label>Stato<select id="cf-st">' + st + "</select></label>" +
      chips("includes", "Se è un pacchetto: cosa contiene") + chips("gift", "In regalo con questo contenuto") + "</div>" +
      (p.id ? '<h3>Lezioni</h3><ol class="les" id="les">' + les.map(lessonRow).join("") + '</ol><button type="button" class="gl" id="cf-add">+ Aggiungi lezione</button>' +
        '<h3>Materiali (PDF, audio, schede)</h3><ul class="mats" id="mats">' + mats.map(matRow).join("") + '</ul><label class="up" style="margin-top:8px">+ Carica un materiale<input id="cf-mat" type="file" hidden></label>'
        : '<p class="small muted">Salva il contenuto per aggiungere lezioni, video e materiali.</p>') +
      '<div class="gx-actions"><button class="gb">Salva</button><button type="button" class="gl" id="cf-x">Chiudi</button>' + (p.id ? '<button type="button" class="gl" id="cf-del" style="margin-left:auto;border-color:#b4553f;color:#8b3a26">Elimina contenuto</button>' : "") + "</div></form>";
  }
  function lessonRow(l, i) {
    return '<li data-id="' + l.id + '"><input class="lt" value="' + esc(l.title) + '" aria-label="Titolo lezione" placeholder="Titolo della lezione"><input class="ld" value="' + esc(l.dur) + '" aria-label="Durata" placeholder="Durata">' +
      '<span class="vs">' + (l.video_path ? pill("Video caricato", "ok") : '<label class="up">Carica video<input type="file" accept="video/mp4,video/webm,video/quicktime,audio/*" hidden></label>') + "</span>" +
      '<span><button type="button" class="ico" data-mv="-1" title="Sposta su">↑</button> <button type="button" class="ico" data-mv="1" title="Sposta giù">↓</button></span>' +
      '<div class="row2"><input type="text" class="lx" value="' + esc(l.descr) + '" placeholder="Nota per la cliente (facoltativa)" aria-label="Nota lezione">' + (l.video_path ? '<label class="up">Sostituisci video<input type="file" accept="video/mp4,video/webm,video/quicktime,audio/*" hidden></label><button type="button" class="ico" data-play>Guarda</button>' : "") + '<button type="button" class="ico del" data-dl>Elimina lezione</button></div><div class="prog"><i></i></div></li>';
  }
  function matRow(m) {
    return '<li data-id="' + m.id + '"><input class="mt" value="' + esc(m.title) + '" aria-label="Nome del materiale"><label class="chk"><input type="checkbox" class="mdl"' + (m.downloadable ? " checked" : "") + "> scaricabile</label><button type=\"button\" class=\"ico\" data-open>Apri</button><button type=\"button\" class=\"ico del\" data-dm>Elimina</button></li>";
  }
  function wireCorsi() {
    root.querySelector("#c-new").addEventListener("click", function () { editing = "new"; render(); window.scrollTo({ top: 0 }); });
    root.querySelectorAll("[data-ed]").forEach(function (b) { b.addEventListener("click", function () { editing = b.dataset.ed; render(); window.scrollTo({ top: 0 }); }); });
    var f = root.querySelector("#c-form"); if (!f) return;
    var p = editing === "new" ? null : prod(editing), newCover = null;
    f.querySelector("#cf-x").addEventListener("click", function () { editing = null; render(); });
    f.querySelector("#cf-c").addEventListener("change", function (e) { newCover = e.target.files[0] || null; if (newCover) f.querySelector("#cf-cp").src = URL.createObjectURL(newCover); });
    async function saveProduct(silent) {
      var o = {
        title: f.querySelector("#cf-t").value.trim() || "Senza titolo", short: f.querySelector("#cf-s").value.trim(), type: f.querySelector("#cf-y").value,
        price: Number(f.querySelector("#cf-p").value) || 0, descr: f.querySelector("#cf-d").value.trim(), stripe_link: f.querySelector("#cf-k").value.trim(), status: f.querySelector("#cf-st").value,
        includes: [].map.call(f.querySelectorAll("[data-includes]:checked"), function (x) { return x.dataset.includes; }),
        gift: [].map.call(f.querySelectorAll("[data-gift]:checked"), function (x) { return x.dataset.gift; }), updated_at: new Date().toISOString()
      };
      if (!o.short) o.short = o.title.split(":")[0].trim();
      if (o.stripe_link && !/^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//.test(o.stripe_link)) throw new Error("Il link Stripe deve iniziare con https://buy.stripe.com/");
      var id = p ? p.id : (o.type.charAt(0) + "-" + P.slug(o.short || o.title)).slice(0, 40);
      if (!p && prod(id)) id += "-" + Date.now().toString(36).slice(-4);
      if (newCover) {
        if (newCover.size > 5 * 1048576) throw new Error("La copertina deve pesare meno di 5 MB.");
        var path = id + "/" + Date.now().toString(36) + "-" + P.slug(newCover.name.replace(/\.[^.]+$/, "")) + "." + (newCover.name.split(".").pop() || "jpg").toLowerCase();
        await P.upload("pt-covers", path, newCover); o.cover = P.publicUrl("pt-covers", path); newCover = null;
      }
      if (p) chk(await sb.from("pt_products").update(o).eq("id", id));
      else { o.id = id; o.pos = db.products.length + 1; chk(await sb.from("pt_products").insert(o)); }
      // lezioni e materiali: salva titoli, durate e note
      var lrows = [].map.call(f.querySelectorAll("#les li"), function (li, i) { return { id: li.dataset.id, title: li.querySelector(".lt").value.trim(), dur: li.querySelector(".ld").value.trim(), descr: li.querySelector(".lx").value.trim(), pos: i + 1 }; });
      for (var i = 0; i < lrows.length; i++) chk(await sb.from("pt_lessons").update({ title: lrows[i].title, dur: lrows[i].dur, descr: lrows[i].descr, pos: lrows[i].pos }).eq("id", lrows[i].id));
      var mrows = [].map.call(f.querySelectorAll("#mats li"), function (li, i) { return { id: li.dataset.id, title: li.querySelector(".mt").value.trim(), downloadable: li.querySelector(".mdl").checked, pos: i + 1 }; });
      for (var j = 0; j < mrows.length; j++) chk(await sb.from("pt_materials").update({ title: mrows[j].title, downloadable: mrows[j].downloadable, pos: mrows[j].pos }).eq("id", mrows[j].id));
      editing = id; await loadAll(); if (!silent) toast(p ? "Salvato." : "Creato: ora puoi aggiungere lezioni e materiali."); render();
    }
    f.addEventListener("submit", async function (e) { e.preventDefault(); var b = f.querySelector(".gb"); b.disabled = true; try { await saveProduct(); } catch (er) { toast(P.errText(er), true); b.disabled = false; } });
    if (!p) return;
    var del = f.querySelector("#cf-del");
    del.addEventListener("click", async function () {
      var n = clients().filter(function (c) { return c.ids.indexOf(p.id) >= 0; }).length;
      if (n) { toast("Non si può eliminare: " + n + " clienti lo hanno acquistato. Mettilo in bozza per toglierlo dal sito.", true); return; }
      if (!confirm("Eliminare \"" + p.title + "\" con lezioni e materiali? Non si può annullare.")) return;
      try {
        var files = lessonsOf(p.id).map(function (l) { return l.video_path; }).concat(matsOf(p.id).map(function (m) { return m.file_path; })).filter(Boolean);
        if (files.length) await sb.storage.from("pt-media").remove(files);
        chk(await sb.from("pt_products").delete().eq("id", p.id)); editing = null; await loadAll(); toast("Contenuto eliminato."); render();
      } catch (er) { toast(P.errText(er), true); }
    });
    f.querySelector("#cf-add").addEventListener("click", async function () {
      try { await saveProduct(true); chk(await sb.from("pt_lessons").insert({ product_id: p.id, pos: lessonsOf(p.id).length + 1, title: "Nuova lezione" })); await loadAll(); render(); var ins = root.querySelectorAll("#les .lt"); if (ins.length) { ins[ins.length - 1].focus(); ins[ins.length - 1].select(); } } catch (er) { toast(P.errText(er), true); }
    });
    f.querySelectorAll("#les li").forEach(function (li) {
      var L = db.lessons.filter(function (l) { return l.id === li.dataset.id; })[0];
      li.querySelectorAll("input[type=file]").forEach(function (inp) {
        inp.addEventListener("change", async function () {
          var file = inp.files[0]; if (!file) return;
          if (file.size > P.MAXMB * 1048576) { toast("Il file pesa " + Math.round(file.size / 1048576) + " MB: il massimo è " + P.MAXMB + " MB. Esportalo in 720p o dividilo in due lezioni.", true); inp.value = ""; return; }
          var pr = li.querySelector(".prog"), bar = pr.querySelector("i"); pr.classList.add("on"); bar.style.width = "2%";
          try {
            var ext = (file.name.split(".").pop() || "mp4").toLowerCase();
            var path = p.id + "/lezioni/" + L.id + "-" + Date.now().toString(36) + "." + ext;
            await P.upload("pt-media", path, file, function (x) { bar.style.width = Math.round(x * 100) + "%"; });
            var old = L.video_path; chk(await sb.from("pt_lessons").update({ video_path: path }).eq("id", L.id));
            if (old && old !== path) await sb.storage.from("pt-media").remove([old]);
            await saveProduct(true); toast("Video caricato e protetto.");
          } catch (er) { pr.classList.remove("on"); toast(P.errText(er), true); }
        });
      });
      var play = li.querySelector("[data-play]");
      if (play) play.addEventListener("click", async function () { try { window.open(await P.signed(L.video_path, 3600), "_blank", "noopener"); } catch (er) { toast(P.errText(er), true); } });
      li.querySelector("[data-dl]").addEventListener("click", async function () {
        if (!confirm("Eliminare la lezione \"" + (L.title || "") + "\"" + (L.video_path ? " e il suo video" : "") + "?")) return;
        try { if (L.video_path) await sb.storage.from("pt-media").remove([L.video_path]); chk(await sb.from("pt_lessons").delete().eq("id", L.id)); await saveProduct(true); } catch (er) { toast(P.errText(er), true); }
      });
      li.querySelectorAll("[data-mv]").forEach(function (b) {
        b.addEventListener("click", function () { var d = +b.dataset.mv, ol = li.parentNode; if (d < 0 && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling); if (d > 0 && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li); toast("Ordine cambiato: premi Salva per confermarlo."); });
      });
    });
    f.querySelector("#cf-mat").addEventListener("change", async function (e) {
      var file = e.target.files[0]; if (!file) return;
      if (file.size > P.MAXMB * 1048576) { toast("Il file è troppo grande: massimo " + P.MAXMB + " MB.", true); return; }
      try {
        var ext = (file.name.split(".").pop() || "pdf").toLowerCase(), base = file.name.replace(/\.[^.]+$/, "");
        var path = p.id + "/materiali/" + Date.now().toString(36) + "-" + P.slug(base) + "." + ext;
        toast("Carico " + file.name + "…");
        await P.upload("pt-media", path, file);
        chk(await sb.from("pt_materials").insert({ product_id: p.id, title: base, file_path: path, pos: matsOf(p.id).length + 1, downloadable: /pdf|zip|doc|mp3|m4a/.test(ext) }));
        await saveProduct(true); toast("Materiale caricato.");
      } catch (er) { toast(P.errText(er), true); }
    });
    f.querySelectorAll("#mats li").forEach(function (li) {
      var M = db.materials.filter(function (m) { return m.id === li.dataset.id; })[0];
      li.querySelector("[data-open]").addEventListener("click", async function () { try { window.open(await P.signed(M.file_path, 3600), "_blank", "noopener"); } catch (er) { toast(P.errText(er), true); } });
      li.querySelector("[data-dm]").addEventListener("click", async function () {
        if (!confirm("Eliminare il materiale \"" + M.title + "\"?")) return;
        try { await sb.storage.from("pt-media").remove([M.file_path]); chk(await sb.from("pt_materials").delete().eq("id", M.id)); await saveProduct(true); } catch (er) { toast(P.errText(er), true); }
      });
    });
  }

  /* ---------- clienti e accessi ---------- */
  function vClienti() {
    var cl = clients().filter(function (c) { return !q || (c.email + " " + c.name).toLowerCase().indexOf(q) >= 0; });
    var opts = db.products.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.short || p.title) + "</option>"; }).join("");
    var rows = cl.map(function (c) {
      var acc = c.profile ? pill("Registrata il " + fdate(c.profile.created_at), "ok") : pill("Non ancora registrata", "warn");
      var items = c.pays.map(function (p) { var pr = prod(p.product_id); return pill(esc(pr ? pr.short || pr.title : "?") + " · " + (p.via === "Stripe" ? "pagato" : esc(p.via)) + (p.revoked ? " · annullato" : ""), p.revoked ? "bad" : "ok"); })
        .concat(c.grants.map(function (g) { var pr = prod(g.product_id); return '<span class="gp info">' + esc(pr ? pr.short || pr.title : "?") + ' · dato da te<button type="button" title="Togli accesso" data-rg="' + g.id + '">×</button></span>'; })).join(" ");
      return '<tr><td><b>' + esc(c.name || "-") + '</b><br><small class="muted">' + esc(c.email) + "</small></td><td>" + acc + (c.profile && c.profile.newsletter ? " " + pill("Newsletter", "info") : "") + '</td><td><div class="gx-chips">' + (items || '<span class="muted small">Nessun contenuto</span>') + '</div></td><td class="nw"><button type="button" class="gl" data-give="' + esc(c.email) + '">Dai accesso</button></td></tr>';
    }).join("");
    return '<div class="gx-bar"><input class="gx-search" id="cq" type="search" placeholder="Cerca per nome o email" value="' + esc(q) + '"><p class="muted">Le clienti si registrano nell\'area clienti con la stessa email del pagamento e trovano i contenuti già sbloccati.</p></div>' +
      '<form class="gx-box gx-form" id="give"><h2>Dai accesso a un contenuto</h2><p class="small muted">Per un regalo, un pagamento in contanti o con bonifico, o per sistemare un acquisto fatto con un\'altra email.</p><div class="g2"><label>Email della cliente<input id="gv-e" type="email" required></label><label>Contenuto<select id="gv-p">' + opts + '</select></label><label class="full">Nota (facoltativa)<input id="gv-n" placeholder="Es. regalo, bonifico del 12/01"></label></div><div class="gx-actions"><button class="gb">Dai accesso</button></div></form>' +
      '<div class="gx-box tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Area clienti</th><th>Contenuti</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="4" class="muted">Ancora nessuna cliente.</td></tr>') + "</tbody></table></div>";
  }
  function wireClienti() {
    var s = root.querySelector("#cq"); s.addEventListener("input", function () { q = s.value.trim().toLowerCase(); var pos = s.selectionStart; render(); var n = root.querySelector("#cq"); n.focus(); n.setSelectionRange(pos, pos); });
    var g = root.querySelector("#give");
    g.addEventListener("submit", async function (e) {
      e.preventDefault(); var em = P.norm(g.querySelector("#gv-e").value), pid = g.querySelector("#gv-p").value;
      if (owned(em).indexOf(pid) >= 0) { toast("Ha già accesso a questo contenuto."); return; }
      try { chk(await sb.from("pt_grants").insert({ email: em, product_id: pid, note: g.querySelector("#gv-n").value.trim() })); await loadAll(); toast("Accesso dato a " + em + "."); render(); } catch (er) { toast(P.errText(er), true); }
    });
    root.querySelectorAll("[data-give]").forEach(function (b) { b.addEventListener("click", function () { g.querySelector("#gv-e").value = b.dataset.give; g.scrollIntoView({ behavior: "smooth" }); g.querySelector("#gv-p").focus(); }); });
    root.querySelectorAll("[data-rg]").forEach(function (b) {
      b.addEventListener("click", async function () { if (!confirm("Togliere questo accesso?")) return; try { chk(await sb.from("pt_grants").delete().eq("id", b.dataset.rg)); await loadAll(); toast("Accesso tolto."); render(); } catch (er) { toast(P.errText(er), true); } });
    });
  }

  /* ---------- pagamenti ---------- */
  function vPagamenti() {
    var opts = db.products.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.short || p.title) + "</option>"; }).join("");
    var rows = db.payments.map(function (p) {
      var pr = prod(p.product_id);
      return "<tr" + (p.revoked ? ' style="opacity:.55"' : "") + "><td class=\"nw\">" + fdate(p.paid_at) + "</td><td><b>" + esc(p.name || "-") + '</b><br><small class="muted">' + esc(p.email) + "</small></td><td>" + esc(pr ? pr.short || pr.title : "-") + "</td><td>" + eur(p.amount) + "</td><td>" + esc(p.via) + "</td><td>" +
        (p.revoked ? '<button type="button" class="gl" data-rv="' + esc(p.id) + '" data-to="0">Riattiva</button>' : '<button type="button" class="gl" data-rv="' + esc(p.id) + '" data-to="1">Annulla accesso</button>') + "</td></tr>";
    }).join("");
    return '<div class="gx-note top">I pagamenti con Stripe arrivano qui da soli. "Annulla accesso" serve per i rimborsi: il rimborso dei soldi si fa da Stripe.</div>' +
      '<form class="gx-box gx-form" id="pm"><h2>Registra un pagamento a mano</h2><div class="g2"><label>Nome<input id="pm-n"></label><label>Email<input id="pm-e" type="email" required></label><label>Contenuto<select id="pm-p">' + opts + '</select></label><label>Importo (€)<input id="pm-a" type="number" min="0" step="0.01" required></label><label>Modalità<select id="pm-v"><option>Bonifico</option><option>Contanti</option><option>PayPal</option><option>Altro</option></select></label><label>Data<input id="pm-d" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></label></div><div class="gx-actions"><button class="gb">Registra</button></div></form>' +
      '<div class="gx-box tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Cliente</th><th>Contenuto</th><th>Importo</th><th>Modalità</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="6" class="muted">Ancora nessun pagamento.</td></tr>') + "</tbody></table></div>";
  }
  function wirePagamenti() {
    var f = root.querySelector("#pm");
    f.addEventListener("submit", async function (e) {
      e.preventDefault();
      var o = { id: "man_" + Date.now().toString(36), name: f.querySelector("#pm-n").value.trim(), email: P.norm(f.querySelector("#pm-e").value), product_id: f.querySelector("#pm-p").value, amount: Number(f.querySelector("#pm-a").value) || 0, via: f.querySelector("#pm-v").value, paid_at: new Date(f.querySelector("#pm-d").value + "T12:00:00").toISOString() };
      try { chk(await sb.from("pt_payments").insert(o)); await loadAll(); toast("Pagamento registrato: il contenuto è sbloccato per " + o.email + "."); render(); } catch (er) { toast(P.errText(er), true); }
    });
    root.querySelectorAll("[data-rv]").forEach(function (b) {
      b.addEventListener("click", async function () {
        var to = b.dataset.to === "1"; if (to && !confirm("La cliente non vedrà più questo contenuto. Continuare?")) return;
        try { chk(await sb.from("pt_payments").update({ revoked: to }).eq("id", b.dataset.rv)); await loadAll(); toast(to ? "Accesso annullato." : "Accesso riattivato."); render(); } catch (er) { toast(P.errText(er), true); }
      });
    });
  }

  /* ---------- newsletter ---------- */
  function vNewsletter() {
    var l = nlList();
    return '<div class="gx-stats"><div><b>' + l.length + "</b><span>iscritte in totale</span></div><div><b>" + db.subs.length + "</b><span>dal modulo del sito</span></div><div><b>" + db.profiles.filter(function (p) { return p.newsletter; }).length + "</b><span>dall'area clienti</span></div></div>" +
      '<div class="gx-bar"><form id="nl-add" class="gx-inline" style="display:flex;gap:8px;flex-wrap:wrap"><input id="nl-e" type="email" placeholder="Aggiungi un\'email" required style="max-width:280px"><button class="gb">Aggiungi</button></form><span style="display:flex;gap:8px"><button type="button" class="gl" id="nl-copy">Copia tutte le email</button><button type="button" class="gl" id="nl-csv">Scarica CSV</button></span></div>' +
      '<div class="gx-box tbl-wrap"><table class="tbl"><thead><tr><th>Email</th><th>Da dove</th><th>Dal</th><th></th></tr></thead><tbody>' +
      (l.map(function (s) { return "<tr><td>" + esc(s.email) + "</td><td>" + esc(s.src) + "</td><td>" + fdate(s.date) + "</td><td>" + (s.src === "Modulo del sito" ? '<button type="button" class="gl" data-un="' + esc(s.email) + '">Togli</button>' : '<small class="muted">la cliente la gestisce dalla sua area</small>') + "</td></tr>"; }).join("") || '<tr><td colspan="4" class="muted">Ancora nessuna iscritta.</td></tr>') +
      '</tbody></table></div><div class="gx-note">Per spedire la newsletter copia le email o scarica il CSV e caricali nel programma che usi per le mail (es. Brevo o MailerLite). Togli sempre chi chiede di non riceverla più.</div>';
  }
  function wireNewsletter() {
    var f = root.querySelector("#nl-add");
    f.addEventListener("submit", async function (e) { e.preventDefault(); try { chk(await sb.from("pt_subscribers").upsert({ email: P.norm(f.querySelector("#nl-e").value), source: "gestionale" })); await loadAll(); toast("Aggiunta."); render(); } catch (er) { toast(P.errText(er), true); } });
    root.querySelectorAll("[data-un]").forEach(function (b) { b.addEventListener("click", async function () { if (!confirm("Togliere " + b.dataset.un + " dalla newsletter?")) return; try { chk(await sb.from("pt_subscribers").delete().eq("email", b.dataset.un)); await loadAll(); toast("Tolta."); render(); } catch (er) { toast(P.errText(er), true); } }); });
    root.querySelector("#nl-copy").addEventListener("click", function () { var t = nlList().map(function (s) { return s.email; }).join(", "); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast("Email copiate."); }, function () { prompt("Copia le email:", t); }); });
    root.querySelector("#nl-csv").addEventListener("click", function () {
      var csv = "email,origine,data\n" + nlList().map(function (s) { return [s.email, s.src, (s.date || "").slice(0, 10)].join(","); }).join("\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "newsletter-paola-" + new Date().toISOString().slice(0, 10) + ".csv"; a.click();
    });
  }

  /* ---------- selezione del mese ---------- */
  function vSelezione() {
    if (!SEL_ON) return '<div class="gx-box gx-lockbox"><h2>Selezione del mese: in arrivo</h2><p class="muted">Questa sezione la stiamo sistemando insieme e per ora è bloccata. Non compare né sul sito né nell\'area clienti. Ti avvisiamo appena è pronta.</p></div>';
    var ck = P.curKey();
    if (!editMonth) editMonth = (db.months.filter(function (m) { return m.key >= ck; })[0] || db.months[0] || {}).key;
    var m = db.months.filter(function (x) { return x.key === editMonth; })[0];
    var grid = '<div class="gx-months">' + db.months.map(function (x) {
      return '<button type="button" class="gx-month' + (x.key === editMonth ? " on" : "") + '" data-mk="' + x.key + '"><span class="ml">' + P.mlabel(x.key) + "</span><b>" + esc(x.theme || "-") + "</b>" + pill(ST[x.status][0], ST[x.status][1]) + '<small class="muted">' + filled(x) + "/5 voci</small></button>";
    }).join("") + '<button type="button" class="gx-month" id="m-add"><span class="ml">+ Aggiungi un mese</span></button></div>';
    if (!m) return grid;
    function popt(sel, types) { return '<option value="">-</option>' + db.products.filter(function (p) { return types.indexOf(p.type) >= 0; }).map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === sel ? " selected" : "") + ">" + esc(p.short || p.title) + "</option>"; }).join(""); }
    var st = ["attesa", "bozza", "programmato", "pubblicato"].map(function (s) { return '<option value="' + s + '"' + (m.status === s ? " selected" : "") + ">" + { attesa: "Da preparare", bozza: "Bozza", programmato: "Pronto (va online a inizio mese)", pubblicato: "Pubblicato" }[s] + "</option>"; }).join("");
    return grid + '<form class="gx-box gx-form" id="mf"><h2>Selezione di ' + P.mlabel(m.key).toLowerCase() + '</h2><div class="g2">' +
      '<label>Tema del mese<input id="m-theme" value="' + esc(m.theme) + '"></label><label>Stato<select id="m-st">' + st + "</select></label>" +
      '<label class="full">Frase del mese<textarea id="m-quote" rows="2">' + esc(m.quote) + "</textarea></label>" +
      '<label>Olio del mese<input id="m-ot" value="' + esc(m.olio_t) + '"></label><label>Perché lo consiglio<input id="m-od" value="' + esc(m.olio_d) + '"></label>' +
      '<label>Corso consigliato<select id="m-cp">' + popt(m.corso_pid, ["corso", "presenza"]) + '</select></label><label>Nota sul corso<input id="m-cd" value="' + esc(m.corso_d) + '"></label>' +
      '<label>Meditazione consigliata<select id="m-mp">' + popt(m.medit_pid, ["meditazione", "pacchetto"]) + '</select></label><label>Nota sulla meditazione<input id="m-md" value="' + esc(m.medit_d) + '"></label>' +
      '<label>Lettura del mese<input id="m-lt" value="' + esc(m.lettura_t) + '"></label><label>Perché la consiglio<input id="m-ld" value="' + esc(m.lettura_d) + '"></label>' +
      '<label>Rituale del mese<input id="m-rt" value="' + esc(m.rituale_t) + '"></label><label>Come si fa<input id="m-rd" value="' + esc(m.rituale_d) + '"></label>' +
      '</div><div class="gx-actions"><button class="gb">Salva</button></div><p class="small muted">"Pronto" e "Pubblicato" sono visibili sul sito e nell\'area clienti dal primo giorno del mese.</p></form>';
  }
  function wireSelezione() {
    if (!SEL_ON) return;
    root.querySelectorAll("[data-mk]").forEach(function (b) { b.addEventListener("click", function () { editMonth = b.dataset.mk; render(); }); });
    root.querySelector("#m-add").addEventListener("click", async function () {
      var last = db.months.length ? db.months[db.months.length - 1].key : P.curKey(), y = +last.slice(0, 4), mo = +last.slice(5) + 1; if (mo > 12) { mo = 1; y++; }
      var k = y + "-" + ("0" + mo).slice(-2);
      try { chk(await sb.from("pt_months").insert({ key: k })); editMonth = k; await loadAll(); render(); } catch (er) { toast(P.errText(er), true); }
    });
    var f = root.querySelector("#mf"); if (!f) return;
    f.addEventListener("submit", async function (e) {
      e.preventDefault();
      var v = function (id) { return f.querySelector(id).value.trim(); };
      var o = { theme: v("#m-theme"), status: v("#m-st"), quote: v("#m-quote"), olio_t: v("#m-ot"), olio_d: v("#m-od"), corso_pid: v("#m-cp"), corso_d: v("#m-cd"), medit_pid: v("#m-mp"), medit_d: v("#m-md"), lettura_t: v("#m-lt"), lettura_d: v("#m-ld"), rituale_t: v("#m-rt"), rituale_d: v("#m-rd"), updated_at: new Date().toISOString() };
      try { chk(await sb.from("pt_months").update(o).eq("key", editMonth)); await loadAll(); toast("Selezione salvata."); render(); } catch (er) { toast(P.errText(er), true); }
    });
  }

  start();
})();
