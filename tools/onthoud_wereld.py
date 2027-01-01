"""Zo onthoud je ze voor Europa en de wereld (ronde 5): korte route of geheugensteun per set.
Elke zin is nagekeken op feiten en met de taalcheck. Nooit het verboden woord (zie tools/verbodencheck.js): altijd "onthouden".
De bouw (bouw.py schrijf) stopt als een set geen tekst heeft."""

ONTHOUD = {
    # ---------- Europa: landen ----------
    'eu-1-buren': 'Begin bij Nederland. Onder ons ligt België met daaronder Luxemburg en Frankrijk. Rechts ligt Duitsland, '
                  'met Denemarken erboven. Over de Noordzee ligt het Verenigd Koninkrijk.',
    'eu-1-west-europa': 'West-Europa ligt aan de Atlantische Oceaan en de Noordzee. Frankrijk is het grootste land. '
                        'Ierland en het Verenigd Koninkrijk zijn eilanden. Monaco is een heel klein land aan de Middellandse Zee.',
    'eu-1-noord-europa': 'Noorwegen en Zweden liggen naast elkaar op een groot schiereiland, met Finland ernaast. '
                         'IJsland ligt ver weg in de oceaan. Estland, Letland en Litouwen liggen van boven naar beneden: ELL.',
    'eu-1-midden-europa': 'Duitsland en Polen liggen bovenaan. Daaronder Tsjechië en Slowakije, '
                          'dan Oostenrijk en Hongarije. Zwitserland en het kleine Liechtenstein liggen in de Alpen.',
    'eu-1-zuid-europa': 'Zuid-Europa ligt aan de Middellandse Zee. Spanje en Portugal vormen samen een schiereiland. '
                        'Italië lijkt op een laars. Vaticaanstad en San Marino liggen in Italië, Malta en Cyprus zijn eilanden.',
    'eu-1-zuidoost-europa': 'Dit is de Balkan. Kroatië ligt als een boog langs de Adriatische Zee. '
                            'Roemenië en Bulgarije liggen aan de Zwarte Zee. Turkije ligt deels in Europa en deels in Azië.',
    'eu-1-oost-europa': 'Rusland is het grootste land ter wereld. Belarus en Oekraïne liggen tussen Rusland en Polen. '
                        'Georgië, Armenië en Azerbeidzjan liggen in de Kaukasus. Die ligt tussen de Zwarte Zee en de Kaspische Zee.',
    'eu-1-alle': 'Leer eerst de landen per streek: west, noord, midden, zuid, zuidoost en oost. '
                 'Doe daarna deze set, waarin alles door elkaar staat.',
    # ---------- Europa: hoofdsteden ----------
    'eu-2-buren': 'Koppel elke hoofdstad aan haar land. Brussel, Berlijn, Parijs en Londen ken je misschien al. '
                  'De hoofdstad van Luxemburg heet ook Luxemburg.',
    'eu-2-west-europa': 'Veel hoofdsteden liggen aan een rivier: Parijs aan de Seine, Londen aan de Theems. '
                        'Dublin ligt aan zee in Ierland.',
    'eu-2-noord-europa': 'Oslo, Stockholm, Helsinki en Kopenhagen liggen allemaal aan zee. '
                         'De drie Baltische hoofdsteden gaan van boven naar beneden: Tallinn, Riga, Vilnius.',
    'eu-2-midden-europa': 'Wenen, Bratislava en Boedapest liggen alle drie aan de Donau. '
                          'Let op: de hoofdstad van Zwitserland is Bern.',
    'eu-2-zuid-europa': 'Lissabon en Madrid liggen op het Iberisch Schiereiland. Rome ligt midden in Italië, '
                        'met Vaticaanstad in de stad zelf. Athene is de hoofdstad van Griekenland.',
    'eu-2-zuidoost-europa': 'Belgrado ligt aan de Donau. Boekarest en Sofia liggen ten oosten daarvan. '
                            'Let op: de hoofdstad van Turkije is Ankara.',
    'eu-2-oost-europa': 'Moskou ligt in het westen van Rusland. Kyiv is de hoofdstad van Oekraïne, Minsk die van Belarus. '
                        'Tbilisi, Jerevan en Bakoe liggen in de Kaukasus.',
    'eu-2-alle': 'Leer eerst de hoofdsteden per streek. Doe daarna deze set, waarin alles door elkaar staat.',
    # ---------- Europa: natuur en steden ----------
    'eu-3-steden': 'Zoek eerst het land en dan de stad. Barcelona ligt in Spanje aan zee. Milaan ligt in het noorden van Italië. '
                   'München ligt in het zuiden van Duitsland.',
    'eu-3-zeeen': 'Rond Europa liggen vier grote zeeën. Dat zijn de Noordzee, de Oostzee, de Middellandse Zee en de Zwarte Zee. '
                  'Het Kanaal ligt tussen Engeland en Frankrijk.',
    'eu-3-meren': 'De grootste meren liggen in het noorden, in Rusland, Zweden en Finland. '
                  'In de Alpen liggen het Bodenmeer, het Meer van Genève en het Gardameer.',
    'eu-3-rivieren': 'De Rijn stroomt via Duitsland naar Nederland. De Donau stroomt van west naar oost naar de Zwarte Zee. '
                     'De Seine, de Loire en de Rhône stromen door Frankrijk.',
    'eu-4-bergen': 'De Alpen liggen midden in Europa. De Pyreneeën liggen tussen Frankrijk en Spanje. '
                   'De Oeral is de grens tussen Europa en Azië.',
    'eu-4-eilanden': 'Groot-Brittannië en Ierland liggen in het westen. Sicilië, Sardinië en Corsica liggen in de Middellandse Zee, '
                     'Kreta bij Griekenland.',
    'eu-4-gebieden': 'Spanje en Portugal vormen het Iberisch Schiereiland, Noorwegen en Zweden het Scandinavisch Schiereiland. '
                     'Jutland is het vasteland van Denemarken.',
    'eu-3-waarom': 'Steden groeien waar water is: aan zee, aan een rivier of waar twee rivieren samenkomen. Daar kunnen schepen komen.',
    'eu-4-kaart': 'Boven is noord: Nooit Oorlog Zonder Wapens. Achter in de atlas staat het register. Daar vind je de bladzijde en het vak.',
    'eu-4-thema': 'Op een hoogtekaart is groen laag en bruin hoog. Hoe donkerder de kleur, hoe meer ervan. Kijk eerst in de legenda.',
    'eu-1-waarom': 'Kijk waar een land ligt: aan zee, in de bergen of midden in Europa.',
    'eu-2-waarom': 'Een hoofdstad ligt vaak aan water of in het midden van het land. Zo kon je haar goed bereiken.',
    'eu-5-waarom': 'Steden worden groot door wat er in de buurt is: kolen, een rivier, een haven of goede grond.',
    'eu-4-waarom': 'Elke plek ligt daar met een reden: water, hoogte, ijs of warmte. Kijk bij elke vraag wat er in de buurt ligt.',
    # ---------- Europa: per land ----------
    'eu-5-de-staten': 'Beieren is de grootste deelstaat, in het zuidoosten. Sleeswijk-Holstein ligt helemaal bovenaan. '
                      'Berlijn, Hamburg en Bremen zijn steden die ook een deelstaat zijn.',
    'eu-5-de': 'Hamburg ligt in het noorden, München in het zuiden. Keulen, Düsseldorf, Dortmund en Essen liggen niet ver van Nederland.',
    'eu-5-be-prov': 'Vlaanderen ligt in het noorden, Wallonië in het zuiden. In het midden ligt Brussel. '
                    'Limburg en Luxemburg bestaan in België ook als provincie.',
    'eu-5-be': 'Antwerpen ligt in het noorden aan de Schelde. Brugge en Oostende liggen in het westen, '
               'Luik en Namen in het zuidoosten aan de Maas.',
    'eu-5-fr': 'Parijs ligt in het noorden. Marseille en Nice liggen aan de Middellandse Zee, Bordeaux aan de westkant. '
               'Straatsburg ligt tegen Duitsland aan.',
    'eu-5-gb': 'Londen ligt in het zuidoosten van Engeland. Glasgow en Edinburgh liggen in Schotland, '
               'Cardiff in Wales en Belfast in Noord-Ierland.',
    'eu-5-es': 'Madrid ligt in het midden van Spanje. Barcelona en Valencia liggen aan de oostkust. '
               'Sevilla, Málaga en Granada liggen in het zuiden.',
    'eu-5-it': 'Milaan, Turijn en Venetië liggen in het noorden. Rome ligt in het midden. '
               'Napels ligt in het zuiden en Palermo op Sicilië.',
    # ---------- Wereld ----------
    'w-1-delen': 'Europa en Azië liggen aan elkaar vast. Afrika ligt onder Europa. Noord- en Zuid-Amerika liggen aan de andere kant '
                 'van de Atlantische Oceaan. Oceanië ligt rechtsonder, Antarctica helemaal onderaan.',
    'w-1-oceanen': 'De Stille Oceaan is de grootste. De Atlantische Oceaan ligt tussen Europa en Amerika. '
                   'De Indische Oceaan ligt onder Azië. Bovenaan ligt de Noordelijke IJszee en onderaan de Zuidelijke Oceaan.',
    'w-2-bekend': 'Zoek eerst het werelddeel en dan het land. Rusland, Canada, de Verenigde Staten, China en Brazilië '
                  'zijn heel groot. Die zie je meteen.',
    'w-2-europa': 'Leer eerst de landen per streek in de sets van Europa. Doe daarna deze set op de wereldkaart.',
    'w-2-azie': 'China en India zijn de grote landen in het midden. Japan bestaat uit eilanden in het oosten. '
                'Indonesië is een land van duizenden eilanden. Saoedi-Arabië ligt in het westen.',
    'w-2-afrika': 'Begin bij de grote landen: Algerije in het noorden, Congo-Kinshasa in het midden en Zuid-Afrika helemaal onderaan. '
                  'Egypte ligt rechtsboven, Madagaskar is een eiland rechtsonder.',
    'w-2-noord-en-midden-amerika': 'Canada en de Verenigde Staten liggen bovenaan, Mexico eronder. '
                                   'Daarna wordt het land smal: dat is Midden-Amerika. In de Caribische Zee liggen de eilanden.',
    'w-2-zuid-amerika': 'Brazilië is het grootste land. Chili is lang en smal aan de westkant. '
                        'Suriname ligt bovenaan, naast Guyana.',
    'w-2-oceanie': 'Australië is het grootste land, met Nieuw-Zeeland rechtsonder. '
                   'Papoea-Nieuw-Guinea ligt erboven. De andere landen liggen op kleine eilanden in de Stille Oceaan.',
    'w-3-bekend': 'Let op de lastige hoofdsteden. Australië heeft Canberra. Canada heeft Ottawa. '
                  'De Verenigde Staten hebben Washington.',
    'w-3-steden': 'Veel wereldsteden liggen aan zee of aan een grote rivier. New York, Los Angeles en Sjanghai zijn grote havensteden.',
    'w-3-europa': 'Leer eerst de hoofdsteden per streek in de sets van Europa. Doe daarna deze set op de wereldkaart.',
    'w-3-azie': 'Koppel elke hoofdstad aan haar land. Peking ligt in China, New Delhi in India en Tokio in Japan.',
    'w-3-afrika': 'Veel Afrikaanse hoofdsteden liggen aan zee. Caïro ligt aan de Nijl. '
                  'Let op: Zuid-Afrika heeft drie hoofdsteden; in Topo is dat Pretoria.',
    'w-3-noord-en-midden-amerika': 'Let op: de hoofdstad van Canada is Ottawa, niet Toronto. '
                                   'Veel hoofdsteden in Midden-Amerika lijken op de naam van hun land, zoals Guatemala-Stad.',
    'w-3-zuid-amerika': 'Let op de lastige: de hoofdstad van Brazilië is Brasilia, die van Bolivia is Sucre. '
                        'Paramaribo is de hoofdstad van Suriname.',
    'w-3-oceanie': 'Canberra ligt in Australië en Wellington in Nieuw-Zeeland. '
                   'Port Moresby ligt op Nieuw-Guinea. De andere hoofdsteden liggen op kleine eilanden in de Stille Oceaan.',
    'w-4-rivieren': 'De Nijl stroomt door Afrika naar de Middellandse Zee. De Amazone stroomt door Zuid-Amerika, '
                    'de Mississippi door de Verenigde Staten.',
    'w-4-zeeen': 'De Middellandse Zee ligt tussen Europa en Afrika. De Rode Zee ligt tussen Afrika en Arabië. '
                 'De Golf van Mexico en de Caribische Zee liggen bij Midden-Amerika.',
    'w-4-meren': 'De Grote Meren liggen tussen Canada en de Verenigde Staten. Het Victoriameer ligt in Afrika '
                 'en het Baikalmeer in Rusland. Het Titicacameer ligt hoog in de Andes.',
    'w-4-bergen': 'De Andes lopen langs de hele westkant van Zuid-Amerika. De Rocky Mountains liggen in het westen van Noord-Amerika. '
                  'De Himalaya heeft de hoogste bergen van de wereld.',
    'w-4-gebieden': 'De Sahara is de grootste hete woestijn, in het noorden van Afrika. '
                    'Het Amazonegebied is een groot regenwoud in Zuid-Amerika.',
    'w-4-eilanden': 'Groenland is het grootste eiland van de wereld. Madagaskar ligt bij Afrika, Borneo en Sumatra in Azië.',
    'w-1-gradennet': 'Breedte is noord of zuid van de evenaar. Lengte is oost of west van de nulmeridiaan. Naar het oosten wordt het later.',
    'w-2-waarom': 'Kijk naar wie er vroeger de baas was, en naar water en klimaat. Dat verklaart veel.',
    'w-3-waarom': 'Een hoofdstad is niet altijd de grootste stad. Soms koos een land bewust een plek in het midden.',
    'w-5-waarom': 'Elke staat van de Verenigde Staten heeft iets eigens: zon, olie, auto’s, vulkanen of een diepe kloof.',
    'w-4-waarom': 'Denk bij elke plek aan drie dingen. Ligt het bij de evenaar of de pool? Is het hoog of laag? Ligt er water in de buurt?',
    'w-5-staten': 'Alaska is de grootste staat en ligt linksboven, naast Canada. Hawaï bestaat uit eilanden in de Stille Oceaan. '
                  'Californië ligt aan de westkust, Florida in het zuidoosten.',
    'w-5-steden': 'Washington en New York liggen aan de oostkust, Los Angeles en San Francisco aan de westkust. '
                  'Chicago ligt aan een van de Grote Meren.',
}
