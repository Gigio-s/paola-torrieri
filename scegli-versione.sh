#!/bin/bash
# Sceglie quale versione pubblicare in base alla data (ora italiana).
#  - prima del 28/12/2026: vecchio/    (copia del sito attuale mammamodellobase.it)
#  - dal 28/12/2026:       in-arrivo/  (pagina "in arrivo" con countdown)
#  - dal 05/01/2027:       sito/       (sito completo)
# Per forzare una versione: variabile d'ambiente Netlify FORZA_VERSIONE = vecchio | in-arrivo | sito
set -e
ORA=$(TZ=Europe/Rome date +%Y%m%d%H%M)
if [ -n "$FORZA_VERSIONE" ]; then SRC="$FORZA_VERSIONE"
elif [ "$ORA" -ge 202701050000 ]; then SRC="sito"
elif [ "$ORA" -ge 202612280000 ]; then SRC="in-arrivo"
else SRC="vecchio"; fi
if [ ! -d "$SRC" ]; then echo "Cartella $SRC mancante, pubblico in-arrivo"; SRC="in-arrivo"; fi
rm -rf public && cp -r "$SRC" public
echo "Ora italiana $ORA: pubblico la cartella $SRC"
