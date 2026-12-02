# Topo op Niveau

Topografie oefenen op een echte kaart, van groep 4 tot en met de brugklas. Onderdeel van **Op Niveau** (naast Rekenen en Taal op Niveau).

## Wat zit erin

| Gebied | Lagen | Plekken |
|---|---|---|
| Nederland | provincies · hoofdsteden · grote plaatsen, Waddeneilanden, streken, wateren · plaatsen per provincie | 249 |
| Europa | landen (per regio) · hoofdsteden · steden, zeeën, meren, rivieren · gebergtes, eilanden, schiereilanden · dieper per land (Duitsland, België, Frankrijk, VK, Spanje, Italië) | 342 |
| De wereld | werelddelen en oceanen · landen per werelddeel · hoofdsteden en wereldsteden · rivieren, zeeën, meren, gebergtes, woestijnen, eilanden · de 50 staten van de VS | 616 |

- **Slim oefenen**: per plek houdt de app bij hoe goed het kind hem kent (nieuw, bezig, gekend, beheerst). Hooguit 4 nieuwe plekken tegelijk; gekende plekken komen terug na 2, 5, 12 en 30 dagen. De vraagvorm groeit mee: eerst kiezen uit vier namen, dan aanwijzen, dan zelf typen.
- **Spelvormen**: ontdekken, aanwijzen, benoemen, schrijven, kaartpuzzel (namen slepen) en een snelheidsrace van 60 seconden.
- **Toets** per onderdeel: nummers op de kaart, het kind typt de namen. Bij 80% goed volgt een stempel; goed in de toets telt als beheerst.
- **Kaarten die vollopen**: per gebied en per categorie (landen, hoofdsteden, plaatsen, rivieren, zeeën en meren, gebergtes en gebieden).
- **Ouderhoek** (pincode): overhoring van school klaarzetten (onderdelen aanvinken of plekken zoeken uit de hele lijst, met toetsdatum), onderdelen dichtzetten, toetsresultaten, alles wissen. Komt later in het ouderportaal van Op Niveau.
- Plekken die in twee gebieden voorkomen (Amsterdam, Duitsland, de Rijn) delen hun voortgang.
- Werkt offline (service worker) en is te installeren als app.

## Bouwen

```sh
npm run kaarten   # eenmalig: haalt Natural Earth op en bouwt data/nl.js, eu.js, wereld.js
npm run bouw      # bouwt index.html + app.<versie>.js + sw.js uit src/
npm test          # kaartdata en oefenmotor
npm run rook      # rooktest in Chromium (Playwright), ook op telefoonbreedte
```

De broncode staat in `src/` (motor, kaart, schermen, spel, stijl). Niet `index.html` of `app.*.js` met de hand aanpassen.

## Huisstijl

`huisstijl/` is het huisstijlpakket Op Niveau v1 (zie `huisstijl/README.md`), met `data-vak="topo"`: nachtblauwe banner, woordmerk Topo met het kaartje van Nederland, Montserrat en Lexend.

## Bronnen

Kaarten: [Natural Earth](https://www.naturalearthdata.com) (publiek domein). De Krim staat, zoals op school, bij Oekraïne. Ingetekende streken en rivieren van Nederland komen uit Topo-Tour Nederland.

© 2026 Op Niveau. Alle rechten voorbehouden.
