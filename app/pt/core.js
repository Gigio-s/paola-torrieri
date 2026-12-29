/* Paola Torrieri - funzioni comuni di gestionale e area clienti (Studio Digital Italia).
   La chiave qui sotto è quella pubblica di Supabase: i permessi veri li decidono le regole del database. */
(function () {
  var URL_SB = "https://vdwuradyigrqbtkblzzk.supabase.co";
  var KEY_SB = "sb_publishable_saNLAtumDIk7oeHwiJe44A_l1awF-nG";
  var sb = window.supabase.createClient(URL_SB, KEY_SB, { auth: { persistSession: true, storageKey: "pt-auth" } });

  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  var TYPE = { corso: "Corso online", presenza: "Incontro in presenza", meditazione: "Meditazione", guida: "Guida", libro: "Libro", pacchetto: "Pacchetto" };

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(e) { return String(e || "").trim().toLowerCase(); }
  function eur(n) { n = Number(n) || 0; return (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0).replace(".", ",") + " €"; }
  function fdate(s) { if (!s) return ""; var d = new Date(s); if (isNaN(d)) return s; return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear(); }
  function mlabel(key) { var p = key.split("-"), t = MESI[+p[1] - 1] + " " + p[0]; return t.charAt(0).toUpperCase() + t.slice(1); }
  function curKey() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2); }
  function slug(t) { return norm(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file"; }
  function cover(c, base) {
    if (!c) return (base || "/pt/") + "img/luce.jpg";
    if (/^https?:/.test(c)) return c;
    return (base || "/pt/") + c;
  }
  function toast(t, bad) {
    var el = document.querySelector(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.toggle("bad", !!bad); el.classList.add("show"); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove("show"); }, bad ? 7000 : 4200);
  }
  function errText(e) {
    var m = (e && (e.message || e.error_description || e.error)) || String(e || "");
    if (/Invalid login credentials/i.test(m)) return "Email o password non corretti.";
    if (/Email not confirmed/i.test(m)) return "Devi ancora confermare l'email: apri il link che ti abbiamo mandato.";
    if (/already registered|already been registered/i.test(m)) return "Questa email ha già un accesso. Entra con la tua password o recuperala.";
    if (/Password should be/i.test(m)) return "La password deve avere almeno 8 caratteri.";
    if (/rate limit|too many/i.test(m)) return "Troppi tentativi ravvicinati: riprova tra qualche minuto.";
    if (/exceeded the maximum allowed size|Payload too large|413/i.test(m)) return "Il file è troppo grande (massimo 50 MB).";
    if (/Failed to fetch|NetworkError/i.test(m)) return "Connessione assente o instabile: riprova.";
    return m || "Qualcosa non ha funzionato. Riprova.";
  }

  /* caricamento file con barra di avanzamento (l'SDK non la offre) */
  async function upload(bucket, path, file, onProg) {
    var s = await sb.auth.getSession(); var tok = s.data.session && s.data.session.access_token;
    if (!tok) throw new Error("Sessione scaduta: esci e rientra.");
    return new Promise(function (ok, ko) {
      var x = new XMLHttpRequest();
      x.open("POST", URL_SB + "/storage/v1/object/" + bucket + "/" + path.split("/").map(encodeURIComponent).join("/"));
      x.setRequestHeader("Authorization", "Bearer " + tok);
      x.setRequestHeader("apikey", KEY_SB);
      x.setRequestHeader("x-upsert", "true");
      x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      x.setRequestHeader("cache-control", "3600");
      x.upload.onprogress = function (e) { if (e.lengthComputable && onProg) onProg(e.loaded / e.total); };
      x.onload = function () { if (x.status >= 200 && x.status < 300) ok(path); else { var m = x.responseText; try { m = JSON.parse(m).message || m; } catch (e) {} ko(new Error(x.status === 413 ? "413" : m)); } };
      x.onerror = function () { ko(new Error("Failed to fetch")); };
      x.send(file);
    });
  }
  function publicUrl(bucket, path) { return URL_SB + "/storage/v1/object/public/" + bucket + "/" + path; }
  async function signed(path, sec, download) {
    var r = await sb.storage.from("pt-media").createSignedUrl(path, sec || 7200, download ? { download: download } : undefined);
    if (r.error) throw r.error; return r.data.signedUrl;
  }

  window.PT = { sb: sb, URL_SB: URL_SB, MESI: MESI, TYPE: TYPE, esc: esc, norm: norm, eur: eur, fdate: fdate, mlabel: mlabel, curKey: curKey, slug: slug, cover: cover, toast: toast, errText: errText, upload: upload, publicUrl: publicUrl, signed: signed, MAXMB: 50 };
})();
