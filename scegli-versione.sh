#!/bin/bash
# Sceglie quale versione pubblicare in base alla data (ora italiana).
#  - prima del 05/01/2027: vecchio/    (copia del sito attuale mammamodellobase.it)
#  - dal 05/01/2027:       sito/       (sito completo)
#  La pagina in-arrivo/ resta in repo ma non va online da sola (cambio di programma 27/12: niente switch il 28)
# Per forzare una versione: variabile d'ambiente Netlify FORZA_VERSIONE = vecchio | in-arrivo | sito
set -e
ORA=$(TZ=Europe/Rome date +%Y%m%d%H%M)
if [ -n "$FORZA_VERSIONE" ]; then SRC="$FORZA_VERSIONE"
elif [ "$ORA" -ge 202701050000 ]; then SRC="sito"
else SRC="vecchio"; fi
if [ ! -d "$SRC" ]; then echo "Cartella $SRC mancante, pubblico vecchio"; SRC="vecchio"; fi
rm -rf public && cp -r "$SRC" public
# gestionale (/gestione/) e area clienti (/area-clienti/) sono sempre online, qualunque versione sia pubblicata
cp -r app/. public/
echo "Ora italiana $ORA: pubblico la cartella $SRC"
