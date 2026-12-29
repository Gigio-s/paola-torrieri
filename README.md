# paolatorrieri.it

- vecchio/   : copia (HTTrack) del sito attuale mammamodellobase.it, online fino al 27/12
- in-arrivo/ : pagina "in arrivo", non usata (va online solo con FORZA_VERSIONE = in-arrivo)
- sito/      : sito completo, online dal 5/1
- src/       : sorgenti del sito (config.json: link Stripe, prezzo corso base, Calendly, sede; poi `python src/buildp.py`)

## Cambio automatico
Netlify lancia `scegli-versione.sh`, che copia in public/ la cartella giusta in base alla data (ora italiana).
La funzione in netlify/functions rilancia la pubblicazione alle 00:01 del 5/1 (passa-a-sito.mjs).
Serve in Netlify: Build hook creato + variabile d'ambiente BUILD_HOOK_URL con il suo indirizzo.
Per forzare una versione: variabile FORZA_VERSIONE = vecchio | in-arrivo | sito, poi rilanciare la pubblicazione.

## Domini
Quando paolatorrieri.it punta a Netlify, togliere il # dalla riga mammamodellobase.it -> paolatorrieri.it in in-arrivo/_redirects e sito/_redirects.

## Gestionale e area clienti (dal 29/12/2026)
- app/gestione/      gestionale di Paola (corsi, lezioni video, materiali, clienti e accessi, pagamenti, newsletter, selezione del mese). Online sempre su /gestione/
- app/area-clienti/  area clienti (registrazione con l'email del pagamento, corsi acquistati, video protetti). Online sempre su /area-clienti/
- app/pt/            codice comune (Supabase progetto studiodigitalitalia, tabelle pt_*, archivio pt-media e pt-covers)
- netlify/functions/stripe-webhook.mjs  riceve i pagamenti Stripe su /api/stripe-webhook e sblocca il corso
Variabili Netlify (mai nel codice): STRIPE_WEBHOOK_SECRET, SUPABASE_SERVICE_ROLE_KEY, BUILD_HOOK_URL.
