import os, json
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "sito")
BASE = "https://paolatorrieri.it"
CFG = json.load(open(os.path.join(HERE, "config.json"), encoding="utf-8"))
STRIPE = CFG["stripe"]          # titolo corso -> link di pagamento Stripe
CALENDLY = CFG["calendly"]      # link Calendly per l'incontro conoscitivo (vuoto = pagina contatti)
SEDE = CFG["sede"]              # indirizzo per condizioni di vendita
PAGES = []
os.makedirs(OUT + "/assets", exist_ok=True)

DROP = '<svg viewBox="0 0 18 22" aria-hidden="true"><path fill="currentColor" d="M9 0C9 0 0 9.6 0 14a9 9 0 0 0 18 0C18 9.6 9 0 9 0Zm-3.4 14.6a1 1 0 0 1 1-1 2.4 2.4 0 0 0 2.4-2.4 1 1 0 1 1 2 0 4.4 4.4 0 0 1-4.4 4.4 1 1 0 0 1-1-1Z"/></svg>'
SEP = '<div class="sep">' + DROP + '</div>'
I = lambda n: "img/" + n
import html as _h
exec(open(os.path.join(HERE, "reviews.py"), encoding="utf-8").read())
REVIEWS = [r for r in REVIEWS if not r.get("hide") and not r.get("check")]  # WA0081 nascosta finche Paola non conferma (Casa Zani)
def rev_card(r):
    t = _h.escape(r["t"]).replace("\n", "<br>")
    if r.get("cut") == "start": t = "… " + t
    if r.get("cut") == "end": t = t + " …"
    who = r.get("sign") or "Messaggio a Paola"
    return f'''<figure class="rv" data-cat="{r["cat"]}"><svg class="rv-q" viewBox="0 0 32 24" aria-hidden="true"><path fill="currentColor" d="M0 24V14C0 6.3 4.4 1.6 12 0l1.4 3.2C8.8 4.6 6.6 7.6 6.4 11.4H12V24H0zm19 0V14c0-7.7 4.4-12.4 12-14l1 3.2c-4.6 1.4-6.8 4.4-7 8.2H31V24H19z"/></svg><blockquote>{t}</blockquote><figcaption><span class="rv-who">{who}</span><span class="rv-cat">{CATS[r["cat"]]}</span></figcaption></figure>'''
def rev_by_id(*ids):
    return "".join(rev_card(r) for i in ids for r in REVIEWS if r["id"] == i)
def rev_strip(title, ids):
    return f'''<section class="rv-band"><div class="wrap"><div class="center narrow"><p class="eyebrow">Le vostre parole</p><h2>{title}</h2></div>
  <div class="rv-scroll mt"><button type="button" class="rv-nav prev" aria-label="Precedenti">‹</button><div class="rv-row">{rev_by_id(*ids)}</div><button type="button" class="rv-nav next" aria-label="Successive">›</button></div>
  <p class="center mt"><a class="more" href="recensioni.html">Leggi tutte le testimonianze</a></p></div></section>'''
DOTERRA = "https://office.doterra.com/paolatorrieri/"
WA_SVG = '<svg class="wa-ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C22 6.45 17.5 2 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.24 8.24 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z"/></svg>'
BOOK_BTN = '<a href="contatti.html#prenota" class="btn btn-accent" data-book>Prenota il tuo incontro conoscitivo gratuito</a>'

PERCORSI = [("counseling.html", "Counseling a Vicenza e online"),
            ("benessere-olistico.html", "Benessere olistico"),
            ("famiglia-relazioni.html", "Famiglia e relazioni")]
SHOP = [("corsi.html", "Corsi sugli oli"), ("shop.html#meditazioni", "Meditazioni"), ("shop.html#oli", "Oli essenziali")]

def header(cur):
    def li(h, l, extra=""):
        ac = ' aria-current="page"' if h == cur else ""
        return f'<li><a href="{h}"{ac}>{l}{extra}</a></li>'
    perc = "".join(li(h, l) for h, l in PERCORSI)
    shop = "".join(li(h, l) for h, l in SHOP)
    pc = ' aria-current="page"' if cur in [h for h, _ in PERCORSI] else ""
    sc = ' aria-current="page"' if cur in ["shop.html", "corsi.html"] else ""
    return f'''<a class="skip" href="#main">Vai al contenuto</a>
<div class="topbar"><div class="wrap">
  <div class="tb-l"><a href="tel:+393474184718">Tel. +39 347 4184718</a><a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a></div>
  <div class="tb-r"><span>Vicenza e online</span><a href="https://www.instagram.com/paola.torrieri/" target="_blank" rel="noopener">Instagram</a><a href="/area-clienti/">Area clienti</a></div>
</div></div>
<header class="site-header"><div class="wrap hdr">
  <a class="brand" href="index.html"><img class="logo-img" src="{I('logo-paola.png')}" alt="Logo Paola Torrieri" width="110" height="120"><span><span class="name">Paola Torrieri</span><span class="tag"><span>Dott.ssa in Psicologia Magistrale</span><span>Counselor Dinamico Relazionale</span></span></span></a>
  <nav aria-label="Menu principale"><ul class="menu">
    {li("chi-sono.html", "Chi sono")}
    <li class="has-sub"><a href="counseling.html"{pc}>Percorsi</a><ul class="sub">{perc}</ul></li>
    <li class="has-sub"><a href="corsi.html"{sc}>Corsi e risorse</a><ul class="sub">{shop}</ul></li>
    {li("collaborazioni.html", "Collaborazioni")}{li("recensioni.html", "Le vostre parole")}{li("contatti.html", "Contatti")}
  </ul></nav>
  <div class="hdr-cta"><a href="tel:+393474184718" class="tel-m" aria-label="Chiama Paola"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></a><a href="contatti.html#prenota" class="btn btn-sm" data-book>Prenota</a><button class="burger" aria-label="Apri il menu" aria-expanded="false">☰</button></div>
</div></header>'''

FOOTER = f'''<footer class="site-footer"><div class="wrap">
  <div class="fgrid">
    <div><h4>Paola Torrieri</h4>
      <p>Dott.ssa in Psicologia Magistrale · Counselor Dinamico Relazionale · Spirituale. Il mio lavoro nasce dal progetto MammaModelloBase.</p>
      <div class="socials"><a href="https://www.instagram.com/paola.torrieri/" target="_blank" rel="noopener" aria-label="Instagram">IG</a><a href="https://www.facebook.com/MammaModelloBase" target="_blank" rel="noopener" aria-label="Facebook">FB</a><a href="https://www.youtube.com/@mammamodellobase" target="_blank" rel="noopener" aria-label="YouTube">YT</a><a href="https://wa.me/393474184718" target="_blank" rel="noopener" aria-label="WhatsApp">{WA_SVG}</a></div></div>
    <div><h4>Percorsi</h4><ul>{"".join(f'<li><a href="{h}">{l}</a></li>' for h, l in PERCORSI)}<li><a href="chi-sono.html#formazione">Formazione e titoli</a></li></ul></div>
    <div><h4>Corsi e risorse</h4><ul>{"".join(f'<li><a href="{h}">{l}</a></li>' for h, l in SHOP)}<li><a href="collaborazioni.html">Collaborazioni</a></li></ul></div>
    <div><h4>Info e contatti</h4><ul><li><a href="inizia-qui.html">Inizia da qui (link Instagram)</a></li><li><a href="recensioni.html">Le vostre parole</a></li><li><a href="faq.html">Domande frequenti</a></li><li><a href="tel:+393474184718">+39 347 4184718</a></li><li><a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a></li><li><a href="contatti.html#prenota" data-book>Prenota l'incontro gratuito</a></li></ul></div>
  </div>
  <div class="fnl"><div><h4 style="margin:0">Newsletter</h4><p class="small" style="margin:4px 0 0">Una mail al mese con i nuovi corsi e qualche spunto per stare bene.</p></div>
  <form class="nl-form" name="newsletter-breve" method="POST" data-netlify="true" netlify-honeypot="sito-web" data-ok="Grazie! Ti sei iscritta alla newsletter."><input type="hidden" name="form-name" value="newsletter-breve"><p hidden><input name="sito-web"></p><div class="row"><input type="email" name="email" placeholder="La tua email" aria-label="Email per la newsletter" required><button class="btn btn-accent">Iscriviti</button></div><label class="consent"><input type="checkbox" name="privacy" value="si" required><span>Ho letto l'<a href="privacy-cookie.html">informativa privacy</a>.</span></label></form></div>
  <p class="disclaimer">Il counseling è un percorso di crescita personale e non sostituisce la psicoterapia né il parere medico.</p>
</div>
<div class="fbottom"><div class="wrap"><span>© 2026 Paola Torrieri · P.IVA 04103580249</span><span><a href="privacy-cookie.html">Privacy e cookie</a> · <a href="condizioni-vendita.html">Condizioni di vendita</a> · Sito di <a href="https://studiodigitalitalia.it" target="_blank" rel="noopener">Studio Digital Italia</a></span></div></div>
</footer>
<div class="modal" id="m-buy" role="dialog" aria-modal="true" aria-labelledby="mbu-t"><div class="box-m">
  <button class="x" aria-label="Chiudi">×</button>
  <h3 id="mbu-t">La tua iscrizione</h3><p class="what" style="font-weight:700"></p>
  <div class="pay">
  <label class="f" for="buy-e">La tua email</label><input id="buy-e" type="email" placeholder="la-tua@email.it" autocomplete="email">
  <p class="small muted" style="margin:8px 0 0">Il pagamento avviene su Stripe, in modo sicuro. Dopo il pagamento ricevi da Paola, a questa email, l'accesso alle lezioni del corso.</p>
  <label class="consent"><input type="checkbox"> <span>Accetto le <a href="condizioni-vendita.html" target="_blank">condizioni di vendita</a>.</span></label>
  <label class="consent" style="margin-top:10px"><input type="checkbox"> <span>Chiedo l'accesso immediato al contenuto digitale e prendo atto che così perdo il diritto di recesso (art. 59 Codice del Consumo).</span></label>
  <div class="btn-row"><button class="btn go">Continua al pagamento</button><button class="btn btn-ghost" data-close>Annulla</button></div>
  </div>
  <div class="nopay" hidden><p>Le iscrizioni online a questo corso aprono a breve. Scrivimi e ti riservo il posto.</p>
  <div class="btn-row"><a class="btn wa-link" href="https://wa.me/393474184718" target="_blank" rel="noopener">Scrivimi su WhatsApp</a><a class="btn btn-ghost mail-link" href="mailto:dott.p.torrieri@gmail.com">Mandami una email</a></div></div>
</div></div>
<nav class="mbar" aria-label="Azioni rapide"><a href="contatti.html#prenota" data-book class="mb-a">Prenota l'incontro gratuito</a><a href="https://wa.me/393474184718" target="_blank" rel="noopener" class="mb-c" aria-label="Scrivimi su WhatsApp">{WA_SVG}</a></nav><button class="totop" aria-label="Torna su">↑</button><div class="toast" role="status" aria-live="polite"></div>
<script>window.PT_CFG={{calendly:"{CALENDLY}"}};</script><script src="assets/prod.js"></script>'''

def page(fn, title, desc, body, cur=None, og="paola-hero.jpg", index=True):
    cur = fn if cur is None else cur
    if index: PAGES.append(fn)
    html = f'''<!DOCTYPE html>
<html lang="it" data-v="4">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{BASE}/{"" if fn == "index.html" else fn}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{BASE}/{I(og)}"><meta property="og:url" content="{BASE}/{"" if fn == "index.html" else fn}"><meta property="og:type" content="website"><meta property="og:locale" content="it_IT">{LD if fn == "index.html" else ""}
<link rel="icon" href="{I('favicon.png')}">

<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
{header(cur)}
<main id="main">
{body}
</main>
{FOOTER}
</body>
</html>
'''
    open(os.path.join(OUT, fn), "w", encoding="utf-8").write(html)

LD = """<script type="application/ld+json">{"@context":"https://schema.org","@type":"ProfessionalService","name":"Paola Torrieri","description":"Counselor Dinamico Relazionale a Vicenza e online: counseling, benessere olistico, famiglia e relazioni, corsi sugli oli essenziali.","url":"https://paolatorrieri.it/","image":"https://paolatorrieri.it/img/paola-hero.jpg","telephone":"+39 347 4184718","email":"dott.p.torrieri@gmail.com","areaServed":["Vicenza","Italia"],"address":{"@type":"PostalAddress","addressLocality":"Vicenza","addressCountry":"IT"},"founder":{"@type":"Person","name":"Paola Torrieri","jobTitle":"Counselor Dinamico Relazionale"},"sameAs":["https://www.instagram.com/paola.torrieri/","https://www.facebook.com/MammaModelloBase","https://www.youtube.com/@mammamodellobase"]}</script>"""

def ptitle(crumb, h1, lead=""):
    return f'''<section class="page-title"><div class="wrap"><p class="crumbs"><a href="index.html">Home</a> › {crumb}</p><h1>{h1}</h1>{f'<p class="lead">{lead}</p>' if lead else ''}</div></section>'''

def book_band(t="Facciamo conoscenza", p="Un incontro gratuito di 15 minuti su Zoom per conoscerci e capire insieme se il percorso fa per te. Nessun impegno."):
    return f'''<section class="bg-dark cta-book"><div class="wrap narrow center reveal"><p class="eyebrow">Il primo passo</p><h2>{t}</h2><p>{p}</p><div class="btn-row" style="justify-content:center">{BOOK_BTN}</div></div></section>'''

def nl_block(title="Ricevi la newsletter mensile", text="Una mail al mese con i nuovi corsi, le date degli incontri e qualche spunto per stare bene."):
    return f'''<section class="sec-sm"><div class="wrap"><div class="nl reveal">
  <div><p class="eyebrow">Newsletter</p><h2>{title}</h2><p class="muted">{text}</p></div>
  <form class="nl-form" name="newsletter" method="POST" data-netlify="true" netlify-honeypot="sito-web" data-ok="Grazie! Ti sei iscritta alla newsletter."><input type="hidden" name="form-name" value="newsletter"><p hidden><input name="sito-web"></p>
    <div class="row"><input type="text" name="nome" placeholder="Il tuo nome" aria-label="Nome" required><input type="email" name="email" placeholder="La tua email" aria-label="Email" required></div>
    <label class="consent"><input type="checkbox" name="privacy" value="si" required> <span>Ho letto l'<a href="privacy-cookie.html">informativa privacy</a> e voglio ricevere la newsletter.</span></label>
    <button class="btn">Iscriviti</button>
  </form></div></div></section>'''

# ---------------------------------------------------------------- PRODOTTI
PRODUCTS = {
  "kit": dict(name="Gli oli essenziali che uso", kind="doTERRA", price="Sul mio negozio", ext=DOTERRA,
              img="oli-diffusore.jpg", desc="Gli oli dei miei percorsi e dei miei corsi: li ordini dal mio negozio doTERRA e ti arrivano a casa."),
  "corsi": dict(name="I corsi sugli oli essenziali", kind="Corsi online", href="corsi.html", img="oli-goccia.jpg", desc=""),
}

def prod_card(key):
    p = PRODUCTS[key]
    return f'''<article class="prod tilt reveal"><div class="stage"><img class="cover" src="{I(p["img"])}" alt="" loading="lazy"></div><div class="cb lift"><span class="pill">{p["kind"]}</span><h3>{p["name"]}</h3><p>{p["desc"]}</p><div class="foot"><span class="pr-s">{p["price"]}</span><a class="btn btn-sm" href="{p["ext"]}" target="_blank" rel="noopener">Vai al negozio</a></div></div></article>'''

COURSES_REAL = [
  ("oli-goccia.jpg", "Neroli: La Cura dei tuoi Talenti", "25 €"),
  ("oli-respiro.jpg", "Zenzero: Il Coraggio di Agire", "25 €"),
  ("oli-mani.jpg", "Mirra: Sentirti al Sicuro", "25 €"),
  ("mare-alba.jpg", "Tea Tree Olio della Purificazione - Maschile e Femminile", "25 €"),
  ("bosco-pastello.jpg", "Patchouli: Ritrovare il proprio Centro", "25 €"),
  ("online-zoom2.jpg", "Copaiba: Il Balsamo Interiore", "25 €"),
]
COURSE_BASE = ("oli-diffusore.jpg", "Corso base di Aromaterapia", CFG.get("prezzo_corso_base", ""))
PT_IDS = {"Corso base di Aromaterapia": "c-base", "Neroli: La Cura dei tuoi Talenti": "c-ner", "Zenzero: Il Coraggio di Agire": "c-zen", "Mirra: Sentirti al Sicuro": "c-mir",
          "Tea Tree Olio della Purificazione - Maschile e Femminile": "c-tea", "Patchouli: Ritrovare il proprio Centro": "c-pat", "Copaiba: Il Balsamo Interiore": "c-cop"}
def course_card(img, title, price, pill="Corso sugli oli"):
    pr = f"Contributo {price}" if price else "Contributo in arrivo"
    buy = f"{title} · {price}" if price else title
    pay = STRIPE.get(title, "")
    dp = f' data-pay="{pay}"' if pay else ""
    return f'''<article class="course tilt reveal"><img src="{I(img)}" alt="" loading="lazy"><div class="cb lift">
  <span class="pill">{pill}</span><h3>{title}</h3>
  <ul class="facts"><li><b>Formato:</b> online, da seguire quando vuoi</li><li><b>Dentro trovi:</b> le lezioni e la meditazione guidata dell'olio</li></ul>
  <p class="price-s">{pr}</p>
  <button class="btn btn-ghost" data-buy="{buy}" data-pid="{PT_IDS.get(title, "")}"{dp}>Iscriviti</button></div></article>'''
def all_courses():
    return course_card(*COURSE_BASE, pill="Corso base") + "".join(course_card(*c) for c in COURSES_REAL)

# ---------------------------------------------------------------- HOME
cards3 = [("counseling.html", "seduta-2.jpg", "Counseling a Vicenza e online", "Uno spazio di ascolto per gestire le emozioni, affrontare i cambiamenti e migliorare le relazioni."),
          ("benessere-olistico.html", "oli-diffusore.jpg", "Benessere olistico", "Psicoaromaterapia, meditazione e Bioanalogia Essenziale: corpo, mente e spirito in equilibrio."),
          ("famiglia-relazioni.html", "seduta-3.jpg", "Famiglia e relazioni", "Genitori, adolescenti, coppie e tutor dell'apprendimento per DSA, BES e ADHD.")]
cards_html = "".join(f'<article class="card tilt reveal"><img src="{I(i)}" alt="" loading="lazy"><div class="cb lift"><h3>{t}</h3><p>{d}</p><a class="more" href="{h}">Scopri il percorso</a></div></article>' for h, i, t, d in cards3)

hero_new = f'''<section class="hero3d">
  <div class="h3-bg"><img src="{I('bosco-pastello.jpg')}" alt=""></div><div class="sparks"></div>
  <div class="wrap h3-grid">
    <div class="h3-txt">
      <p class="eyebrow">Counselor a Vicenza e online</p>
      <h1>Ritrova equilibrio, nelle emozioni e nelle relazioni</h1>
      <p class="lead">Uno spazio di ascolto per te, per la tua famiglia e per le tue relazioni. In studio a Vicenza o su Zoom, ovunque tu sia.</p>
      <div class="btn-row">{BOOK_BTN}</div>
      <p class="hero-link"><a href="#percorsi">Conosci i percorsi</a></p>
      <p class="qual">Dott.ssa in Psicologia Magistrale · Counselor Dinamico Relazionale · Spirituale</p>
    </div>
    <div class="h3-scene" aria-hidden="true"><div class="h3-stage">
      <span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span>
      <div class="lay l-main"><img src="{I('paola-hero.jpg')}" alt=""></div>
      <div class="lay l-oil"><img src="{I('oli-goccia.jpg')}" alt=""></div>
      <div class="lay l-card l-quote"><div class="glass qrot" data-qrot><small>Un pensiero per te</small>
        <figure class="q on"><blockquote>Non si può insegnare nulla a un uomo. Si può solo aiutarlo a scoprire ciò che ha dentro di sé.</blockquote><figcaption>Galileo Galilei</figcaption></figure>
        <figure class="q"><blockquote>Se vuoi qualcosa che non hai mai avuto, devi essere pronto a fare qualcosa che non hai mai fatto.</blockquote><figcaption>Thomas Jefferson</figcaption></figure>
        <span class="qdots" aria-hidden="true"><i class="on"></i><i></i></span></div></div>
      <div class="lay l-pill"><div class="glass"><span class="dot">{DROP}</span>Nuovi corsi sugli oli</div></div>
    </div></div>
  </div>
</section>'''
home = hero_new + f'''
<section><div class="wrap">
  <div class="center narrow"><p class="eyebrow">Corsi online</p>{SEP}<h2>I corsi sugli oli essenziali</h2><p class="lead">Un corso per ogni olio, con le lezioni e la sua meditazione guidata. Lo segui online, con i tuoi tempi.</p></div>
  <p class="swipe-hint" aria-hidden="true">Scorri →</p><div class="grid g3 mt" data-pt-list="corsi" data-pt-max="3">{"".join(course_card(*cc) for cc in COURSES_REAL[:3])}</div>
  <p class="center mt"><a href="corsi.html" class="btn btn-ghost">Vedi tutti i corsi</a></p>
</div></section>

<section id="percorsi"><div class="wrap">
  <div class="center narrow"><p class="eyebrow">I percorsi</p>{SEP}<h2>Da dove vuoi partire?</h2><p class="lead">Tre aree, un unico obiettivo: stare meglio con te e con gli altri. Se non sai quale scegliere, ne parliamo nell'incontro gratuito.</p></div>
  <p class="swipe-hint" aria-hidden="true">Scorri →</p><div class="grid g3 mt">{cards_html}</div>
</div></section>

{rev_strip("Cosa vi è rimasto dei nostri incontri", ("WA0071", "WA0095", "WA0090", "WA0100", "WA0092", "WA0078", "WA0099", "WA0091", "WA0088"))}

<section class="bg-soft"><div class="wrap split">
  <div class="split-img reveal"><img src="{I('paola-libro-ride.jpg')}" alt="Paola Torrieri" loading="lazy"></div>
  <div class="reveal"><p class="eyebrow">Chi sono</p>{SEP}<h2>Da MammaModelloBase a oggi: una storia di cambiamento</h2>
    <p>Laureata in giurisprudenza, ho lavorato nella direzione di un istituto bancario. Poi ho capito che la mia strada era un'altra: la laurea magistrale in psicologia e la specializzazione nel counseling per le dinamiche relazionali.</p>
    <p>Il progetto MammaModelloBase è nato da qui, dalla voglia di condividere strumenti per vivere meglio. Il mio lavoro di oggi ne è l'evoluzione.</p>
    <p><a href="chi-sono.html" class="more">Leggi la mia storia</a></p></div>
</div></section>

<section><div class="wrap">
  <div class="center narrow"><p class="eyebrow">Come funziona</p><h2>Il primo incontro, in tre passi</h2></div>
  <div class="grid g3 mt steps">
    <div class="step tilt reveal"><h3 class="lift">Mi contatti</h3><p class="muted">Scrivimi dal sito o su WhatsApp: fissiamo insieme l'incontro conoscitivo, gratuito, di 15 minuti.</p></div>
    <div class="step tilt reveal"><h3 class="lift">Ci conosciamo su Zoom</h3><p class="muted">Mi racconti cosa stai vivendo e cosa desideri cambiare. Ti spiego come lavoro.</p></div>
    <div class="step tilt reveal"><h3 class="lift">Scegliamo il percorso</h3><p class="muted">Se ci sentiamo in sintonia, definiamo insieme tempi, modalità e strumenti.</p></div>
  </div>
</div></section>

<section class="sec-sm"><div class="wrap"><div class="collab-band reveal">
  <img src="{I('collab-amiche.jpg')}" alt="" loading="lazy">
  <div class="glass"><p class="eyebrow">Collaborazioni</p><h2 style="font-size:1.8rem">Lavoriamo insieme?</h2><p class="muted">Workshop per scuole e associazioni, benessere in azienda, eventi e progetti con brand affini.</p><a href="collaborazioni.html" class="more">Scopri le collaborazioni</a></div>
</div></div></section>

{book_band()}'''
page("index.html", "Paola Torrieri · Counselor a Vicenza e online", "Paola Torrieri, Dott.ssa in Psicologia Magistrale e Counselor Dinamico Relazionale a Vicenza e online: counseling, benessere olistico, famiglia e relazioni, corsi sugli oli essenziali.", home)

# ---------------------------------------------------------------- INIZIA DA QUI (link in bio)
iq = f'''<section><div class="wrap"><div class="linkpage">
  <img class="av" src="{I('logo-paola.png')}" alt="Logo Paola Torrieri">
  <h1>Ciao, sono Paola</h1>
  <p class="muted">Counselor a Vicenza e online. Arrivi da Instagram? Ecco tutto in un posto solo.</p>
  <div class="links">
    <a class="lk hot" href="corsi.html"><img src="{I('oli-goccia.jpg')}" alt=""><span><b>I corsi sugli oli essenziali</b><small>Online, con la meditazione di ogni olio</small></span><span class="go">›</span></a>
    <a class="lk" href="contatti.html#prenota" data-book><span class="ic">15'</span><span><b>Incontro conoscitivo gratuito</b><small>15 minuti, su Zoom o in studio</small></span><span class="go">›</span></a>
    <a class="lk" href="recensioni.html"><span class="ic">“</span><span><b>Cosa dice chi mi ha conosciuta</b><small>Le vostre parole, senza ritocchi</small></span><span class="go">›</span></a>
    <a class="lk" href="newsletter.html"><span class="ic">@</span><span><b>La newsletter</b><small>Una mail al mese</small></span><span class="go">›</span></a>
    <a class="lk" href="collaborazioni.html"><img src="{I('collab-amiche.jpg')}" alt=""><span><b>Collaboriamo?</b><small>Scuole, aziende, brand, eventi</small></span><span class="go">›</span></a>
    <a class="lk" href="https://wa.me/393474184718" target="_blank" rel="noopener"><span class="ic wa">{WA_SVG}</span><span><b>Scrivimi su WhatsApp</b><small>+39 347 4184718</small></span><span class="go">›</span></a>
  </div>
</div></div></section>'''
page("inizia-qui.html", "Inizia da qui · Paola Torrieri", "Corsi sugli oli, incontro conoscitivo gratuito, testimonianze, newsletter e collaborazioni di Paola Torrieri.", iq)

# ---------------------------------------------------------------- SHOP
shop = ptitle("Corsi e risorse", "Per continuare a casa", "I corsi sugli oli essenziali, le meditazioni e gli oli che uso nei miei percorsi.") + f'''
<section><div class="wrap">
  <nav class="shop-nav" aria-label="Sezioni della pagina"><a href="#corsi">Corsi</a><a href="#meditazioni">Meditazioni</a><a href="#oli">Oli essenziali</a></nav>
  <h2 id="corsi" class="mt" style="scroll-margin-top:120px">Corsi sugli oli essenziali</h2><p class="muted">Un corso per ogni olio, da seguire online con i tuoi tempi. <a href="corsi.html">Vedi tutti i corsi</a>.</p>
  <div class="grid g3" data-pt-list="corsi" data-pt-max="3">{"".join(course_card(*cc) for cc in COURSES_REAL[:3])}</div>
  <h2 id="meditazioni" class="mt" style="scroll-margin-top:120px">Meditazioni guidate</h2>
  <div class="med-all reveal"><div><span class="pill">In arrivo</span><h3>Le meditazioni sugli oli</h3><p>Ogni olio ha la sua meditazione guidata, in audio e in video. Oggi la trovi dentro il corso dell'olio; presto potrai prenderla anche da sola. Iscriviti alla newsletter per sapere quando escono.</p></div><div class="foot"><a class="btn btn-sm" href="newsletter.html">Avvisami</a></div></div>
  <h2 id="oli" class="mt" style="scroll-margin-top:120px">Oli essenziali</h2><p class="muted">Gli oli essenziali che uso nei miei percorsi e nei corsi.</p>
  <div class="prod-grid">{prod_card("kit")}</div>
  <div class="trust mt"><div><b>Pagamento sicuro</b>Carta, Apple Pay e Google Pay con Stripe</div><div><b>Accesso via email</b>Dopo il pagamento ricevi l'accesso al corso</div><div><b>Con calma</b>Segui le lezioni quando vuoi</div><div><b>Hai dubbi?</b><a href="contatti.html">Scrivimi</a></div></div>
</div></section>'''
page("shop.html", "Corsi e risorse · Paola Torrieri", "Corsi online sugli oli essenziali, meditazioni guidate e oli essenziali di Paola Torrieri.", shop)

# ---------------------------------------------------------------- COLLABORAZIONI
fmts = [("Sc", "Scuole e associazioni di genitori", "Serate e laboratori su comunicazione in famiglia, adolescenza, metodo di studio e DSA."),
        ("Az", "Benessere in azienda", "Incontri su gestione delle emozioni, stress e comunicazione efficace, in presenza o online."),
        ("Br", "Brand affini", "Contenuti per Instagram, presentazioni di prodotti per il benessere, codici sconto per la community."),
        ("Ev", "Centri olistici ed eventi", "Workshop di psicoaromaterapia e meditazione, interventi a festival e giornate del benessere.")]
coll = ptitle("Collaborazioni", "Collaboriamo?", "Porto il counseling e il benessere olistico dove servono: scuole, aziende, centri, eventi e brand affini.") + f'''
<section><div class="wrap">
  <div class="stats">
    <div class="stat tilt reveal"><b class="lift">25k</b><span>persone mi seguono su Instagram</span></div>
    <div class="stat tilt reveal"><b class="lift">1</b><span>corso nuovo circa ogni mese</span></div>
    <div class="stat tilt reveal"><b class="lift">3</b><span>aree: counseling, benessere olistico, famiglia</span></div>
    <div class="stat tilt reveal"><b class="lift">IT</b><span>in presenza a Vicenza e online in tutta Italia</span></div>
  </div>
</div></section>
<section class="bg-alt"><div class="wrap">
  <div class="center narrow"><p class="eyebrow">Formati</p><h2>Cosa possiamo fare insieme</h2></div>
  <p class="swipe-hint" aria-hidden="true">Scorri →</p><div class="formats mt">{"".join(f'<div class="fmt tilt reveal"><span class="ic lift">{a}</span><div><h3>{t}</h3><p>{d}</p></div></div>' for a, t, d in fmts)}</div>
</div></section>
<section><div class="wrap split" style="align-items:start">
  <div class="reveal"><p class="eyebrow">Come funziona</p><h2>Dalla proposta al progetto</h2>
    <div class="steps" style="display:grid;gap:16px;margin-top:20px">
      <div class="step"><h3>Mi scrivi</h3><p class="muted">Raccontami chi sei e cosa hai in mente con il modulo qui accanto.</p></div>
      <div class="step"><h3>Ci sentiamo</h3><p class="muted">Una chiamata per capire obiettivi, pubblico, tempi e formato.</p></div>
      <div class="step"><h3>Ti mando la proposta</h3><p class="muted">Programma, durata e costi, chiari e senza sorprese.</p></div>
    </div></div>
  <form class="reveal nl" style="grid-template-columns:1fr" name="collaborazioni" method="POST" data-netlify="true" netlify-honeypot="sito-web" data-ok="Grazie! Ti rispondo al più presto."><input type="hidden" name="form-name" value="collaborazioni"><p hidden><input name="sito-web"></p><div>
    <h2 style="font-size:1.6rem">Proponi una collaborazione</h2>
    <label class="f" for="co-n">Nome e cognome</label><input id="co-n" name="nome" required>
    <label class="f" for="co-o">Ente, scuola o azienda</label><input id="co-o" name="ente">
    <label class="f" for="co-e">Email</label><input id="co-e" name="email" type="email" required>
    <label class="f" for="co-t">Tipo di collaborazione</label><select id="co-t" name="tipo"><option>Scuola o associazione</option><option>Azienda</option><option>Brand</option><option>Centro olistico o evento</option><option>Altro</option></select>
    <label class="f" for="co-m">Messaggio</label><textarea id="co-m" name="messaggio" required></textarea>
    <label class="consent" style="margin:14px 0"><input type="checkbox" name="privacy" value="si" required><span>Ho letto l'<a href="privacy-cookie.html">informativa privacy</a>.</span></label>
    <button class="btn">Invia la proposta</button></div></form>
</div></section>'''
page("collaborazioni.html", "Collaborazioni · Paola Torrieri", "Workshop per scuole, benessere in azienda, eventi e collaborazioni con brand: lavora con Paola Torrieri.", coll, og="collab-amiche.jpg")

# ---------------------------------------------------------------- PERCORSI RAGGRUPPATI
def push(key, label="Per continuare a casa"):
    p = PRODUCTS[key]
    img = p.get("img") or "paola-libro.jpg"
    href = p.get("href") or p.get("ext") or "shop.html"
    tgt = ' target="_blank" rel="noopener"' if p.get("ext") else ""
    return f'<a class="push" href="{href}"{tgt}><img class="mini" src="{I(img)}" alt=""><span><small>{label}</small><b>{p["name"]}</b></span><span class="go">›</span></a>'

def group_page(fn, crumb, h1, lead, intro, sections, og, revs=None):
    nav = "".join(f'<a href="#{sid}">{t}</a>' for sid, t, *_ in sections)
    body = ""
    first = True
    for k, (sid, t, img, txt, pk) in enumerate(sections):
        box = push(pk) if (pk and first) else ""
        if pk and first: first = False
        body += f'''<div class="svc{' rev' if k % 2 else ''}" id="{sid}"><div class="ph split-img reveal"><img src="{I(img)}" alt="" loading="lazy"></div><div class="reveal"><h2>{t}</h2>{txt}{box}</div></div>'''
    html = ptitle(f'<a href="{PERCORSI[0][0]}">Percorsi</a> › {crumb}', h1, lead) + f'''
<section style="padding-top:40px"><div class="wrap"><nav class="subnav" aria-label="In questa pagina">{nav}</nav>
<div class="narrow center" style="margin:32px auto 0"><p class="lead">{intro}</p></div>
{body}</div></section>{rev_strip(revs[0], revs[1]) if revs else ""}{book_band()}'''
    page(fn, f"{h1} · Paola Torrieri", lead, html, og=og)

group_page("counseling.html", "Counseling", "Counselor a Vicenza e online",
  "Percorsi di counseling dinamico relazionale in studio a Vicenza o su Zoom.",
  "Il counseling è una professione di aiuto: ti offre uno spazio sicuro e non giudicante per esplorare pensieri, emozioni e comportamenti, e trovare le tue risposte.",
  [("emozioni", "Gestione delle emozioni e intelligenza emotiva", "seduta-1.jpg",
    "<p>Incontri dedicati a riconoscere, esprimere e comprendere le emozioni, per gestire meglio lo stress, aumentare la resilienza e vivere relazioni più equilibrate.</p>", None),
   ("crescita", "Crescita personale e cambiamento", "paola-verde.jpg",
    "<p>Un percorso per sviluppare consapevolezza di sé, esplorare valori e obiettivi e affrontare i cambiamenti, come un nuovo lavoro o una fase nuova della vita, scoprendo le tue risorse.</p>", None),
   ("relazioni", "Relazioni e comunicazione efficace", "seduta-2.jpg",
    "<p>Empatia, ascolto attivo e gestione costruttiva dei conflitti, in famiglia, in coppia e sul lavoro.</p>", None),
   ("online", "In studio a Vicenza o online", "online-zoom.jpg",
    "<p>Gli incontri si svolgono in studio a Vicenza oppure su Zoom, da tutta Italia, con la stessa cura.</p>", None)], og="seduta-2.jpg",
  revs=("Dopo un percorso insieme", ("WA0070", "WA0071", "WA0091", "WA0090", "WA0079")))

group_page("benessere-olistico.html", "Benessere olistico", "Benessere olistico",
  "Psicoaromaterapia, meditazione e Bioanalogia Essenziale: corpo, mente e spirito.",
  "Integro il potere della natura con la psicoaromaterapia e un approccio spirituale, per un benessere che coinvolge corpo, mente e spirito. Non è un trattamento sanitario: è un supporto al percorso di consapevolezza.",
  [("psicoaromaterapia", "Psicoaromaterapia", "oli-diffusore.jpg",
    f"<p>Uso gli oli essenziali per favorire la ricerca e il dialogo interiore, per entrare in contatto con te stessa e capire cosa stai provando dentro.</p><p>Gli oli che uso li trovi nel mio <a href=\"{DOTERRA}\" target=\"_blank\" rel=\"noopener\">negozio doTERRA</a>.</p>", "kit"),
   ("meditazione", "Meditazione e pratiche di consapevolezza", "oli-mani.jpg",
    "<p>Sessioni guidate ed esercizi di meditazione personalizzati, creati in base alle tue esigenze, per vivere nel presente, ridurre lo stress e coltivare pace interiore.</p>", "corsi"),
   ("bioanalogia", "Bioanalogia ed Essenziali", "natura.jpg",
    "<p>Sono Tutor della Bioanalogia Essenziale® e Operatrice Essenziale dell'Accademia Essenziale di Stefania Zani. <a href=\"https://accademiaessenziale.it/tutor-bioanalogia\" target=\"_blank\" rel=\"noopener\">Vedi l'elenco dei tutor</a>.</p>", "guida"),
   ("spirituale", "Percorso di crescita spirituale", "luce.jpg",
    "<p>Un cammino personalizzato per sviluppare consapevolezza interiore, con meditazione, psicoaromaterapia e riflessione guidata. Formazione alla Scuola \"Corpo Anima e Spirito\" come Operatore Olistico Spirituale.</p>", None)], og="oli-diffusore.jpg",
  revs=("Dopo gli incontri sugli oli e la Bioanalogia", ("WA0099", "WA0092", "WA0089", "WA0095", "WA0096", "WA0084", "WA0076", "WA0094")))

group_page("famiglia-relazioni.html", "Famiglia e relazioni", "Famiglia e relazioni",
  "Genitori, adolescenti, coppie e tutor dell'apprendimento.",
  "Con la specializzazione nel Ciclo di Vita della Famiglia accompagno genitori, adolescenti e coppie nelle sfide di ogni fase: comunicazione più empatica, conflitti gestiti, relazioni più serene.",
  [("genitori", "Percorsi per genitori", "famiglia.jpg",
    "<p>Migliorare la comunicazione con i figli, gestire i conflitti familiari e rafforzare il legame, con strumenti pratici da usare subito.</p>", None),
   ("adolescenti", "Spazio per adolescenti", "seduta-3.jpg",
    "<p>Uno spazio sicuro per sviluppare autostima, consapevolezza emotiva e competenze relazionali, in una fase difficile ma meravigliosa: la ricerca della propria identità.</p>", None),
   ("coppie", "Consulenza per coppie", "ascolto.jpg",
    "<p>Per le coppie che vogliono lavorare su comunicazione, gestione dei conflitti e legame emotivo, con un percorso costruito su di loro.</p>", None),
   ("tutor", "Tutor dell'apprendimento: DSA, BES e ADHD", "studio-ragazzi.jpg",
    "<p>Metodo di studio personalizzato e strategie pratiche per sviluppare autonomia e fiducia, anche a domicilio. Certificazione MIUR.</p>", None)], og="famiglia.jpg")

# ---------------------------------------------------------------- CHI SONO
chi = ptitle("Chi sono", "Mi chiamo Paola Torrieri", "Dott.ssa in Psicologia Magistrale · Counselor Dinamico Relazionale · Spirituale") + f'''
<section><div class="wrap split">
  <div class="split-img reveal"><img src="{I('paola-sorriso.jpg')}" alt="Paola Torrieri"></div>
  <div class="reveal"><p class="eyebrow">La mia storia</p>{SEP}<h2>Un cambiamento di vita profondo</h2>
  <p>La mia storia è fatta di un grande cambiamento. Laureata in giurisprudenza, ho lavorato presso la direzione di un istituto bancario, ma ho presto capito che quella non era la mia strada.</p>
  <p>Ho scelto un percorso di trasformazione: la laurea magistrale in psicologia, la specializzazione nel counseling per le dinamiche relazionali e nel Ciclo di Vita della Famiglia.</p>
  <p>Accanto a questo ho intrapreso un cammino spirituale, che oggi integro nel mio lavoro con la psicoaromaterapia e la Bioanalogia Essenziale.</p></div>
</div></section>
<section class="bg-alt"><div class="wrap narrow"><div class="story reveal">
  <img src="{I('logo-paola.png')}" alt="Logo Paola Torrieri">
  <div><p class="eyebrow">Dove tutto è iniziato</p><h2 style="font-size:1.7rem">MammaModelloBase</h2>
  <p>MammaModelloBase è il progetto con cui ho iniziato a condividere, sul blog, su YouTube e su Instagram, la mia esperienza e gli strumenti che mi hanno aiutata a stare bene.</p>
  <p style="margin:0">Il mio lavoro di oggi nasce da lì e si è evoluto, mantenendo lo stesso focus: la condivisione, lo stare bene, la ricerca di strumenti che aiutino a vivere meglio.</p></div>
</div></div></section>
<section id="formazione"><div class="wrap split">
  <div class="reveal"><p class="eyebrow">Formazione e titoli</p><h2>Il mio percorso di formazione</h2>
  <div class="split-img" style="max-width:360px;margin-top:24px"><img src="{I('paola-libro.jpg')}" alt="" loading="lazy"></div></div>
  <ul class="timeline reveal">
    <li><span class="when">Laurea</span><strong>Laurea in Giurisprudenza</strong></li>
    <li><span class="when">Laurea magistrale</span><strong>Psicologia</strong></li>
    <li><span class="when">Specializzazione</span><strong>Counselor Dinamico Relazionale</strong>Ciclo di Vita della Famiglia</li>
    <li><span class="when">Certificazione MIUR</span><strong>Tutor dell'apprendimento</strong>DSA, BES e ADHD</li>
    <li><span class="when">Bioanalogia Essenziale</span><strong>Tutor certificata</strong></li>
    <li class="next"><span class="when">Novembre 2026</span><strong>Operatrice Essenziale</strong>Accademia Essenziale di Stefania Zani</li>
    <li class="next"><span class="when">Giugno 2027</span><strong>Costellatrice Familiare</strong>Scuola di Giacomo Bo</li>
  </ul>
</div></section>
{book_band()}'''
page("chi-sono.html", "Chi sono · Paola Torrieri", "La storia di Paola Torrieri: da MammaModelloBase al lavoro di oggi. Formazione e titoli.", chi, og="paola-sorriso.jpg")

# ---------------------------------------------------------------- CORSI
cc = all_courses()
corsi = ptitle('<a href="shop.html">Corsi e risorse</a> › Corsi', "I corsi sugli oli essenziali", "Un corso per ogni olio, da seguire online quando vuoi, con le lezioni e la sua meditazione guidata.") + f'''
<section><div class="wrap">
  <div class="grid g3" data-pt-list="corsi">{cc}</div>
  <div class="rv-scroll mt"><button type="button" class="rv-nav prev" aria-label="Precedenti">‹</button><div class="rv-row">{rev_by_id("WA0080", "WA0088", "WA0094", "WA0078", "WA0098", "WA0086", "WA0099")}</div><button type="button" class="rv-nav next" aria-label="Successive">›</button></div><p class="center small"><a class="more" href="recensioni.html">Tutte le testimonianze</a></p>
  <p class="small muted mt">Dopo il pagamento crea il tuo accesso nell'<a href="/area-clienti/">area clienti</a> con la stessa email: trovi subito le lezioni. Per qualsiasi dubbio <a href="contatti.html">scrivimi</a>.</p>
</div></section>'''
page("corsi.html", "Corsi · Paola Torrieri", "I corsi online di Paola Torrieri sugli oli essenziali: Neroli, Zenzero, Mirra, Tea Tree, Patchouli, Copaiba e il corso base di Aromaterapia.", corsi, og="online-zoom.jpg")


# ---------------------------------------------------------------- FAQ (dal documento di Paola, adattato)
faqs = [("Cos'è il counseling e come può aiutarmi?", "Il counseling è un percorso di supporto emotivo e relazionale che ti aiuta ad affrontare sfide personali, gestire le emozioni e migliorare le tue relazioni, con l'ascolto attivo e strumenti di crescita personale. Non sostituisce la psicoterapia né il parere medico."),
        ("Cos'è la psicoaromaterapia?", "È una pratica che usa gli oli essenziali come supporto al benessere emotivo e spirituale e al dialogo interiore. La integro nei miei percorsi con un approccio naturale e olistico. Non è un trattamento sanitario."),
        ("In cosa consistono i percorsi per genitori, adolescenti e coppie?", "Sono percorsi personalizzati per migliorare la comunicazione, gestire i conflitti e costruire relazioni più armoniose, con strumenti di counseling pensati per ogni fase della vita."),
        ("Come funziona il supporto per il metodo di studio?", "Come tutor dell'apprendimento, anche a domicilio, aiuto studenti con difficoltà scolastiche, DSA e BES a costruire un metodo di studio personalizzato e a guadagnare autonomia e autostima."),
        ("Posso fare gli incontri online?", "Sì: gli incontri si svolgono in studio a Vicenza oppure online su Zoom, con la stessa cura."),
        ("Quanto dura un percorso?", "Dipende dalle tue esigenze: alcuni percorsi sono brevi e mirati, altri più lunghi per una crescita personale continua."),
        ("Posso fare un incontro introduttivo?", "Sì: l'incontro conoscitivo è gratuito e dura 15 minuti. Scrivimi dal modulo contatti o su WhatsApp e lo fissiamo insieme."),
        ("Come si acquistano corsi e prodotti digitali?", "Dalla pagina Corsi: scegli il corso, paghi online con Stripe e ricevi via email l'accesso alle lezioni e alla meditazione guidata."),
        ("Posso recedere da un acquisto?", "Per i corsi online e i contenuti digitali, se chiedi l'accesso immediato al momento dell'acquisto rinunci al diritto di recesso. Per i corsi in presenza vale il recesso di 14 giorni. Trovi i dettagli nelle condizioni di vendita."),
        ("Quali metodi di pagamento accetti?", "Bonifico bancario, carta di credito, Satispay e, per gli acquisti online, i metodi disponibili con Stripe.")]
faq = ptitle("FAQ", "Domande frequenti") + f'''<section><div class="wrap narrow">{"".join(f'<div class="acc"><button>{q}</button><div class="ans"><div>{a}</div></div></div>' for q, a in faqs)}
<p class="center mt">Non trovi la risposta? <a href="contatti.html" class="more">Scrivimi</a></p></div></section>{book_band()}'''
page("faq.html", "Domande frequenti · Paola Torrieri", "Domande frequenti su counseling, psicoaromaterapia, percorsi per la famiglia, corsi e pagamenti.", faq)

# ---------------------------------------------------------------- CONTATTI
cont = ptitle("Contatti", "Parliamone insieme", "Scrivimi o prenota direttamente l'incontro conoscitivo gratuito.") + f'''
<section id="prenota"><div class="wrap split" style="align-items:start">
  <div class="reveal"><img src="{I('paola-fucsia2.jpg')}" alt="Paola Torrieri" style="width:100%;max-width:360px;aspect-ratio:4/5;object-fit:cover;border-radius:var(--img-radius);margin-bottom:28px">
    <h2>Recapiti</h2>
    <ul class="contact-list"><li><span class="ic">T</span><a href="tel:+393474184718">+39 347 4184718</a></li><li><span class="ic wa">{WA_SVG}</span><a href="https://wa.me/393474184718" target="_blank" rel="noopener">Scrivimi su WhatsApp</a></li><li><span class="ic">@</span><a href="mailto:dott.p.torrieri@gmail.com">dott.p.torrieri@gmail.com</a></li><li><span class="ic">V</span>Studio a Vicenza e incontri online</li></ul>
    <div class="box"><strong>Incontro conoscitivo gratuito</strong><p class="small" style="margin:6px 0 14px">15 minuti, su Zoom o in studio a Vicenza. Scrivimi e lo fissiamo insieme.</p>{BOOK_BTN}</div>
  </div>
  <form class="reveal" name="contatti" method="POST" data-netlify="true" netlify-honeypot="sito-web" data-ok="Grazie! Ti rispondo al più presto."><input type="hidden" name="form-name" value="contatti"><p hidden><input name="sito-web"></p><h2>Scrivimi</h2>
    <label class="f" for="c-n">Nome e cognome</label><input id="c-n" name="nome" required>
    <label class="f" for="c-e">Email</label><input id="c-e" name="email" type="email" required>
    <label class="f" for="c-t">Telefono</label><input id="c-t" name="telefono" type="tel">
    <label class="f" for="c-a">Mi interessa</label><select id="c-a" name="interesse"><option>L'incontro conoscitivo gratuito</option><option>Un percorso individuale</option><option>Un corso sugli oli</option><option>Una collaborazione</option><option>Altro</option></select>
    <label class="f" for="c-m">Messaggio</label><textarea id="c-m" name="messaggio" required></textarea>
    <label class="consent" style="margin:14px 0"><input type="checkbox" name="privacy" value="si" required><span>Ho letto l'<a href="privacy-cookie.html">informativa privacy</a>.</span></label>
    <button class="btn">Invia</button></form>
</div></section>'''
page("contatti.html", "Contatti · Paola Torrieri", "Contatti di Paola Torrieri, Counselor a Vicenza e online. Prenota l'incontro conoscitivo gratuito.", cont)

nlp = ptitle("Newsletter", "Iscriviti alla newsletter", "Una mail al mese con i nuovi corsi e qualche spunto per stare bene.") + nl_block("Una mail al mese, con calma", "I nuovi corsi, le date degli incontri e qualche spunto per stare bene. Ti puoi cancellare quando vuoi.")
page("newsletter.html", "Newsletter · Paola Torrieri", "Iscriviti alla newsletter di Paola Torrieri: una mail al mese con i nuovi corsi e qualche spunto per stare bene.", nlp)

exec(open(os.path.join(HERE, 'legali.py'), encoding='utf-8').read())

e404 = f'''<section><div class="wrap narrow center"><p class="eyebrow">Errore 404</p>{SEP}<h1>Questa pagina non c'è</h1><p class="lead">Forse il link è cambiato. Puoi ripartire da qui:</p><div class="btn-row" style="justify-content:center"><a href="index.html" class="btn">Torna alla home</a><a href="shop.html" class="btn btn-ghost">Vai allo shop</a></div></div></section>'''
page("404.html", "Pagina non trovata · Paola Torrieri", "Pagina non trovata.", e404, cur="")


# ---------------------------------------------------------------- RECENSIONI
from collections import Counter as _C
_cnt = _C(r["cat"] for r in REVIEWS)
rvp = ptitle("Le vostre parole", "Le vostre parole", "Su Instagram vi ho chiesto cosa vi hanno lasciato i nostri incontri. Mi avete risposto su WhatsApp: ve le riporto così come sono arrivate, senza ritocchi.") + f'''
<section style="padding-top:36px"><div class="wrap">
  <div class="filters rv-filters" role="group" aria-label="Filtra le testimonianze"><button data-rf="all" aria-pressed="true">Tutte <small>{len(REVIEWS)}</small></button>{"".join(f'<button data-rf="{k}" aria-pressed="false">{v} <small>{_cnt[k]}</small></button>' for k, v in CATS.items())}</div>
  <div class="rv-wall">{"".join(rev_card(r) for r in REVIEWS)}</div>
  <p class="small muted mt">Messaggi privati condivisi con il permesso di chi li ha scritti. Raccontano esperienze personali: il counseling e gli oli essenziali non sostituiscono il parere del medico o del veterinario.</p>
</div></section>{book_band("Vuoi provare anche tu?")}'''
page("recensioni.html", "Le vostre parole · Paola Torrieri", "Le testimonianze di chi ha fatto un percorso, un corso o un incontro con Paola Torrieri, riportate così come sono arrivate.", rvp, og="paola-sorriso.jpg")
# ---------------------------------------------------------------- FILE TECNICI
from datetime import date as _d
_today = _d.today().isoformat()
sm = "".join(f"<url><loc>{BASE}/{'' if p == 'index.html' else p}</loc><lastmod>{_today}</lastmod></url>" for p in PAGES)
open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8").write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
open(os.path.join(OUT, "robots.txt"), "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
css = "".join(open(os.path.join(HERE, "assets", f), encoding="utf-8").read() for f in ["base.css", "new.css", "new2.css", "new3.css"])
open(os.path.join(OUT, "assets", "style.css"), "w", encoding="utf-8").write(css)
for f in ["prod.js", "fonts.css"]:
    open(os.path.join(OUT, "assets", f), "w", encoding="utf-8").write(open(os.path.join(HERE, "assets", f), encoding="utf-8").read())
print("pagine:", len([f for f in os.listdir(OUT) if f.endswith(".html")]))
