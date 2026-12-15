<div align="center">

<img src="docs/hero.jpg" alt="placet, controlla e corregge i siti: legge, privacy, sicurezza, accessibilità, SEO. Illustrazione piatta di una finestra del browser con un grande segno di spunta verde, un lucchetto e un cookie" width="820">

# placet

**Controlla e corregge i siti: legge, privacy, sicurezza, accessibilità, SEO.**
Una Agent Skill per agenti AI di programmazione, pensata per i siti fatti con l'AI o da chi non lo fa di mestiere.

[![CI](https://github.com/rlpb/placet/actions/workflows/ci.yml/badge.svg)](https://github.com/rlpb/placet/actions/workflows/ci.yml)
[![Ultima release](https://img.shields.io/github/v/release/rlpb/placet?display_name=tag&sort=semver)](https://github.com/rlpb/placet/releases/latest)
[![Licenza: Apache 2.0](https://img.shields.io/badge/licenza-Apache%202.0-black.svg)](LICENSE)
[![Node 22+](https://img.shields.io/badge/node-22%2B-blue.svg)](package.json)
[![Fonti verificate 2026-12-15](https://img.shields.io/badge/fonti%20verificate-2026--12--15-lightgrey.svg)](skills/placet/references/sources.md)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-sostieni-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/rlpb_)

[Installazione](#installazione) · [Cosa controlla](#cosa-controlla) · [Come lavora](#come-lavora-lagente) · [Limiti](#cosa-placet-non-è) · [Domande](#domande-frequenti) · [English](README.md)

</div>

---

> **placet è un aiuto, non una garanzia.** Non è consulenza legale, non certifica
> la conformità e gli autori non si assumono alcuna responsabilità per il suo
> uso. Leggi lo [scarico di responsabilità](DISCLAIMER.md) prima di usarlo.

## Il problema

Un sito generato in un pomeriggio di solito sembra finito e non lo è. I Google
Fonts si caricano da Google prima che qualcuno abbia acconsentito a qualcosa, e
un tribunale tedesco ha già condannato il titolare di un sito a risarcire il
danno per questo. Gli analytics partono alla prima pagina vista. Il banner cookie
ha il pulsante Accetta e non quello Rifiuta. Manca la partita IVA, che la legge
italiana vuole in home page anche se online non si vende nulla. Manca il
pulsante "recedere dal contratto qui", obbligatorio per i negozi online da
giugno 2026. Nessuno ha controllato contrasto, tastiera, header di sicurezza, o
se `robots.txt` blocca l'intero sito.

Ognuna di queste cose si sistema in fretta, una volta che qualcuno sa dove
guardare. placet è quel qualcuno, messo per iscritto: una lista di controlli con
le fonti ufficiali, due script che trovano i problemi nel codice e nel sito
acceso, e le bozze di quello che manca, così l'agente che ha costruito il sito
può anche ripararlo.

## Cosa controlla

| Area | Esempi |
|---|---|
| Richieste ad altri siti prima del consenso | Google Fonts caricati da Google (LG München, 3 O 17493/20), CDN pubblici, YouTube anche "nocookie", Google Maps, reCAPTCHA, pixel, chat |
| Cookie | Script bloccati fino al consenso, la "X" vale come rifiuto, Accetta e Rifiuta con lo stesso aspetto, scelte disattivate di default, link nel footer per cambiarle (Linee guida Garante, 10 giugno 2021) |
| Privacy | Informativa privacy e cookie basate su quello che il sito fa davvero, informativa breve accanto ai moduli, nessuna casella già spuntata, cancellazione dei dati, minori |
| E-mail | Iscrizione e disiscrizione dalla newsletter, header di disiscrizione con un clic, pixel di tracciamento delle aperture (Linee guida Garante, 17 aprile 2026) |
| Dati aziendali | P.IVA in home page con verifica della cifra di controllo (art. 35 DPR 633/1972), dati societari (art. 2250 c.c.), D.Lgs. 70/2003 |
| Codice del Consumo | Funzione di recesso online (art. 54-bis, dal 19 giugno 2026), testo del pulsante d'ordine, prezzo più basso degli ultimi 30 giorni, recensioni, dichiarazioni ambientali (D.Lgs. 30/2026), dati di prodotto GPSR, rimozione del link alla piattaforma ODR chiusa |
| Accessibilità | European Accessibility Act (D.Lgs. 82/2022), WCAG 2.2 AA con axe-core, tastiera, contrasto, etichette |
| Sicurezza | HTTPS, header di sicurezza, chiavi segrete nel codice front-end, file `.env`, security.txt |
| AI Act | Avvisare che si sta parlando con un chatbot (art. 50, dal 2 agosto 2026) |
| SEO e prestazioni | Errori in robots.txt e noindex, title, canonical, Open Graph, sitemap, vero stato 404, JSON-LD, Core Web Vitals, pagine che nessuno linka, link "clicca qui", una pagina per ogni servizio, link onesti e schede locali (Google, Bing, Apple), visibilità nelle risposte delle AI |

L'elenco completo, con codici e priorità, è in
[`references/checklist.md`](skills/placet/references/checklist.md).

## Installazione

Qualsiasi agente che supporta le skill (Claude Code, Codex, Cursor, GitHub
Copilot, Gemini CLI, OpenCode, Windsurf, Goose e altri):

```bash
npx skills add rlpb/placet
# oppure, con la GitHub CLI:
gh skill install rlpb/placet placet
```

Claude Code, come plugin:

```
/plugin marketplace add rlpb/placet
/plugin install placet@placet
```

App Claude (claude.ai e desktop): scarica `placet-skill.zip` dall'[ultima
release](https://github.com/rlpb/placet/releases/latest) e caricalo nella
sezione Skill delle impostazioni. [SECURITY.md](SECURITY.md#verifying-a-download)
spiega come verificare che lo zip sia stato creato qui.

A mano: copia `skills/placet/` nella cartella delle skill del tuo agente, per
esempio `.claude/skills/` per Claude Code o `.agents/skills/` per Codex, Cursor,
Copilot e Gemini CLI. Se l'agente non supporta le skill, chiedigli di leggere
`skills/placet/SKILL.md` e di seguirlo (vedi [`AGENTS.md`](AGENTS.md)).

Il controllo nel browser richiede Playwright, da installare una volta:
`npm i -D playwright axe-core && npx playwright install chromium`.

## Uso

Basta chiederlo all'agente, per esempio:

- "Controlla questo sito rispetto alle regole italiane ed europee e correggi quello che puoi"
- "Crea una landing page per la mia pasticceria a Roma" (placet applica le sue impostazioni mentre costruisce)
- "Prova il banner cookie su https://esempio.it"

Gli script funzionano anche da soli:

```bash
node skills/placet/scripts/scan.mjs ./mio-sito
node skills/placet/scripts/audit-live.mjs https://esempio.it
node skills/placet/scripts/self-host-fonts.mjs "https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap"
```

Entrambi i controlli escono con codice 2 se trovano problemi bloccanti, quindi
si possono usare nella CI.

## Come lavora l'agente

1. Riconosce la tecnologia e il tipo di attività, e chiede solo quello che non
   trova nel codice: la P.IVA reale, se vende online, la dimensione dell'impresa.
2. Esegue i due controlli.
3. Chiede prima di cambiare qualsiasi cosa. Elenca, in parole semplici, cosa
   cambierebbe e perché: una pagina nuova, un testo diverso, un link nuovo o una
   correzione che i visitatori non noteranno. Rispondi tutto, solo alcuni punti
   o niente, e applica solo quelli.
4. Corregge ciò che hai approvato in quest'ordine: richieste ad altri siti,
   consenso, dati aziendali e pagine legali, Codice del Consumo, AI, sicurezza,
   accessibilità, SEO e prestazioni.
5. Ripete i controlli e la build del progetto.
6. Scrive `PLACET-REPORT.md` con cosa è cambiato, cosa richiede dati o decisioni
   del titolare e cosa resta aperto.

Non inventa mai dati legali o aziendali. Dove mancano lascia un segnaposto e lo
elenca nel report.

## Cosa contiene

```
skills/placet/
├── SKILL.md                 istruzioni che l'agente segue
├── DISCLAIMER.md
├── scripts/
│   ├── scan.mjs             controllo dei file del progetto (senza dipendenze)
│   ├── audit-live.mjs       controllo del sito nel browser: prima del consenso, dopo Rifiuta, dopo Accetta
│   └── self-host-fonts.mjs  scarica i Google Fonts perché il sito li serva da sé
├── assets/
│   ├── consent/             banner cookie, circa 7 KB compresso, senza dipendenze
│   ├── templates/           bozze in italiano: informativa privacy e cookie, footer, pagina di recesso, dichiarazione di accessibilità, 404, robots.txt, security.txt
│   └── headers/             header di sicurezza per Netlify/Cloudflare, Vercel, nginx, Apache, Next.js
└── references/              17 guide brevi con le fonti, che l'agente legge quando servono
```

## Cosa placet non è

- **Non è un avvocato.** Applica regole pubblicate a quello che vede nel codice e
  nel browser. Non può valutare situazioni che le regole non descrivono, e non
  sa cosa il titolare fa davvero con i dati.
- **Non è un certificato.** Un report pulito significa che i controlli non hanno
  trovato nulla, non che il sito è conforme. placet non scrive mai che un sito è
  "a norma", "legale" o "sicuro", e i suoi report terminano dicendolo.
- **Non è legge definitiva.** Le norme e la loro interpretazione cambiano. Tutto
  è verificato al 15/12/2026, e le voci più soggette a cambiare sono segnalate
  in [`references/sources.md`](skills/placet/references/sources.md).
- **Non basta per attività regolamentate o ad alto rischio.** Sanità, finanza,
  gioco, minori, trattamenti su larga scala: lì serve la verifica di un professionista.

## Domande frequenti

**Funziona fuori dall'Italia?** Le regole europee (GDPR, ePrivacy, tutela dei
consumatori, accessibilità, AI Act) valgono in tutta l'UE. Quelle italiane, come
i dati aziendali, il pulsante di recesso e le linee guida del Garante, no, e le
norme nazionali degli altri Paesi non sono ancora coperte.

**Può rompere il sito?** È fatto per non farlo. Lavora anche su un sito già finito
senza stravolgerlo, e chiede prima di aggiungere una pagina o di cambiare pagine,
testi, link o grafica. Modifica comunque il codice, quindi controlla le modifiche,
poi rilancia la build e i controlli prima di pubblicare.

**Manda il mio codice da qualche parte?** Gli script no. L'agente vede il codice
come fa sempre; placet non aggiunge nulla.

**Perché il banner cookie è uno script e non un servizio?** Perché la maggior
parte dei banner in abbonamento si carica da un server esterno prima del
consenso, che è proprio uno dei problemi che placet cerca.

## Sicurezza

Le vulnerabilità vanno segnalate in privato dalla scheda **Security** del
repository. [SECURITY.md](SECURITY.md) spiega cosa conta e come verificare un download.

## Sviluppo

```bash
npm ci
npx playwright install chromium
npm test
```

Le correzioni con una fonte ufficiale sono il contributo più utile. Vedi
[CONTRIBUTING.md](CONTRIBUTING.md).

## Sostegno

placet è gratuito e resta gratuito. Se ti ha fatto risparmiare tempo, puoi offrirmi un caffè.

<div align="center">
<a href="https://ko-fi.com/rlpb_"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Sostieni il progetto su Ko-fi" height="36"></a>
</div>

## Licenza

[Apache License 2.0](LICENSE), con la nota di attribuzione in [NOTICE](NOTICE).
L'uso è soggetto allo [scarico di responsabilità](DISCLAIMER.md).
