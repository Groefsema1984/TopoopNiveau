# Topo op Niveau

Topografie oefenen op een echte kaart, van groep 4 tot en met de brugklas. Onderdeel van **Op Niveau** (naast Rekenen en Taal op Niveau).

## Wat zit erin

| Gebied | Lagen | Plekken |
|---|---|---|
| Nederland | provincies · hoofdsteden · grote plaatsen, Waddeneilanden, streken, wateren · plaatsen per provincie | 249 |
| Europa | landen (per regio) · hoofdsteden · steden, zeeën, meren, rivieren · gebergtes, eilanden, schiereilanden · dieper per land (Duitsland, België, Frankrijk, VK, Spanje, Italië) | 341 |
| De wereld | werelddelen en oceanen · landen per werelddeel · hoofdsteden en wereldsteden · rivieren, zeeën, meren, gebergtes, woestijnen, eilanden · de 50 staten van de VS | 610 |

- **Slim oefenen**: per plek houdt de app bij hoe goed het kind hem kent (nieuw, bezig, gekend, beheerst). Hooguit 4 nieuwe plekken tegelijk; gekende plekken komen terug na 2, 5, 12 en 30 dagen. De vraagvorm groeit mee: eerst kiezen uit vier namen, dan aanwijzen, dan zelf typen.
- **Spelvormen**: ontdekken, aanwijzen, benoemen, schrijven, kaartpuzzel (namen slepen) en een snelheidsrace van 60 seconden.
- **Toets** per onderdeel: nummers op de kaart, het kind typt de namen. Bij 80% goed volgt een stempel; goed in de toets telt als beheerst.
- **Kaarten die vollopen**: per gebied en per categorie (landen, hoofdsteden, plaatsen, rivieren, zeeën en meren, gebergtes en gebieden).
- **Ouderhoek** (pincode): overhoring van school klaarzetten (onderdelen aanvinken of plekken zoeken uit de hele lijst, met toetsdatum), onderdelen dichtzetten, toetsresultaten, alles wissen. Komt later in het ouderportaal van Op Niveau.
- **Ouderomgeving** (`src/gezin.js`): staat uit zolang `GEZIN.url` leeg is. Aan: het kind koppelt de app met de koppelcode uit het ouderportaal (`?koppel=ABCD-EFGH`), de voortgang gaat naar de ouderomgeving van Op Niveau (Supabase, functie `app?app=topo`, pakket of extra `topo`, zelfde prijs als Rekenen of Taal) en terug naar andere apparaten. Loopt het abonnement niet, dan pauzeert de app; antwoorden blijven op het apparaat tot ze verstuurd kunnen worden. De pincode van de ouderhoek gaat nooit mee. Test: `npm run gezin` (met RekenenopNiveau naast deze repo).
- Plekken die in twee gebieden voorkomen (Amsterdam, Duitsland, de Rijn) delen hun voortgang.
- Werkt offline (service worker) en is te installeren als app.

## Bouwen

```sh
npm run kaarten   # eenmalig: haalt Natural Earth op en bouwt data/nl.js, eu.js, wereld.js
npm run bouw      # bouwt index.html + app.<versie>.js + sw.js uit src/
npm test          # kaartdata en oefenmotor
npm run rook      # rooktest in Chromium (Playwright), ook op telefoonbreedte
npm run gezin     # koppelen, opslaan en pauzeren tegen de echte serverlogica (RekenenopNiveau/platform)
```

De broncode staat in `src/` (motor, kaart, schermen, spel, stijl). Niet `index.html` of `app.*.js` met de hand aanpassen.

## Huisstijl

`huisstijl/` is het huisstijlpakket Op Niveau v1 (zie `huisstijl/README.md`), met `data-vak="topo"`: nachtblauwe banner, woordmerk Topo met het kaartje van Nederland, Montserrat en Lexend.

## Bronnen

Kaarten: [Natural Earth](https://www.naturalearthdata.com) (publiek domein). De Krim staat, zoals op school, bij Oekraïne. Ingetekende streken en rivieren van Nederland komen uit Topo-Tour Nederland.

© 2026 Op Niveau. Alle rechten voorbehouden.

## Ouderaccount en voorpagina

Topo op Niveau werkt alleen met een ouderaccount. Zonder koppeling ziet een bezoeker de voorpagina (`src/voorpagina.js`) met uitleg, het filmpje (`media/`) en schermafbeeldingen (`voorpagina/`). Aanmelden en Prijzen gaan naar de basissite. Inloggen opent het koppelscherm: het kind typt de koppelcode uit het ouderportaal.

- `GEZIN.url` in `src/gezin.js` wijst naar de ouderomgeving (functie `app?app=topo`).
- Tests en de filmopname zetten `window.GEZIN_URL = ''`: dan werkt alles op het apparaat.
- De master-ontwikkelaarscode (`src/master.js`, typ hem in het koppelveld) opent de app op dit apparaat zonder koppeling.
