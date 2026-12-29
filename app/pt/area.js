/* Area clienti di Paola Torrieri (Studio Digital Italia): accesso con email e password, contenuti acquistati, video protetti */
(function () {
  var P = window.PT, sb = P.sb, esc = P.esc, toast = P.toast;
  var root = document.getElementById("ac-root");
  var isNew = /[?&]nuovo=1/.test(location.search);
  var SEL_ON = false; /* selezione del mese bloccata finché non la sistemiamo (29/12/2026) */
  var st = { user: null, profile: null, owned: [], products: [], lessons: [], materials: [], progress: [], month: null };

  function chk(r) { if (r.error) throw r.error; return r.data; }
  function prod(id) { return st.products.filter(function (p) { return p.id === id; })[0] || null; }
  function lessonsOf(id) { return st.lessons.filter(function (l) { return l.product_id === id; }).sort(function (a, b) { return a.pos - b.pos; }); }
  function matsOf(id) { return st.materials.filter(function (m) { return m.product_id === id; }).sort(function (a, b) { return a.pos - b.pos; }); }
  function done(lid) { return st.progress.some(function (x) { return x.lesson_id === lid; }); }
  function go(h) { if (location.hash !== h) location.hash = h; else render(); window.scrollTo({ top: 0 }); }

  /* ---------- ospite ---------- */
  function guest(msg) {
    root.innerHTML = (isNew ? '<div class="ac-banner"><strong>Pagamento ricevuto, grazie!</strong> Se è il tuo primo acquisto crea il tuo accesso qui sotto con <b>la stessa email del pagamento</b>. Se hai già un accesso, entra: trovi subito il nuovo contenuto.</div>' : "") +
      (msg ? '<div class="ac-banner">' + msg + "</div>" : "") + '<div class="ac-grid">' +
      '<form class="ac-card" id="f-login" novalidate><h2>Entra</h2><p class="muted small">Hai già creato il tuo accesso? Entra con email e password.</p>' +
      '<label class="f" for="l-e">Email</label><input id="l-e" type="email" autocomplete="email" required>' +
      '<label class="f" for="l-p">Password</label><input id="l-p" type="password" autocomplete="current-password" required>' +
      '<p class="err" role="alert"></p><button class="gb">Entra</button><p class="small"><button type="button" class="linkbtn" data-forgot>Password dimenticata?</button></p></form>' +
      '<form class="ac-card' + (isNew ? " hi" : "") + '" id="f-reg" novalidate><h2>Prima volta qui?</h2><p class="muted small">Dopo l\'acquisto crea il tuo accesso usando <b>la stessa email con cui hai pagato</b>: così ti riconosco e ti mostro i tuoi corsi.</p>' +
      '<label class="f" for="r-n">Nome</label><input id="r-n" autocomplete="given-name" required>' +
      '<label class="f" for="r-e">Email usata per il pagamento</label><input id="r-e" type="email" autocomplete="email" required>' +
      '<label class="f" for="r-p">Scegli una password</label><input id="r-p" type="password" autocomplete="new-password" minlength="8" required placeholder="Almeno 8 caratteri">' +
      '<label class="consent"><input type="checkbox" id="r-nl"><span>Voglio ricevere la newsletter di Paola: una mail al mese con la selezione del mese e i nuovi corsi. <em>Facoltativo, puoi cambiare idea quando vuoi.</em></span></label>' +
      '<label class="consent"><input type="checkbox" id="r-pv" required><span>Ho letto l\'<a href="/privacy-cookie.html" target="_blank" rel="noopener">informativa privacy</a>.</span></label>' +
      '<p class="err" role="alert"></p><button class="gb">Crea il mio accesso</button></form></div>' +
      '<div class="ac-how"><h3>Come funziona</h3><ol><li><b>Acquisti</b> un corso o un contenuto dal sito</li><li><b>Crei il tuo accesso</b> qui, con la stessa email del pagamento</li><li><b>Confermi l\'email</b> con il link che ti arriva</li><li><b>Trovi qui</b> quello che hai acquistato, da guardare quando vuoi</li></ol></div>';
    var fl = root.querySelector("#f-login"), fr = root.querySelector("#f-reg");
    fl.addEventListener("submit", async function (e) {
      e.preventDefault(); var err = fl.querySelector(".err"), b = fl.querySelector(".gb"); err.textContent = ""; b.disabled = true;
      var r = await sb.auth.signInWithPassword({ email: P.norm(fl.querySelector("#l-e").value), password: fl.querySelector("#l-p").value });
      b.disabled = false; if (r.error) { err.textContent = P.errText(r.error); return; } start();
    });
    root.querySelector("[data-forgot]").addEventListener("click", async function () {
      var em = P.norm(fl.querySelector("#l-e").value), err = fl.querySelector(".err");
      if (!em) { err.textContent = "Scrivi la tua email qui sopra, poi premi di nuovo \"Password dimenticata\"."; return; }
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + "/area-clienti/#nuova-password" });
      err.textContent = r.error ? P.errText(r.error) : "Se l'email ha un accesso, ti arriva un link per scegliere una nuova password.";
    });
    fr.addEventListener("submit", async function (e) {
      e.preventDefault(); var err = fr.querySelector(".err"), b = fr.querySelector(".gb");
      var nm = fr.querySelector("#r-n").value.trim(), em = P.norm(fr.querySelector("#r-e").value), pw = fr.querySelector("#r-p").value;
      if (!nm || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { err.textContent = "Scrivi nome ed email."; return; }
      if (pw.length < 8) { err.textContent = "La password deve avere almeno 8 caratteri."; return; }
      if (!fr.querySelector("#r-pv").checked) { err.textContent = "Serve la presa visione dell'informativa privacy."; return; }
      b.disabled = true; err.textContent = "";
      var r = await sb.auth.signUp({ email: em, password: pw, options: { data: { name: nm, newsletter: fr.querySelector("#r-nl").checked }, emailRedirectTo: location.origin + "/area-clienti/" } });
      b.disabled = false;
      if (r.error) { err.textContent = P.errText(r.error); return; }
      if (r.data.session) return start();
      root.innerHTML = '<div class="ac-card ac-center"><h2>Controlla la tua email</h2><p>Ti ho mandato un link a <b>' + esc(em) + '</b>. Aprilo per confermare l\'indirizzo: poi entri direttamente nella tua area.</p><p class="small muted">Non lo trovi? Guarda nella cartella spam o promozioni. Se hai già un accesso con questa email, <a href="#">entra con la tua password</a>.</p></div>';
    });
  }
  function newPassword() {
    root.innerHTML = '<form class="ac-card ac-center" id="np"><h2>Scegli una nuova password</h2><label class="f" for="np1">Nuova password (almeno 8 caratteri)</label><input id="np1" type="password" minlength="8" autocomplete="new-password" required><p class="err"></p><button class="gb">Salva</button></form>';
    var f = root.querySelector("#np");
    f.addEventListener("submit", async function (e) { e.preventDefault(); var r = await sb.auth.updateUser({ password: f.querySelector("#np1").value }); if (r.error) { f.querySelector(".err").textContent = P.errText(r.error); return; } history.replaceState(null, "", location.pathname); toast("Password aggiornata."); start(); });
  }

  /* ---------- dati ---------- */
  async function load() {
    var u = st.user;
    var r = await Promise.all([sb.from("pt_profiles").select("*").eq("user_id", u.id).maybeSingle(), sb.rpc("pt_my_owned"), sb.from("pt_progress").select("lesson_id")]);
    st.profile = chk(r[0]); st.owned = (chk(r[1]) || []).map(function (x) { return typeof x === "string" ? x : x.pt_my_owned; }); st.progress = chk(r[2]) || [];
    var ids = st.owned.length ? st.owned : ["-"];
    var r2 = await Promise.all([sb.from("pt_products").select("*").in("id", ids), sb.from("pt_lessons").select("*").in("product_id", ids), sb.from("pt_materials").select("*").in("product_id", ids),
      sb.from("pt_months").select("*").eq("key", P.curKey()).in("status", ["programmato", "pubblicato"]).maybeSingle(), sb.from("pt_products").select("id,title,short,cover,type").in("status", ["pubblicato"])]);
    st.products = chk(r2[0]).sort(function (a, b) { return a.pos - b.pos; }); st.lessons = chk(r2[1]); st.materials = chk(r2[2]); st.month = r2[3].error ? null : r2[3].data; st.shop = chk(r2[4]);
  }
  async function start() {
    var s = (await sb.auth.getSession()).data.session;
    if (/nuova-password/.test(location.hash) && s) return newPassword();
    if (!s) return guest();
    st.user = s.user;
    root.innerHTML = '<div class="gx-loading">Carico i tuoi contenuti…</div>';
    try { await load(); } catch (e) { root.innerHTML = '<div class="ac-card ac-center"><p>' + esc(P.errText(e)) + '</p><button class="gb" onclick="location.reload()">Riprova</button></div>'; return; }
    render();
  }
  sb.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") { history.replaceState(null, "", "#nuova-password"); newPassword(); } });
  window.addEventListener("hashchange", function () { if (st.user && !/nuova-password/.test(location.hash)) render(); });

  /* ---------- pagine ---------- */
  function render() {
    var h = location.hash.replace("#", "");
    if (h.indexOf("c/") === 0) return course(decodeURIComponent(h.slice(2).split("/")[0]));
    if (h === "profilo") return profile();
    home();
  }
  function nav(cur) {
    var name = (st.profile && st.profile.name) || "";
    return '<div class="ac-top"><div><p class="eyebrow">La tua area</p><h1>Ciao' + (name ? " " + esc(name) : "") + '</h1></div><nav class="ac-nav"><a href="#"' + (cur === "home" ? ' aria-current="page"' : "") + '>I miei contenuti</a><a href="#profilo"' + (cur === "profilo" ? ' aria-current="page"' : "") + '>Profilo</a><button type="button" class="linkbtn" id="ac-out">Esci</button></nav></div>';
  }
  function wireNav() { root.querySelector("#ac-out").addEventListener("click", async function () { await sb.auth.signOut(); st.user = null; history.replaceState(null, "", location.pathname); guest(); }); }
  function home() {
    var mine = st.products;
    var cards = mine.map(function (p) {
      var les = lessonsOf(p.id), n = les.length, d = les.filter(function (l) { return done(l.id); }).length;
      var sub = p.type === "pacchetto" ? "Pacchetto" : (n ? d + " di " + n + " lezioni completate" : (matsOf(p.id).length ? "Materiali disponibili" : "In preparazione"));
      return '<a class="ac-item" href="#c/' + encodeURIComponent(p.id) + '"><img src="' + esc(P.cover(p.cover)) + '" alt=""><span><small>' + P.TYPE[p.type] + "</small><b>" + esc(p.title) + "</b><em>" + sub + "</em>" + (n ? '<i class="bar"><i style="width:' + Math.round(d / n * 100) + '%"></i></i>' : "") + "</span></a>";
    }).join("");
    var empty = '<div class="ac-card"><h2>Ancora nessun contenuto</h2><p>Non trovo acquisti collegati a <b>' + esc(st.user.email) + '</b>. Se hai pagato con un\'altra email, scrivimi e la collego io.</p><p><a class="gb" href="/corsi.html">Guarda i corsi</a> <a class="gl" href="mailto:dott.p.torrieri@gmail.com">Scrivimi</a></p></div>';
    var m = SEL_ON ? st.month : null, sel = "";
    if (m && m.theme) {
      var items = [];
      if (m.olio_t) items.push(["L'olio del mese", m.olio_t, m.olio_d]);
      [["corso_pid", "corso_d", "Il corso del mese"], ["medit_pid", "medit_d", "La meditazione del mese"]].forEach(function (k) { var p = st.shop.filter(function (x) { return x.id === m[k[0]]; })[0] || prod(m[k[0]]); if (p) items.push([k[2], p.short || p.title, m[k[1]], p.id]); });
      if (m.lettura_t) items.push(["La lettura del mese", m.lettura_t, m.lettura_d]);
      if (m.rituale_t) items.push(["Il rituale del mese", m.rituale_t, m.rituale_d]);
      sel = '<section class="ac-sel"><p class="eyebrow">La selezione di ' + P.mlabel(m.key).toLowerCase() + "</p><h2>" + esc(m.theme) + "</h2>" + (m.quote ? "<blockquote>" + esc(m.quote) + "</blockquote>" : "") +
        '<div class="ac-selg">' + items.map(function (i) { var own = i[3] && st.owned.indexOf(i[3]) >= 0; return "<div><small>" + i[0] + "</small><b>" + esc(i[1]) + "</b><p>" + esc(i[2] || "") + "</p>" + (i[3] ? (own ? '<a href="#c/' + encodeURIComponent(i[3]) + '">Apri</a>' : '<a href="/corsi.html">Scopri</a>') : "") + "</div>"; }).join("") + "</div></section>";
    }
    root.innerHTML = nav("home") + (mine.length ? '<h2 class="ac-h">I miei contenuti</h2><div class="ac-items">' + cards + "</div>" : empty) + sel;
    wireNav();
  }
  function profile() {
    var p = st.profile || {};
    root.innerHTML = nav("profilo") + '<div class="ac-grid"><form class="ac-card" id="pf"><h2>I tuoi dati</h2><label class="f" for="pf-n">Nome</label><input id="pf-n" value="' + esc(p.name || "") + '"><label class="f">Email</label><input value="' + esc(st.user.email) + '" disabled>' +
      '<label class="consent"><input type="checkbox" id="pf-nl"' + (p.newsletter ? " checked" : "") + '><span>Ricevo la newsletter di Paola (una mail al mese)</span></label><p class="err"></p><button class="gb">Salva</button></form>' +
      '<form class="ac-card" id="pw"><h2>Cambia password</h2><label class="f" for="pw1">Nuova password</label><input id="pw1" type="password" minlength="8" autocomplete="new-password" required placeholder="Almeno 8 caratteri"><p class="err"></p><button class="gb">Cambia password</button></form></div>' +
      '<p class="small muted">Vuoi cancellare il tuo accesso e i tuoi dati? Scrivi a <a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a>.</p>';
    wireNav();
    var f = root.querySelector("#pf");
    f.addEventListener("submit", async function (e) {
      e.preventDefault();
      try { var o = { user_id: st.user.id, email: P.norm(st.user.email), name: f.querySelector("#pf-n").value.trim(), newsletter: f.querySelector("#pf-nl").checked }; chk(await sb.from("pt_profiles").upsert(o)); st.profile = Object.assign(st.profile || {}, o); toast("Salvato."); render(); }
      catch (er) { f.querySelector(".err").textContent = P.errText(er); }
    });
    var w = root.querySelector("#pw");
    w.addEventListener("submit", async function (e) { e.preventDefault(); var r = await sb.auth.updateUser({ password: w.querySelector("#pw1").value }); if (r.error) { w.querySelector(".err").textContent = P.errText(r.error); return; } w.reset(); toast("Password cambiata."); });
  }
  function course(id) {
    var p = prod(id); if (!p) return go("#");
    if (p.type === "pacchetto") {
      root.innerHTML = nav("") + '<p class="ac-back"><a href="#">← I miei contenuti</a></p><div class="ac-card"><h2>' + esc(p.title) + "</h2><p>" + esc(p.descr) + '</p><ul class="ac-list">' + (p.includes || []).map(function (x) { var q = prod(x); return q ? '<li><a href="#c/' + encodeURIComponent(q.id) + '">' + esc(q.title) + "</a></li>" : ""; }).join("") + "</ul></div>";
      return wireNav();
    }
    var les = lessonsOf(id), mats = matsOf(id), i = Math.max(0, les.findIndex(function (l) { return !done(l.id); }));
    var m = (location.hash.match(/\/l(\d+)$/) || [])[1]; if (m) i = Math.min(les.length - 1, +m);
    var L = les[i];
    root.innerHTML = nav("") + '<p class="ac-back"><a href="#">← I miei contenuti</a></p><div class="ac-course"><div class="ac-main"><p class="eyebrow">' + P.TYPE[p.type] + "</p><h2>" + esc(p.title) + "</h2>" +
      (L ? '<div class="ac-player" id="pl"><div class="gx-loading">Preparo il video…</div></div><h3>' + (i + 1) + ". " + esc(L.title) + (L.dur ? ' <small class="muted">' + esc(L.dur) + "</small>" : "") + "</h3>" + (L.descr ? "<p>" + esc(L.descr) + "</p>" : "") +
        '<div class="ac-actions"><button type="button" class="gl" id="mk">' + (done(L.id) ? "✓ Completata" : "Segna come completata") + "</button>" + (les[i + 1] ? '<a class="gb" href="#c/' + encodeURIComponent(id) + "/l" + (i + 1) + '">Lezione successiva →</a>' : "") + "</div>"
        : '<div class="ac-card"><p>' + esc(p.descr || "Il contenuto è in preparazione: lo trovi qui appena è pronto.") + "</p></div>") +
      '</div><aside class="ac-side">' + (les.length ? '<h3>Lezioni</h3><ol class="ac-les">' + les.map(function (l, k) { return '<li class="' + (k === i ? "on " : "") + (done(l.id) ? "ok" : "") + '"><a href="#c/' + encodeURIComponent(id) + "/l" + k + '">' + esc(l.title) + (l.dur ? "<small>" + esc(l.dur) + "</small>" : "") + "</a></li>"; }).join("") + "</ol>" : "") +
      (mats.length ? '<h3>Materiali</h3><ul class="ac-mats">' + mats.map(function (x) { return '<li><button type="button" class="linkbtn" data-mat="' + x.id + '">' + esc(x.title) + "</button>" + (x.downloadable ? "" : ' <small class="muted">solo lettura</small>') + "</li>"; }).join("") + "</ul>" : "") + "</aside></div>";
    wireNav();
    root.querySelectorAll("[data-mat]").forEach(function (b) {
      b.addEventListener("click", async function () { var x = mats.filter(function (y) { return y.id === b.dataset.mat; })[0]; try { window.open(await P.signed(x.file_path, 3600, x.downloadable ? x.file_path.split("/").pop() : false), "_blank", "noopener"); } catch (er) { toast(P.errText(er), true); } });
    });
    if (!L) return;
    var mk = root.querySelector("#mk");
    mk.addEventListener("click", async function () {
      try { if (done(L.id)) { chk(await sb.from("pt_progress").delete().eq("user_id", st.user.id).eq("lesson_id", L.id)); st.progress = st.progress.filter(function (x) { return x.lesson_id !== L.id; }); }
        else { chk(await sb.from("pt_progress").upsert({ user_id: st.user.id, lesson_id: L.id })); st.progress.push({ lesson_id: L.id }); }
        mk.textContent = done(L.id) ? "✓ Completata" : "Segna come completata"; } catch (er) { toast(P.errText(er), true); }
    });
    var pl = root.querySelector("#pl");
    if (!L.video_path) { pl.innerHTML = '<div class="gx-loading">Il video di questa lezione arriva a breve.</div>'; return; }
    P.signed(L.video_path, 4 * 3600).then(function (u) {
      var audio = /\.(mp3|m4a|wav|ogg)$/i.test(L.video_path);
      pl.innerHTML = audio ? '<audio controls controlsList="nodownload" preload="metadata" src="' + esc(u) + '"></audio>' : '<video controls controlsList="nodownload noremoteplayback" disablePictureInPicture playsinline preload="metadata" src="' + esc(u) + '"></video><span class="ac-wm">' + esc(st.user.email) + "</span>";
      var v = pl.querySelector("video,audio"); v.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      v.addEventListener("ended", function () { if (!done(L.id)) mk.click(); });
    }, function (er) { pl.innerHTML = '<div class="gx-loading">' + esc(P.errText(er)) + "</div>"; });
  }

  start();
})();
