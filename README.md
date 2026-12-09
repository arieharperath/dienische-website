# die Nische – Website

One-Pager für **die Nische**, Café | Bar | Cocktails in Innsbruck.
Reines HTML, CSS und Vanilla JavaScript – kein Framework, kein Build-Step.

## Lokal starten

```bash
npx serve .
```

Dann im Browser die angezeigte Adresse öffnen (meist http://localhost:3000).
Alternativ ohne Node: `python3 -m http.server 8000` → http://localhost:8000

## Deployment (Vercel)

Ordner als Projekt bei Vercel importieren, Framework „Other“, kein Build-Command, Output-Verzeichnis = Projektwurzel. Es ist keine Konfiguration nötig.

## Struktur

```
index.html          One-Pager
impressum.html      Impressum (Platzhalter)
datenschutz.html    Datenschutzerklärung (Platzhalter)
css/styles.css      Design-Tokens, Layout, Komponenten
js/main.js          Burger-Menü, Scroll-Reveal, aktiver Menüpunkt, Gläser, Custom Cursor
assets/
  nische.svg        Logo-Symbol (Trapez-Rahmen), freistehend
  favicon.svg       Favicon
  og-image.jpg      Vorschaubild für Social Media (aus dem Plakat zugeschnitten)
reference/          Plakat als Design-Vorlage (wird nicht ausgeliefert)
```

## Design-System

| Token            | Wert      | Einsatz                                                     |
|------------------|-----------|-------------------------------------------------------------|
| `--green`        | `#49695A` | Hauptfarbe, Flächen                                         |
| `--green-dark`   | `#2F4A3D` | Fließtext auf Creme (9,1 : 1)                               |
| `--green-muted1` | `#A9BDB1` | Sekundärtext auf Grün, nur große Schrift (3,1 : 1)          |
| `--cream`        | `#FFF8E4` | Hintergrund, Text auf Grün (5,7 : 1)                        |
| `--orange`       | `#EF8150` | **Nur Deko.** Auf Creme nur 2,5 : 1, daher nie für Text     |

Schriften (Google Fonts): **Big Shoulders Display** (Logo, Überschriften; Fallback Oswald)
und **Barlow Semi Condensed** für Fließtext.

Die Wortmarke schreibt „dıe Nısche“ mit punktlosem ı wie auf dem Plakat. Für Screenreader
steht daneben unsichtbar „die Nische“.

## Interaktionen

- **Gläser** (Bier & Cocktail, im Hero und in der Karte): Hover/Fokus = leichtes Wackeln (max. 6°), Schaum bzw. Drink schwappt nach. Klick/Enter = „Prost“: Glas kippt an, Bläschen steigen auf, „Prost!“ erscheint (und wird Screenreadern angesagt).
  Die SVGs stehen einmal als `<template id="tpl-beer">` / `<template id="tpl-cocktail">` am Ende von `index.html` und werden per JS in jeden `<button data-glass="beer|cocktail">` eingesetzt. Ein weiteres Glas = einfach einen weiteren Button einfügen.
- **Custom Cursor**: nur bei Maus (`pointer: fine`). Der normale Cursor bleibt sichtbar; der orange Kreis folgt leicht verzögert und wird über Links/Buttons zum Ring.
- **Scroll-Reveal**: Elemente mit Klasse `.reveal` blenden beim Scrollen ein.
- **prefers-reduced-motion**: alle Animationen aus, kein Custom Cursor, keine Bläschen; „Prost!“ erscheint statisch.

## Vor dem Livegang

- [ ] `<meta name="robots" content="noindex">` aus **allen** HTML-Seiten entfernen (`index.html`, `impressum.html`, `datenschutz.html`)
- [ ] `og:url` ergänzen und `og:image` als absolute URL mit der finalen Domain angeben
- [ ] **Empfehlung:** Google Fonts lokal einbinden (DSGVO – bei Einbindung über Google-Server wird die IP-Adresse an Google übertragen). Dann den Abschnitt in `datenschutz.html` anpassen.
- [ ] Impressum und Datenschutz rechtlich prüfen lassen

## Platzhalter

Alle offenen Inhalte sind im Text als `[PLATZHALTER: …]` und im Code mit `<!-- TODO: … -->` markiert.
Suchen mit:

```bash
grep -rn "PLATZHALTER\|TODO" --include='*.html' .
```

| Datei | Sektion | Was fehlt |
|---|---|---|
| `index.html` | `<head>` | `og:url`, absolute `og:image`-URL |
| `index.html` | Über uns | Konzepttext (aktuell Beispieltext), Foto Innenraum/Team |
| `index.html` | Karte | Alle Positionen, Beschreibungen und **Preise**; Signature-Drink, Brauerei, Weingüter |
| `index.html` | Galerie | 6 Fotos: Bar/Theke, Cocktail, Kaffee, Gastraum, Abendstimmung, Snacks/Details |
| `index.html` | Öffnungszeiten | Zeiten für Mo–So bzw. Ruhetag |
| `index.html` | Anfahrt | Straße, Hausnummer, PLZ; Lageplan; `destination=` im „Route planen“-Link |
| `index.html` | Kontakt | Instagram-Handle + Link, Telefonnummer (`tel:`-Link) |
| `impressum.html` | gesamt | Adresse, Firmenbuchnummer, Firmenbuchgericht, UID, Gesellschafter:innen, Telefon, Gewerbe, Behörde, Kammer, Bildnachweise |
| `datenschutz.html` | gesamt | Adresse, Hosting-Details/AVV, Hinweis E-Mail-Anbieter, Stand-Datum |

### Fotos einsetzen

Bild-Platzhalter sind `<div class="img-ph …" role="img">`. Ersetzen durch z. B.

```html
<img src="assets/bar.jpg" alt="Die Theke am Abend" width="1200" height="800" loading="lazy">
```

In der Galerie das `<img>` direkt ins `<li class="gallery__item">` setzen – es füllt die Kachel automatisch (`object-fit: cover`).
