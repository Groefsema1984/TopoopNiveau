# "Waarom is het zo?" bij Europa: steden en water (grote ronde 22-12, punt 2.4.4: elke laag minstens 10 betekenisvragen)
# Zelfde vorm als waarom_eu.py. Ontwerpregel (vondst 17-12, keuring 22-12): het goede antwoord is in hoogstens 4 van de 10
# vragen de langste keuze; afleiders even lang en echt fout.
# Feiten (nagekeken 22-12-2026): de Westerschelde wordt al tientallen jaren uitgediept voor schepen naar Antwerpen;
# Marseille (Grieks Massalia, ca. 600 v.Chr.) ligt aan een beschutte baai, ongeveer 40 km van de Rhônemonding;
# Lyon ligt waar de Rhône en de Saône samenkomen; de Straat van Gibraltar is de enige verbinding van de Middellandse Zee
# met de Atlantische Oceaan; de Botnische Golf heeft weinig zout en vriest elke winter deels dicht; de Kaspische Zee is
# helemaal door land omringd; de Zweedse meren zijn door het ijs in de ijstijd uitgeschuurd; Sint-Petersburg ligt op
# tientallen eilanden in de monding van de Neva; Istanbul ligt aan beide kanten van de Bosporus.
WAAROM = [
    {'id': 'plaats:be:antwerpen',
     'v': 'De Westerschelde wordt steeds weer dieper gemaakt. Waarom?',
     'a': 'Zodat grote zeeschepen de haven halen.', 'f': ['Zodat er meer vis in het water komt.', 'Zodat de dijken minder hoog hoeven.'],
     'u': 'Zeeschepen worden steeds groter. Ze varen over de Westerschelde ongeveer 80 kilometer het land in, tot Antwerpen.'},
    {'id': 'plaats:fr:marseille',
     'v': 'Marseille is al meer dan 2.000 jaar een havenstad. Waarom juist daar?',
     'a': 'Het heeft een beschutte baai aan zee.', 'f': ['Het ligt aan de Noordzee, bij Engeland.', 'Het ligt hoog in de bergen van de Alpen.'],
     'u': 'In een beschutte baai liggen schepen veilig voor storm. Vlak bij de Rhône kon je ook het binnenland in.'},
    {'id': 'zee:straat-van-gibraltar',
     'v': 'Door de Straat van Gibraltar varen elke dag heel veel schepen. Waarom?',
     'a': 'Het is de weg naar de oceaan.', 'f': ['Het water is daar het warmst van Europa.', 'Er ligt een brug tussen Spanje en Afrika.'],
     'u': 'Wie van de Middellandse Zee naar de Atlantische Oceaan wil, moet hierdoor. Er is geen andere zeeweg.'},
    {'id': 'plaats:tr:istanbul',
     'v': 'Istanbul ligt in twee werelddelen. Hoe kan dat?',
     'a': 'De Bosporus loopt dwars door de stad.', 'f': ['De stad ligt op een eiland in zee.', 'De Kaukasus loopt dwars door de stad.'],
     'u': 'De Bosporus is een smalle zeestraat. Aan de ene kant ligt Europa, aan de andere kant Azië.'},
    {'id': 'zee:botnische-golf',
     'v': 'De Botnische Golf vriest in de winter vaak dicht. Waarom?',
     'a': 'Het water is koud en bevat weinig zout.', 'f': ['Er waait altijd warme wind uit Afrika.', 'Het water is er heel diep en erg zout.'],
     'u': 'Er stromen veel rivieren in, dus er zit weinig zout in. Water met weinig zout bevriest sneller.'},
    {'id': 'plaats:fr:lyon',
     'v': 'Lyon ligt waar de Rhône en de Saône samenkomen. Waarom was dat handig?',
     'a': 'Je kon goederen over twee rivieren vervoeren.', 'f': ['Daar lag vroeger de grens met Italië.', 'Op die plek viel bijna nooit regen.'],
     'u': 'Vroeger gingen goederen vooral over water. Een stad bij twee rivieren kon met veel plaatsen handelen.'},
    {'id': 'rivier:theems',
     'v': 'Londen ontstond aan de Theems. Waarom was dat een goede plek?',
     'a': 'Schepen voeren vanaf zee de rivier op.', 'f': ['De Theems stroomt naar de Middellandse Zee.', 'Langs de Theems liggen hoge bergen met goud.'],
     'u': 'De Theems stroomt door Londen naar de Noordzee. Schepen voeren de rivier op en de stad werd een grote haven.'},
    {'id': 'zee:kaspische-zee',
     'v': 'De Kaspische Zee heet een zee, maar is eigenlijk een meer. Waarom?',
     'a': 'Hij is helemaal omringd door land.', 'f': ['Er zit helemaal geen zout in.', 'Hij is kleiner dan het IJsselmeer.'],
     'u': 'Een zee staat in verbinding met de oceaan. De Kaspische Zee niet. Het is het grootste meer ter wereld.'},
    {'id': 'meer:vanern',
     'v': 'Zweden heeft heel veel meren, zoals Vänern. Hoe zijn die ontstaan?',
     'a': 'Het ijs uit de ijstijd schuurde de bodem uit.', 'f': ['Mensen hebben ze gegraven voor de scheepvaart.', 'De zee stroomt er elke winter weer in.'],
     'u': 'In de ijstijd lag er een dikke laag ijs op Zweden. Dat ijs schuurde dalen en kuilen uit. Die liepen vol water.'},
    {'id': 'plaats:ru:sint-petersburg',
     'v': 'Sint-Petersburg heeft honderden bruggen. Waarom zoveel?',
     'a': 'De stad ligt op veel eilanden.', 'f': ['De stad ligt midden in de bergen.', 'De zee spoelt elke dag over de straten.'],
     'u': 'De rivier de Neva splitst zich bij de zee in veel armen. Daartussen liggen eilanden, met bruggen ertussen.'},
]
assert len({w['id'] for w in WAAROM}) == len(WAAROM)
_langst = sum(len(w['a']) > max(len(f) for f in w['f']) for w in WAAROM)
assert _langst <= 4, ('goed antwoord te vaak het langst', _langst)
