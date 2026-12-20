# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Progetto

Budgettone è una PWA in italiano per tracciare spese ed entrate (stile Monefy), pubblicata su GitHub Pages dal branch `main`. Non ci sono build, dipendenze o test: i file del repository sono quelli serviti così come sono. Per provarla in locale serve un server statico (il service worker non funziona aprendo il file direttamente), es. `python -m http.server 8000`, poi http://localhost:8000.

## Architettura

- `index.html` contiene tutta l'app: CSS in `<style>`, JS in un'unica IIFE `'use strict'` nel secondo `<script>`. Niente framework: il rendering è a stringhe HTML (`render()`, `renderSummary()`, `renderList()`…) e i pannelli sono "sheet" aperti con `openSheet()`.
- Dati: un solo oggetto `D` salvato in `localStorage` sotto la chiave `spese.v1` (`load()`/`save()`, con default da `seed()`). Contiene `accounts`, `cats`, `tx`, `rec` (ricorrenze) e preferenze. Gli importi sono interi in **centesimi**. Le date sono stringhe ISO `aaaa-mm-gg`. I tipi di movimento sono `exp`, `inc`, `trf` (trasferimento tra conti, con `acc2`/`amt2`). Le modifiche alla struttura vanno gestite in `load()` senza perdere i dati esistenti; il backup JSON (`buildJson()`/`restoreJson()`) deve restare compatibile.
- Import: CSV di Monefy oppure backup JSON (`openImport()`, `csvAnalyze()`, `parseAmount()`, che riconosce formati it/en).
- `sw.js`: cache-first con aggiornamento in background. Il nome `CACHE` determina quando i dispositivi scaricano la nuova versione.

## Regole fisse

1. **Versione con data e ora in cima al file dell'app.** Formato `gg/mm/aaaa hh:mm`. A ogni modifica aggiorna tutti e quattro i punti con la stessa data e ora:
   - riga 2 di `index.html`: `<!-- Budgettone · VERSIONE gg/mm/aaaa hh:mm -->`
   - `const APP_VERSION='gg/mm/aaaa hh:mm'` in `index.html`
   - riga 1 di `sw.js`: `// Budgettone · VERSIONE gg/mm/aaaa hh:mm`
   - `const CACHE='budgettone-aaaammgg-hhmm'` in `sw.js` (se non cambia, i dispositivi restano sulla versione vecchia)
2. **Formato degli importi nell'interfaccia:** puntino per le migliaia, virgola per i decimali e simbolo della valuta attaccato, senza spazio: `1.237,50€`. Usa `money(cents, cur)`, che lo fa già; non costruire il testo degli importi a mano.
   **Nel CSV esportato niente puntini delle migliaia:** solo la virgola decimale (`1237,50`), come in `buildCsv()`.
3. **Ogni zip ha la versione anche nel nome del file**, es. `budgettone_aaaa-mm-gg_hhmm.zip`. Lo zip contiene `index.html`, `sw.js`, `manifest.webmanifest`, `icon-192.png` e `icon-512.png`, e la versione nel nome è la stessa scritta dentro i file.
4. **Niente di personale nel repository.** Il repository è pubblico e GitHub Pages pubblica tutti i file di `main`. Note, idee, dati, percorsi del PC e simili restano fuori da Git: le note del progetto stanno in `CLAUDE.local.md` (escluso da `.gitignore`), che rimanda a un file fuori dal repository. Prima di ogni commit controlla che non entri nient'altro che i file dell'app e quelli di configurazione.
