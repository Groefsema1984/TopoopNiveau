# "Waarom ligt het daar?" bij Europa: steden en water (grote ronde 22-12, punt 2.4.4: elke laag minstens 10 betekenisvragen)
# Zelfde vorm als waarom_eu.py. Ontwerpregel (vondst 17-12): het goede antwoord is niet opvallend de langste keuze.
# Feiten (nagekeken 22-12-2026): Antwerpen ligt ongeveer 80 km van zee aan de Schelde; Marseille is de grootste haven van
# Frankrijk, vlak bij de monding van de Rhône; Lyon ligt waar de Rhône en de Saône samenkomen; de Straat van Gibraltar is de
# enige verbinding van de Middellandse Zee met de Atlantische Oceaan; de Botnische Golf heeft weinig zout en vriest elke winter
# deels dicht; de Kaspische Zee is helemaal door land omringd; de grote Zweedse meren zijn door het ijs in de ijstijd uitgeslepen;
# Sint-Petersburg ligt op tientallen eilanden in de monding van de Neva.
WAAROM = [
    {'id': 'plaats:be:antwerpen',
     'v': 'Antwerpen ligt ver van de zee. Toch is het een grote haven. Hoe kan dat?',
     'a': 'Zeeschepen varen over de Schelde tot in de stad.', 'f': ['Schepen gaan met de trein naar de zee.', 'Er loopt een tunnel onder de Noordzee.'],
     'u': 'De Westerschelde is breed en diep. Grote zeeschepen varen zo ongeveer 80 kilometer het land in, tot in Antwerpen.'},
    {'id': 'plaats:fr:marseille',
     'v': 'Marseille is al meer dan 2.000 jaar een havenstad. Waarom juist daar?',
     'a': 'Het ligt aan zee, vlak bij de Rhône.', 'f': ['Het ligt aan de Noordzee, bij Engeland.', 'Het ligt hoog in de Alpen.'],
     'u': 'Vanaf de zee kon je de Rhône op, het binnenland in. Zo kwamen handel en schepen samen in Marseille.'},
    {'id': 'zee:straat-van-gibraltar',
     'v': 'Door de Straat van Gibraltar varen elke dag heel veel schepen. Waarom?',
     'a': 'Het is de weg van de Middellandse Zee naar de oceaan.', 'f': ['Het water is daar het warmst van Europa.', 'Het is de kortste weg van Spanje naar Italië.'],
     'u': 'Wie van de Middellandse Zee naar de Atlantische Oceaan wil, moet hierdoor. Er is geen andere zeeweg.'},
    {'id': 'plaats:tr:istanbul',
     'v': 'Istanbul ligt in twee werelddelen. Hoe kan dat?',
     'a': 'De Bosporus loopt door de stad, tussen Europa en Azië.', 'f': ['De stad ligt op een eiland in de Zwarte Zee.', 'De Kaukasus loopt dwars door de stad.'],
     'u': 'De Bosporus is een smalle zeestraat. Aan de ene kant ligt Europa, aan de andere kant Azië.'},
    {'id': 'zee:botnische-golf',
     'v': 'De Botnische Golf vriest in de winter vaak dicht. Waarom daar wel en de Noordzee niet?',
     'a': 'Het water is er koud en bevat weinig zout.', 'f': ['Het water is er heel diep en zout.', 'Er stroomt warm water uit de oceaan.'],
     'u': 'Er stromen veel rivieren in, dus er zit weinig zout in. Zoet water bevriest sneller dan zout water.'},
    {'id': 'plaats:fr:lyon',
     'v': 'Lyon ligt waar de Rhône en de Saône samenkomen. Waarom was dat handig?',
     'a': 'Over twee rivieren kon je goederen vervoeren.', 'f': ['Op die plek viel nooit regen.', 'Daar lag de grens met Italië.'],
     'u': 'Vroeger gingen goederen vooral over water. Een stad bij twee rivieren kon met veel plaatsen handelen.'},
    {'id': 'rivier:theems',
     'v': 'Londen ontstond aan de Theems. Waarom was dat een goede plek?',
     'a': 'Schepen konden vanaf zee de rivier op varen.', 'f': ['De Theems stroomt naar de Middellandse Zee.', 'Aan de Theems lagen hoge bergen.'],
     'u': 'De Theems komt bij Londen in zee uit. Schepen voeren de rivier op en de stad werd een grote haven.'},
    {'id': 'zee:kaspische-zee',
     'v': 'De Kaspische Zee heet een zee, maar is eigenlijk een meer. Waarom?',
     'a': 'Hij is helemaal omringd door land.', 'f': ['Er zit geen zout in het water.', 'Hij is kleiner dan het IJsselmeer.'],
     'u': 'Een zee staat in verbinding met de oceaan. De Kaspische Zee niet. Het is het grootste meer ter wereld.'},
    {'id': 'meer:vanern',
     'v': 'Zweden heeft heel veel meren, zoals Vänern. Hoe zijn die ontstaan?',
     'a': 'Het ijs uit de ijstijd schuurde gaten in de grond.', 'f': ['Mensen hebben ze gegraven voor de schepen.', 'De zee stroomt er elke winter in.'],
     'u': 'In de ijstijd lag er een dikke laag ijs op Zweden. Dat ijs schuurde dalen en kuilen uit. Die liepen vol water.'},
    {'id': 'plaats:ru:sint-petersburg',
     'v': 'Sint-Petersburg heeft honderden bruggen. Waarom zoveel?',
     'a': 'De stad ligt op eilanden in de monding van een rivier.', 'f': ['De stad ligt midden in de bergen.', 'De zee spoelt elke dag over de straten.'],
     'u': 'De rivier de Neva splitst zich bij de zee in veel armen. Daartussen liggen eilanden, met bruggen ertussen.'},
]
assert len({w['id'] for w in WAAROM}) == len(WAAROM)
