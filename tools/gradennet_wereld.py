# "Gradennet en tijdzones" (grote ronde 22-12, kaartvaardighedenlijn, brugklas)
# Breedte- en lengtegraden, evenaar, nulmeridiaan, keerkring, poolcirkel, halfronden, tijdzones en de datumgrens.
# Zelfde vorm als "Kaart lezen": eerst de plek aanwijzen, dan één vraag (v = vraag, a = goed, f = fout, u = uitleg).
# Feiten (nagekeken 22-12-2026):
# - Berlijn 52,5° NB, Amsterdam 52,4° NB, lengte 13,4° en 4,9° OL (verschillende lengtegraad).
# - New York 40,7° NB, 74,0° WL.
# - Tijd: Londen UTC+0 (zomer +1), Nederland UTC+1 (zomer +2): altijd 1 uur verschil. Tokio UTC+9 zonder zomertijd:
#   in de winter 8 uur later dan Nederland (in de zomer 7 uur).
# HOUDBAAR TOT 1-1-2028 (Londen-Amsterdam en Tokio): opnieuw controleren of de EU, het VK of Japan de zomertijd veranderde.
# - De keerkring van de Kreeft (23,4° NB) loopt door de Sahara (o.a. Algerije, Libië, Egypte).
# - De noordpoolcirkel (66,6° NB) loopt door Noorwegen.
# - Singapore ligt op 1,3° NB.
GRADENNET = [
    {'id': 'land:ECU',
     'v': 'Ecuador is genoemd naar een lijn die door het land loopt. Welke lijn is dat?',
     'a': 'de evenaar', 'f': ['de nulmeridiaan', 'de poolcirkel'],
     'u': 'Ecuador is Spaans voor evenaar. De evenaar loopt rond het midden van de aarde, precies tussen de polen.'},
    {'id': 'land:GBR',
     'v': 'Door het Verenigd Koninkrijk loopt de lengtegraad van 0 graden. Hoe heet die lijn?',
     'a': 'de nulmeridiaan', 'f': ['de evenaar', 'de keerkring'],
     'u': 'De nulmeridiaan loopt van pool naar pool, door Greenwich in Londen. Vanaf daar tel je naar oost en west.'},
    {'id': 'plaats:de:berlijn',
     'v': 'Berlijn en Amsterdam liggen allebei op ongeveer 52 graden noorderbreedte. Wat weet je dan?',
     'a': 'Ze liggen even ver van de evenaar.', 'f': ['Ze liggen op dezelfde lengtegraad.', 'Ze liggen even ver van Londen.'],
     'u': 'Een breedtegraad zegt hoe ver iets ten noorden of zuiden van de evenaar ligt. Oost of west zegt de lengtegraad.'},
    {'id': 'plaats:us:new-york',
     'v': 'New York ligt op 74 graden westerlengte. Aan welke kant van de nulmeridiaan ligt het?',
     'a': 'aan de westkant', 'f': ['aan de oostkant', 'aan de zuidkant'],
     'u': 'Westerlengte betekent: ten westen van de nulmeridiaan. Oosterlengte is ten oosten ervan.'},
    {'id': 'land:AUS',
     'v': 'Australië ligt helemaal ten zuiden van de evenaar. Op welk halfrond ligt het?',
     'a': 'op het zuidelijk halfrond', 'f': ['op het noordelijk halfrond', 'op het westelijk halfrond'],
     'u': 'De evenaar deelt de aarde in een noordelijk en een zuidelijk halfrond. Ten zuiden ervan ligt het zuidelijk halfrond.'},
    {'id': 'land:ARG',
     'v': 'In juli is het in Argentinië winter. Hoe komt dat?',
     'a': 'Het land ligt op het zuidelijk halfrond.', 'f': ['Het land ligt dicht bij de evenaar.', 'Het land ligt ten westen van Europa.'],
     'u': 'Als het noordelijk halfrond naar de zon kantelt, is het daar zomer. Het zuidelijk halfrond heeft dan winter.'},
    {'id': 'gebied:sahara',
     'v': 'Door de Sahara loopt de keerkring van de Kreeft. Waar ligt die lijn?',
     'a': 'ten noorden van de evenaar', 'f': ['ten zuiden van de evenaar', 'op de nulmeridiaan'],
     'u': 'De keerkring van de Kreeft ligt op ongeveer 23,5 graden noorderbreedte. De keerkring van de Steenbok ligt even ver naar het zuiden.'},
    {'id': 'land:NOR',
     'v': 'Door Noorwegen loopt de noordpoolcirkel, op ongeveer 66 graden noorderbreedte. Ligt die lijn dichter bij de evenaar of bij de Noordpool?',
     'a': 'dichter bij de Noordpool', 'f': ['dichter bij de evenaar', 'precies in het midden'],
     'u': 'De evenaar is 0 graden en de Noordpool 90 graden. 66 graden ligt 24 graden van de pool en 66 graden van de evenaar.'},
    {'id': 'plaats:sg:singapore',
     'v': 'Singapore ligt bijna op de evenaar. Hoe is het weer daar?',
     'a': 'Het is er het hele jaar warm.', 'f': ['Het is er de helft van het jaar winter.', 'Het sneeuwt er elke winter.'],
     'u': 'Bij de evenaar staat de zon het hele jaar hoog. Daarom is het er altijd warm, en het regent er vaak.'},
    {'id': 'plaats:gb:londen',
     'v': 'In Londen is het 12 uur in de middag. Hoe laat is het dan in Amsterdam?',
     'a': '1 uur in de middag', 'f': ['11 uur in de ochtend', '12 uur in de middag'],
     'u': 'Londen ligt in een andere tijdzone. In Nederland is het altijd 1 uur later dan in Londen.'},
    {'id': 'plaats:jp:tokio',
     'v': 'Het is winter. In Nederland is het 12 uur in de middag. Hoe laat is het in Tokio?',
     'a': '8 uur in de avond', 'f': ['4 uur in de ochtend', '12 uur in de middag'],
     'u': 'Japan ligt ver naar het oosten. Daar komt de zon eerder op, dus is het later. In de winter 8 uur later.'},
    {'id': 'oceaan:stille-oceaan',
     'v': 'Midden in de Stille Oceaan ligt de datumgrens. Wat verandert er als je eroverheen gaat?',
     'a': 'de datum', 'f': ['het seizoen', 'de windrichting'],
     'u': 'Bij de datumgrens begint een nieuwe dag. Ga je naar het westen, dan sla je een dag over. Naar het oosten krijg je een dag terug.'},
]
assert len({k['id'] for k in GRADENNET}) == len(GRADENNET), 'elke plek maar één keer'
