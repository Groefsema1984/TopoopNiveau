# "Waarom is het zo?" in de lagen die nog geen betekenisvragen hadden (grote ronde 22-12, punt 2.4.4: elke laag minstens 10).
# Zelfde vorm als waarom_nl.py: eerst de plek aanwijzen, dan één meerkeuzevraag (één goed, twee echt fout) met uitleg.
# Leesnorm per set (laagste groep): nl-1 groep 4 (max 8 woorden per zin), nl-2 groep 5 (12), nl-4/eu-1/eu-2 groep 7 (15),
# eu-5/w-2/w-3/w-5 brugklas (20). Het goede antwoord is per set hooguit 4 van de 10 keer het langst (assert onderaan).
# Feiten (nagekeken 23-12-2026, algemene naslag: Bosatlas, CBS, Wikipedia NL):
# nl-1: Flevoland provincie sinds 1986, drooggelegd; Zeeland: delta van Rijn, Maas en Schelde; Fries = tweede rijkstaal;
#       Vaalserberg 322 m in Zuid-Limburg; Gelderland grootste provincie op land; hunebedden ca. 5.000 jaar oud, van zwerfkeien;
#       regering en werkpaleis van de koning in Den Haag.
# nl-2: Middelburg VOC-kamer Zeeland; Lelystad naar ir. Cornelis Lely (Zuiderzeewerken); Tweede Kamer in Den Haag;
#       Maastricht van Latijn Traiectum ad Mosam (oversteek over de Maas); Leeuwarden = Ljouwert; Slag om Arnhem 1944 (brug over de Nederrijn,
#       nu John Frostbrug); Zwolle Hanzestad; TT-circuit Assen; Sint-Janskathedraal Den Bosch; Domtoren Utrecht 112 m, hoogste kerktoren.
# nl-4: Den Helder marinehaven; sluizen IJmuiden (Noordzeekanaal); veerboten Harlingen naar Terschelling en Vlieland;
#       Philips in Eindhoven (1891); textiel in Twente; Kampen Hanzestad aan de IJssel; Vlissingen aan de vaarweg naar Antwerpen;
#       Dordrecht op het Eiland van Dordrecht; Universiteit Leiden 1575 door Willem van Oranje; Urk vissersdorp, was eiland.
# eu-1: Zwitserland 4 landstalen; Noorwegen olie en gas; Italië vulkanen (Etna, Vesuvius) door botsende platen;
#       Vaticaanstad paus; Duitsland ca. 84 miljoen inwoners; Luxemburg banken; België Nederlands en Frans (en Duits);
#       Portugal ontdekkingsreizen; Rusland in Europa en Azië; Griekenland veel eilanden en zeevaart.
# eu-2: Parijs op het Île de la Cité; Rome gesticht 753 v.Chr. ("Eeuwige Stad"); Berlijnse Muur 1961-1989; Madrid hoofdstad 1561,
#       in het midden; Brussel EU-instellingen; Mozart in Wenen; Akropolis in Athene; Kleine Zeemeermin Kopenhagen; Oslo aan de Oslofjord;
#       Karelsbrug in Praag.
# eu-5: Frankfurt ECB en banken; Dom van Keulen; Essen in het Ruhrgebied (steenkool); Gent aan Schelde en Leie; Luik steenkool en staal;
#       Airbus in Toulouse; wijn rond Bordeaux; katoenfabrieken in Manchester (industriële revolutie); Edinburgh hoofdstad van Schotland;
#       Catalaans in Barcelona; Pompeji bij Napels in het jaar 79.
# w-2: Brazilië Portugese kolonie; India ruim 1,4 miljard inwoners; Australië lang geïsoleerd (buideldieren); Canada: meeste mensen
#       in het zuiden; Suriname Nederlandse kolonie tot 1975; Chinese Muur tegen volken uit het noorden; Mount Everest in Nepal;
#       Indonesië Nederlandse kolonie; Zuid-Afrika drie hoofdsteden (Pretoria, Kaapstad, Bloemfontein); VS land van migranten.
# w-3: Vrijheidsbeeld cadeau van Frankrijk (1886); Witte Huis; Tokio heette Edo; Brasília 1960 in het binnenland; Canberra compromis
#       tussen Sydney en Melbourne; piramides van Gizeh bij Caïro; Verboden Stad in Peking; Ankara 1923 hoofdstad, in het midden;
#       Kaapstad VOC-verversingspost (1652); Jakarta heette Batavia; India onafhankelijk in 1947.
# w-5: Florida "Sunshine State"; Alaska grenst aan Canada; Hawaï vulkaaneilanden; Hollywood (zon); Texas olie; Chicago knooppunt
#       spoor en Grote Meren; Detroit "Motor City"; Las Vegas water uit Lake Mead (Colorado); New Orleans aan de Mississippidelta;
#       Grand Canyon uitgesleten door de Colorado.
W = lambda i, v, a, f1, f2, u: {'id': i, 'v': v, 'a': a, 'f': [f1, f2], 'u': u}

LAGEN = {
    'nl-1-waarom': ('Waarom is het zo?', 'Waarom heeft Zeeland zoveel water? En waarom is Flevoland zo jong?', [
        W('prov:flevoland', 'Flevoland is de jongste provincie. Hoe komt dat?', 'Het land was vroeger zee.', 'Er kwamen pas heel laat wegen.', 'Het land was vroeger één groot bos.',
          'Mensen pompten de zee droog. Sinds 1986 is het een provincie.'),
        W('prov:zeeland', 'Zeeland heeft veel eilanden. Hoe komt dat?', 'Daar komen rivieren in zee.', 'Mensen hebben ze gebouwd.', 'Er was een grote aardbeving.',
          'Drie grote rivieren komen daar in zee. Daartussen liggen eilanden.'),
        W('prov:friesland', 'In Friesland spreken mensen een eigen taal. Welke?', 'Fries', 'Deens', 'Duits',
          'Fries is een eigen taal. Het is de tweede taal van Nederland.'),
        W('prov:limburg', 'In Limburg zijn heuvels. Waar in Limburg?', 'in het zuiden', 'in het noorden', 'langs de zee',
          'In Zuid-Limburg ligt de Vaalserberg. Die is 322 meter hoog.'),
        W('prov:noord-holland', 'Noord-Holland heeft lange stranden. Aan welke zee?', 'de Noordzee', 'de Oostzee', 'de Zwarte Zee',
          'Langs de kust van Noord-Holland liggen duinen. Daarachter ligt het strand.'),
        W('prov:groningen', 'Groningen ligt aan de Waddenzee. In welk deel van het land?', 'in het noorden', 'in het zuiden', 'in het westen',
          'Groningen ligt helemaal boven. Het ligt naast Duitsland.'),
        W('prov:utrecht', 'Utrecht ligt in het midden. Wat is daar handig aan?', 'Je bent snel overal.', 'Het regent er bijna nooit.', 'Er rijden geen auto\u2019s.',
          'Veel wegen en treinen komen in Utrecht samen.'),
        W('prov:gelderland', 'Gelderland is de grootste provincie. Wat ligt erin?', 'de Veluwe', 'de Biesbosch', 'de Waddeneilanden',
          'Gelderland heeft het meeste land. De Veluwe is een groot bos.'),
        W('prov:drenthe', 'In Drenthe staan hunebedden. Wat zijn dat?', 'graven van grote stenen', 'oude kerken van hout', 'hoge dijken van klei',
          'Hunebedden zijn meer dan 5000 jaar oud. Ze zijn van grote stenen uit de ijstijd.'),
        W('prov:zuid-holland', 'In Zuid-Holland werkt de regering. In welke stad?', 'Den Haag', 'Amsterdam', 'Utrecht',
          'De regering werkt in Den Haag. De koning werkt daar ook.'),
    ]),
    'nl-2-waarom': ('Waarom is het zo?', 'Waarom heet Lelystad zo? En wat is er bijzonder aan de Domtoren?', [
        W('plaats:nl:middelburg', 'Middelburg was vroeger een rijke stad. Hoe kwam dat?', 'Er kwamen veel schepen met handel.', 'Er zat goud in de grond.', 'De koning woonde er in een groot paleis.',
          'Schepen brachten specerijen en stoffen mee. Middelburg had een eigen kantoor van de VOC.'),
        W('plaats:nl:lelystad', 'Lelystad is genoemd naar een man. Wat deed hij?', 'Hij maakte het plan voor de Afsluitdijk.', 'Hij was de eerste koning van Nederland.', 'Hij bouwde de eerste trein van Nederland.',
          'Cornelis Lely bedacht hoe de Zuiderzee dicht kon. Zo kwamen er ook polders.'),
        W('plaats:nl:den-haag', 'In Den Haag zit de Tweede Kamer. Wat gebeurt daar?', 'Politici praten over nieuwe wetten.', 'Daar wordt al het geld van Nederland gemaakt.', 'Daar worden alle treinen van het land gebouwd.',
          'In de Tweede Kamer maken politici afspraken voor heel Nederland.'),
        W('plaats:nl:maastricht', 'Waar komt de naam Maastricht vandaan?', 'van een oversteek over de Maas', 'van een koning die Maas heette', 'van een boot die Tricht heette',
          'De Romeinen staken hier de Maas over. Zo\u2019n plek noemden ze Traiectum.'),
        W('plaats:nl:leeuwarden', 'Leeuwarden heet in het Fries Ljouwert. Waarom heeft de stad twee namen?', 'In Friesland spreken ze ook Fries.', 'De stad is twee keer gebouwd.', 'Er liggen twee steden naast elkaar.',
          'Fries is een eigen taal. Veel plaatsen in Friesland hebben ook een Friese naam.'),
        W('plaats:nl:arnhem', 'Bij Arnhem was in 1944 een grote strijd. Waar ging het om?', 'de brug over de Rijn', 'het grote station', 'de haven aan zee',
          'Soldaten wilden de brug veroveren. Nu heet die brug de John Frostbrug.'),
        W('plaats:nl:zwolle', 'Zwolle was vroeger een Hanzestad. Wat deden Hanzesteden samen?', 'Ze handelden met elkaar.', 'Ze voetbalden tegen elkaar.', 'Ze bouwden samen een groot kasteel.',
          'Hanzesteden lagen aan het water. Hun kooplieden handelden over zee en rivieren.'),
        W('plaats:nl:assen', 'In Assen rijden elk jaar snelle motoren. Waar?', 'op het TT-circuit', 'op de snelweg bij Assen', 'door het bos rond de stad',
          'Op het TT-circuit is elk jaar een grote motorrace.'),
        W('plaats:nl:s-hertogenbosch', "In 's-Hertogenbosch staat de Sint-Jan. Wat is dat?", 'een grote kerk', 'een oud kasteel', 'een lange brug',
          'De Sint-Jan is een van de grootste kerken van Nederland.'),
        W('plaats:nl:utrecht', 'In Utrecht staat de Domtoren. Wat is daar bijzonder aan?', 'Het is de hoogste kerktoren van Nederland.', 'Het is de oudste vuurtoren van Nederland.', 'De toren staat midden in het water.',
          'De Domtoren is 112 meter hoog. Je kunt bovenin over de stad kijken.'),
    ]),
    'nl-4-waarom': ('Waarom is het zo?', 'Waarom heeft Den Helder een marinehaven? En waarom werd Eindhoven zo groot?', [
        W('plaats:nl:den-helder', 'Den Helder ligt op de kop van Noord-Holland. Waarom heeft de marine hier een haven?', 'Je bent snel op de Noordzee en de Waddenzee.', 'Hier waait het nooit, dus liggen de schepen stil.', 'Hier is het zeewater het warmst van Nederland.',
          'Vanuit Den Helder varen schepen zo de zee op. Daarom ligt de marinehaven hier al heel lang.'),
        W('plaats:nl:ijmuiden', 'Bij IJmuiden liggen grote sluizen. Waarom?', 'Zo varen schepen van zee naar Amsterdam.', 'Zo blijft het strand droog bij zware storm.', 'Zo kunnen vissers op zee hun vangst tellen.',
          'Achter de sluizen begint het Noordzeekanaal. Dat loopt naar de haven van Amsterdam.'),
        W('plaats:nl:harlingen', 'Vanuit Harlingen vertrekken veerboten. Waarheen?', 'naar Terschelling en Vlieland', 'naar Texel en Ameland', 'naar Engeland en Noorwegen',
          'De boot naar Texel gaat vanuit Den Helder. Naar Ameland vaar je vanuit Holwerd.'),
        W('plaats:nl:eindhoven', 'Eindhoven werd rond 1900 snel groter. Door welk bedrijf?', 'Philips, dat lampen maakte', 'Heineken, dat bier maakte', 'Fokker, dat vliegtuigen maakte',
          'Philips begon in 1891 met gloeilampen. Veel mensen kwamen in Eindhoven werken.'),
        W('plaats:nl:enschede', 'Enschede had vroeger veel fabrieken. Wat maakten die?', 'stoffen van katoen', 'schepen van staal', 'kaas en boter',
          'In Twente stonden veel textielfabrieken. Ze weefden stoffen van katoen.'),
        W('plaats:nl:kampen', 'Kampen ligt aan de IJssel. Waarom was het vroeger een rijke stad?', 'Schepen voeren over de IJssel naar zee.', 'Er werd vroeger veel goud gevonden in de IJssel.', 'De koning woonde er in een paleis.',
          'Kampen was een Hanzestad. Kooplieden handelden met steden aan de Oostzee.'),
        W('plaats:nl:vlissingen', 'Vlissingen ligt aan de Westerschelde. Waar varen de grote schepen langs Vlissingen heen?', 'naar de haven van Antwerpen', 'naar de haven van Rotterdam', 'naar de haven van Amsterdam',
          'Over de Westerschelde varen schepen naar Antwerpen in België.'),
        W('plaats:nl:dordrecht', 'Dordrecht is helemaal omringd door water. Hoe komt dat?', 'Het ligt op een eiland tussen rivieren.', 'Het ligt midden in het IJsselmeer.', 'Om de stad is een diepe gracht gegraven.',
          'Dordrecht ligt op het Eiland van Dordrecht. Om de stad stromen rivieren.'),
        W('plaats:nl:leiden', 'In Leiden staat de oudste universiteit van Nederland. Wie richtte die op in 1575?', 'Willem van Oranje', 'Napoleon', 'Karel de Grote',
          'Willem van Oranje gaf Leiden een universiteit. Dat was een beloning na het beleg van Leiden.'),
        W('plaats:nl:urk', 'Urk was vroeger een eiland in de Zuiderzee. Waarvan leefden de mensen daar?', 'van de visserij', 'van de mijnbouw', 'van de fruitteelt',
          'Op Urk woonden veel vissers. Er is nog steeds een grote vissersvloot.'),
    ]),
    'eu-1-waarom': ('Waarom is het zo?', 'Waarom heeft Zwitserland vier talen? En waarom is Noorwegen zo rijk?', [
        W('land:CHE', 'Zwitserland heeft vier officiële talen. Hoe komt dat?', 'Er wonen groepen met elk een eigen taal.', 'Elke stad moest zelf een taal kiezen.', 'De koning sprak vier talen.',
          'In Zwitserland spreken mensen Duits, Frans, Italiaans of Reto-Romaans. Dat verschilt per streek.'),
        W('land:NOR', 'Noorwegen is een van de rijkste landen van Europa. Waardoor vooral?', 'olie en gas uit de zee', 'goud uit de hoge bergen', 'bananen uit het zuiden',
          'Onder de zeebodem zit veel olie en gas. Noorwegen verkoopt dat aan andere landen.'),
        W('land:ITA', 'In Italië liggen vulkanen, zoals de Etna en de Vesuvius. Hoe komt dat?', 'Daar duwen twee aardplaten tegen elkaar.', 'Het is er in de zomer erg warm.', 'Er wonen heel veel mensen.',
          'Onder Italië schuiven stukken aardkorst. Daardoor komt er hete lava omhoog.'),
        W('land:NLD', 'Nederland heeft veel dijken. Waarom?', 'Veel land ligt onder zeeniveau.', 'Dijken zijn mooi om op te fietsen.', 'Zo houden boeren hun koeien binnen.',
          'Zonder dijken zou een groot deel van Nederland onder water staan.'),
        W('land:VAT', 'Vaticaanstad is het kleinste land van de wereld. Wie is daar de baas?', 'de paus', 'de koning van Italië', 'de burgemeester van Rome',
          'De paus is het hoofd van de katholieke kerk. Hij woont en werkt in Vaticaanstad.'),
        W('land:DEU', 'Duitsland heeft de meeste inwoners van de Europese Unie. Ongeveer hoeveel?', 'ruim 80 miljoen', 'ruim 8 miljoen', 'ruim 800 miljoen',
          'In Duitsland wonen ongeveer 84 miljoen mensen. Dat is bijna vijf keer zoveel als in Nederland.'),
        W('land:GRC', 'Griekenland heeft duizenden eilanden. Wat deden de oude Grieken daarom veel?', 'varen met schepen', 'skiën in de bergen', 'jagen in grote bossen',
          'Met een boot kwam je het snelst bij andere eilanden. Zo werden de Grieken goede zeevaarders.'),
        W('land:LUX', 'Luxemburg is klein, maar heel rijk. Waardoor vooral?', 'Er zijn veel banken en bedrijven.', 'Er wordt veel olie gevonden.', 'Er ligt een grote zeehaven.',
          'Veel banken en bedrijven hebben een kantoor in Luxemburg. Daar werken veel mensen.'),
        W('land:BEL', 'In België spreken mensen verschillende talen. Welke twee zijn het grootst?', 'Nederlands en Frans', 'Engels en Spaans', 'Duits en Italiaans',
          'In Vlaanderen spreken ze Nederlands, in Wallonië Frans. In het oosten spreekt een kleine groep Duits.'),
        W('land:RUS', 'Rusland is het grootste land van de wereld. In hoeveel werelddelen ligt het?', 'in twee: Europa en Azië', 'in één: alleen Europa', 'in drie: Europa, Azië en Amerika',
          'Het Oeralgebergte is de grens tussen Europa en Azië. Rusland ligt aan beide kanten.'),
    ]),
    'eu-2-waarom': ('Waarom is het zo?', 'Waarom ligt Parijs aan de Seine? En waarom heet Rome de Eeuwige Stad?', [
        W('plaats:fr:parijs', 'Parijs begon op een eiland in de Seine. Waarom bouwden mensen daar?', 'Op het eiland waren ze veilig.', 'Op het eiland was het warmer.', 'Op het eiland groeiden druiven.',
          'Water om je heen beschermt tegen vijanden. Het eiland heet nu het Île de la Cité.'),
        W('plaats:it:rome', 'Rome heet de Eeuwige Stad. Waarom?', 'De stad bestaat al bijna 3.000 jaar.', 'Het is er altijd zomer.', 'Niemand mag de stad verlaten.',
          'Volgens het verhaal is Rome gesticht in 753 voor Christus. Er staan nog veel Romeinse gebouwen.'),
        W('plaats:de:berlijn', 'Berlijn was tot 1989 in twee\u00ebn gedeeld. Waardoor?', 'door een muur', 'door een rivier', 'door een gebergte',
          'De Berlijnse Muur stond er van 1961 tot 1989. Toen viel de muur en werd de stad weer één.'),
        W('plaats:es:madrid', 'Madrid ligt midden in Spanje. Waarom werd juist deze stad de hoofdstad?', 'Vanuit het midden bestuur je het hele land.', 'Madrid ligt het dichtst bij de zee.', 'In Madrid valt de meeste regen.',
          'Koning Filips II maakte Madrid in 1561 de hoofdstad. Vanuit het midden was elk deel van Spanje te bereiken.'),
        W('plaats:nl:amsterdam', 'Amsterdam is de hoofdstad van Nederland. Waar werkt de regering?', 'in Den Haag', 'ook in Amsterdam', 'in Rotterdam',
          'Amsterdam is de hoofdstad. De regering en de Tweede Kamer werken in Den Haag.'),
        W('plaats:be:brussel', 'In Brussel staan veel gebouwen van de Europese Unie. Wat gebeurt daar?', 'Landen maken er samen afspraken.', 'Daar wordt chocola gemaakt.', 'Daar wonen alle koningen van Europa.',
          'In Brussel werken de Europese Commissie en het Europees Parlement. Daar maken landen samen regels.'),
        W('plaats:at:wenen', 'Wenen is bekend om muziek. Welke beroemde componist woonde er?', 'Mozart', 'Rembrandt', 'Columbus',
          'Mozart schreef in Wenen veel van zijn muziek. Rembrandt was een schilder, Columbus een ontdekkingsreiziger.'),
        W('plaats:gr:athene', 'Op een heuvel in Athene staat de Akropolis. Wat is dat?', 'oude tempels van de Grieken', 'een nieuw voetbalstadion', 'een hoge vuurtoren',
          'De Grieken bouwden daar meer dan 2.400 jaar geleden tempels. De bekendste is het Parthenon.'),
        W('plaats:no:oslo', 'Oslo ligt aan het water. Aan wat voor water?', 'aan het eind van een fjord', 'op een eiland in de oceaan', 'aan een groot meer in de bergen',
          'Een fjord is een diepe inham van de zee. De Oslofjord is ongeveer 100 kilometer lang.'),
        W('plaats:cz:praag', 'In Praag staat een beroemde oude brug met beelden. Hoe heet die?', 'de Karelsbrug', 'de Erasmusbrug', 'de Tower Bridge',
          'De Karelsbrug gaat over de rivier de Moldau. De Erasmusbrug staat in Rotterdam, Tower Bridge in Londen.'),
    ]),
    'eu-5-waarom': ('Waarom is het zo?', 'Waarom staan er wolkenkrabbers in Frankfurt? En waarom maakt Toulouse vliegtuigen?', [
        W('plaats:de:frankfurt', 'Frankfurt heeft veel wolkenkrabbers. Waarom?', 'Er zitten veel grote banken.', 'Er is weinig ruimte tussen de bergen.', 'Het is de oudste stad van Duitsland.',
          'Frankfurt is de bankenstad van Duitsland. De Europese Centrale Bank bepaalt er zaken over de euro.'),
        W('plaats:de:keulen', 'Keulen ligt aan de Rijn. Welk beroemd gebouw staat er?', 'de Dom, een enorme kerk', 'de Eiffeltoren', 'het Colosseum',
          'Aan de Dom van Keulen is ruim 600 jaar gebouwd. De torens zijn 157 meter hoog.'),
        W('plaats:de:essen', 'Essen ligt in het Ruhrgebied. Waarom kwamen daar veel fabrieken?', 'Er zat veel steenkool in de grond.', 'Er was veel goud in de rivieren.', 'Het was er het warmst van Duitsland.',
          'Met steenkool stookten fabrieken hun ovens. Zo werd het Ruhrgebied een groot industriegebied.'),
        W('plaats:be:gent', 'Gent ligt waar de Schelde en de Leie samenkomen. Waarom werd Gent groot?', 'Over de rivieren kon je handel drijven.', 'Er lag een grote goudmijn vlak bij de stad.', 'Er woonde vroeger de paus.',
          'In de middeleeuwen was Gent een rijke stad. Schepen brachten wol en lakense stoffen.'),
        W('plaats:be:luik', 'Luik ligt aan de Maas. Waarvoor was Luik vroeger bekend?', 'steenkool en staal', 'tulpen en kaas', 'wijn en olijven',
          'Rond Luik zaten kolenmijnen en staalfabrieken. Over de Maas ging het staal naar andere steden.'),
        W('plaats:fr:toulouse', 'In Toulouse worden grote vliegtuigen gebouwd. Van welk bedrijf?', 'Airbus', 'Boeing', 'Fokker',
          'Airbus is een Europees bedrijf. Boeing zit in de Verenigde Staten.'),
        W('plaats:fr:bordeaux', 'Rond Bordeaux liggen veel wijngaarden. Waarom groeien druiven daar goed?', 'Het is er warm en de grond is goed.', 'Het sneeuwt er de hele winter.', 'Er valt in de zomer elke dag heel veel regen.',
          'Druiven hebben zon en warmte nodig. Het zachte klimaat bij de oceaan helpt ook.'),
        W('plaats:gb:manchester', 'In Manchester stonden rond 1800 veel nieuwe fabrieken. Wat maakten die?', 'stoffen van katoen', 'auto\u2019s en vrachtwagens', 'computers en telefoons',
          'In Manchester begon de industriële revolutie. Machines weefden daar katoen tot stof.'),
        W('plaats:es:barcelona', 'In Barcelona spreken veel mensen Catalaans. Waarom?', 'Barcelona ligt in Catalonië, met een eigen taal.', 'Barcelona was vroeger een stad in Frankrijk.', 'Catalaans is de taal van alle Spaanse steden.',
          'Catalonië is een streek in Spanje met een eigen taal. Barcelona is de hoofdstad ervan.'),
        W('plaats:it:napels', 'Vlak bij Napels ligt de vulkaan de Vesuvius. Welke stad werd in het jaar 79 bedolven?', 'Pompeji', 'Venetië', 'Florence',
          'Bij een uitbarsting viel er een dikke laag as op Pompeji. Nu kun je de oude stad bekijken.'),
    ]),
    'w-2-waarom': ('Waarom is het zo?', 'Waarom spreken ze Portugees in Brazilië? En waarom wonen er kangoeroes in Australië?', [
        W('land:BRA', 'In Brazilië spreken mensen Portugees. Waarom?', 'Brazilië was vroeger een kolonie van Portugal.', 'Brazilië ligt in Europa, vlak naast Spanje en Portugal.', 'Portugees is de taal van heel Zuid-Amerika.',
          'Portugal nam Brazilië rond 1500 in bezit. In de meeste andere landen van Zuid-Amerika spreken ze Spaans.'),
        W('land:IND', 'India heeft heel veel inwoners. Hoeveel ongeveer?', 'ruim 1,4 miljard', 'ruim 14 miljoen', 'ruim 140 miljoen',
          'India heeft sinds 2023 de meeste inwoners van de wereld, net iets meer dan China.'),
        W('land:AUS', 'In Australië leven kangoeroes en koala\u2019s. Waarom bijna nergens anders?', 'Australië ligt al heel lang los van andere werelddelen.', 'In andere landen is het te koud voor ze.', 'Ze zijn daar door mensen naartoe gebracht.',
          'Miljoenen jaren lang konden de dieren daar niet weg. Zo ontstonden er dieren die nergens anders leven.'),
        W('land:CAN', 'Canada is heel groot. Toch wonen de meeste mensen vlak bij het zuiden. Waarom?', 'In het noorden is het erg koud.', 'In het zuiden staan meer bergen.', 'In het noorden mag niemand wonen.',
          'Hoe verder naar het noorden, hoe kouder. Daar is veel bos, ijs en toendra.'),
        W('land:SUR', 'In Suriname spreken veel mensen Nederlands. Waarom?', 'Suriname was een kolonie van Nederland.', 'Suriname ligt in Europa, vlak naast Nederland.', 'Nederlands is de taal van heel Zuid-Amerika.',
          'Suriname was tot 1975 een kolonie van Nederland. Daarna werd het een eigen land.'),
        W('land:CHN', 'In China staat een heel lange muur. Waarom is die gebouwd?', 'om vijanden uit het noorden tegen te houden', 'om het water van de grote rivieren tegen te houden', 'om de grens met India op de kaart te tekenen',
          'De Chinese Muur is duizenden kilometers lang. Er is meer dan 2.000 jaar aan gebouwd.'),
        W('land:NPL', 'In Nepal ligt de Mount Everest. Wat is daar bijzonder aan?', 'Het is de hoogste berg van de wereld.', 'Het is de grootste vulkaan van de wereld.', 'Het is de warmste berg van de wereld.',
          'De Mount Everest is bijna 8.850 meter hoog. Hij ligt in de Himalaya, op de grens met China.'),
        W('land:IDN', 'Indonesië was vroeger een kolonie. Van welk land?', 'van Nederland', 'van Spanje', 'van Engeland',
          'Indonesië heette vroeger Nederlands-Indië. In 1945 riep het land zijn onafhankelijkheid uit.'),
        W('land:ZAF', 'Zuid-Afrika is bijzonder. Hoeveel hoofdsteden heeft het?', 'drie', 'twee', 'geen',
          'Pretoria, Kaapstad en Bloemfontein zijn alle drie hoofdstad. Elke stad heeft een eigen taak.'),
        W('land:USA', 'In de Verenigde Staten wonen mensen uit de hele wereld. Hoe komt dat?', 'Veel mensen trokken er vroeger heen voor werk.', 'Iedereen moest er van de koning wonen.', 'Het land ligt precies in het midden van de wereld.',
          'Miljoenen mensen uit Europa, Afrika en Azië kwamen naar Amerika. Velen zochten een beter leven.'),
    ]),
    'w-3-waarom': ('Waarom is het zo?', 'Waarom is Canberra de hoofdstad van Australië? En waarom staan er piramides bij Caïro?', [
        W('plaats:us:new-york', 'In New York staat het Vrijheidsbeeld. Waar komt het vandaan?', 'Het was een cadeau van Frankrijk.', 'Het werd gevonden in de zee.', 'Het werd gemaakt door de eerste president.',
          'Frankrijk gaf het beeld in 1886 als teken van vriendschap. Het staat bij de haven van New York.'),
        W('plaats:us:washington', 'Washington is de hoofdstad van de VS. Wie woont er in het Witte Huis?', 'de president', 'de koning', 'de burgemeester van New York',
          'De Verenigde Staten hebben geen koning. De president woont en werkt in het Witte Huis.'),
        W('plaats:jp:tokio', 'Tokio heette vroeger anders. Hoe?', 'Edo', 'Kioto', 'Osaka',
          'In 1868 kreeg Edo de naam Tokio. Dat betekent: hoofdstad van het oosten.'),
        W('plaats:br:brasilia', 'Brasília werd rond 1960 als nieuwe hoofdstad gebouwd. Waarom midden in het land?', 'Zo gingen er meer mensen in het binnenland wonen.', 'Aan de kust was geen plaats meer voor nieuwe huizen.', 'In het midden is het altijd koel.',
          'Eerst was Rio de Janeiro de hoofdstad. Brazilië wilde dat ook het binnenland zou groeien.'),
        W('plaats:au:canberra', 'De hoofdstad van Australië is Canberra, niet Sydney. Waarom?', 'Sydney en Melbourne wilden allebei hoofdstad worden.', 'Sydney ligt te ver naar het noorden, vlak bij de evenaar.', 'Canberra is de grootste stad van Australië.',
          'Daarom bouwden ze een nieuwe stad tussen Sydney en Melbourne in. Dat werd Canberra.'),
        W('plaats:eg:cairo', 'Bij Caïro staan de piramides van Gizeh. Wat waren dat?', 'graven van farao\u2019s', 'kerken van de Romeinen', 'paleizen van de koningin',
          'De farao\u2019s waren de koningen van het oude Egypte. Ze lieten zich in een piramide begraven.'),
        W('plaats:cn:peking', 'In Peking staat de Verboden Stad. Wat was dat?', 'het paleis van de keizer', 'een stad zonder huizen', 'een groot vliegveld',
          'Gewone mensen mochten er niet in. Daarom heet het de Verboden Stad.'),
        W('plaats:tr:ankara', 'Ankara is de hoofdstad van Turkije, niet Istanbul. Waarom?', 'Ankara ligt meer in het midden van het land.', 'Istanbul ligt niet in Turkije.', 'Ankara is de oudste stad ter wereld.',
          'In 1923 werd Ankara de hoofdstad. Het ligt midden in Turkije en was moeilijk aan te vallen.'),
        W('plaats:za:kaapstad', 'Bij Kaapstad ligt Kaap de Goede Hoop. Waarom was die plek belangrijk voor de VOC?', 'Schepen naar Azië stopten daar voor eten en water.', 'Daar zat goud in de grond.', 'Daar lag de grootste haven van Afrika.',
          'De reis naar Azië duurde maanden. Bij de Kaap haalden de schepen vers eten en water.'),
        W('plaats:in:new-delhi', 'In New Delhi was in 1947 een groot feest. Waarom?', 'India werd onafhankelijk van Groot-Brittannië.', 'New Delhi werd toen de grootste stad.', 'India won toen de wereldbeker.',
          'Daarvoor was India een kolonie van Groot-Brittannië. New Delhi werd de hoofdstad van het nieuwe land.'),
    ]),
    'w-5-waarom': ('Waarom is het zo?', 'Waarom heet Florida de Sunshine State? En hoe is de Grand Canyon ontstaan?', [
        W('regio:us:florida', 'Florida heet de Sunshine State. Waarom?', 'Het is er bijna het hele jaar warm en zonnig.', 'Er staan meer zonnepanelen dan in alle andere staten.', 'Het is er nooit donker.',
          'Florida ligt ver in het zuiden. Veel mensen gaan er in de winter op vakantie.'),
        W('regio:us:alaska', 'Alaska hoort bij de VS, maar ligt er niet aan vast. Welk land ligt ertussen?', 'Canada', 'Mexico', 'Rusland',
          'Alaska grenst aan Canada. Rusland ligt aan de overkant van de Beringstraat.'),
        W('regio:us:hawai', 'Hawaï is een staat van eilanden in de oceaan. Hoe zijn die eilanden ontstaan?', 'door vulkanen op de bodem van de oceaan', 'door zand dat de grote rivieren uit Amerika meebrachten', 'door mensen die er land opspoten in de oceaan',
          'De vulkanen spuwden lava tot boven het water. Op Hawaï zijn sommige vulkanen nog actief.'),
        W('plaats:us:los-angeles', 'In Hollywood bij Los Angeles worden veel films gemaakt. Waarom begon dat daar?', 'Het is er bijna altijd zonnig.', 'Er wonen de meeste mensen.', 'Er is de grootste bioscoop.',
          'Vroeger had je veel zonlicht nodig om te filmen. In Zuid-Californië schijnt de zon bijna elke dag.'),
        W('regio:us:texas', 'Texas is rijk geworden. Waardoor vooral?', 'olie uit de grond', 'goud uit de rivieren', 'rijst uit natte velden',
          'In 1901 vonden ze in Texas veel olie. Nu is Texas nog steeds een grote olieproducent.'),
        W('plaats:us:chicago', 'Chicago ligt aan het Michiganmeer. Waarom werd het een grote stad?', 'Treinen en schepen kwamen er samen.', 'Er zat goud in het meer.', 'Het was de eerste hoofdstad van de VS.',
          'Via de Grote Meren en het spoor kwamen er goederen uit het hele land.'),
        W('plaats:us:detroit', 'Detroit heet Motor City. Waarom?', 'Er werden veel auto\u2019s gebouwd.', 'Er rijden de snelste treinen van Amerika.', 'Er staan de meeste motoren te koop.',
          'Henry Ford bouwde in Detroit auto\u2019s aan de lopende band. Daarna kwamen er meer autofabrieken.'),
        W('plaats:us:las-vegas', 'Las Vegas ligt in de woestijn. Waar komt het water vandaan?', 'uit een groot stuwmeer in de Colorado', 'uit de zee naast de stad', 'uit regen die er elke dag valt',
          'De Hooverdam houdt water van de Colorado tegen. Zo ontstond het Lake Mead.'),
        W('plaats:us:new-orleans', 'New Orleans ligt laag en heeft veel dijken. Waar ligt de stad?', 'bij de monding van de Mississippi', 'hoog in de Rocky Mountains', 'aan de Grote Meren',
          'De Mississippi komt bij New Orleans in de Golf van Mexico. Een groot deel van de stad ligt onder zeeniveau.'),
        W('regio:us:arizona', 'In Arizona ligt de Grand Canyon. Hoe is die ontstaan?', 'Een rivier sleet miljoenen jaren de rotsen uit.', 'Een grote meteoriet sloeg er een diep gat in de grond.', 'Mensen groeven hem uit voor een kanaal.',
          'De rivier de Colorado sleet een kloof uit van meer dan een kilometer diep.'),
    ]),
}
for sid, (_, _, ws) in LAGEN.items():
    assert len(ws) == 10 and len({w['id'] for w in ws}) == 10, sid
    _langst = sum(len(w['a']) > max(len(f) for f in w['f']) for w in ws)
    assert _langst <= 4, (sid, 'goed antwoord te vaak het langst', _langst)


def voeg_toe(lagen, gebied, maak_set):
    """Zet de waaromset achteraan in de juiste laag. gebied = 'nl', 'eu' of 'w'; maak_set(id, naam, ids, uitleg) maakt de set."""
    for sid, (naam, uitleg, ws) in LAGEN.items():
        g, nr = sid.split('-')[0], int(sid.split('-')[1])
        if g != gebied:
            continue
        laag = next(l for l in lagen if l['nr'] == nr)
        laag['sets'].append(dict(maak_set(sid, naam, [w['id'] for w in ws], uitleg), waarom=ws))
