# "Waarom is het zo?" in de lagen die nog geen betekenisvragen hadden (grote ronde 22-12, punt 2.4.4: elke laag minstens 10).
# Zelfde vorm als waarom_nl.py: eerst de plek aanwijzen, dan één meerkeuzevraag (één goed, twee echt fout) met uitleg.
# Leesnorm per set (laagste groep): nl-1 groep 4 (max 8 woorden per zin), nl-2 groep 5 (12), nl-4/eu-1/eu-2 groep 7 (15),
# eu-5/w-2/w-3/w-5 brugklas (20). Per set staat het goede antwoord hooguit 4 van de 10 keer op dezelfde lengterang
# (langst, midden, kortst) en zijn de drie keuzes nooit even lang (assert onderaan). Elke vraag is een echte waarom- of hoe-vraag.
# Feiten (nagekeken 23-12-2026, algemene naslag: Bosatlas, CBS, Wikipedia NL). Herzien vóór 1-1-2028.
# nl-1: Flevoland drooggelegd en op tekentafel ingericht (provincie 1986); Zeeland: delta van Schelde, Maas en Rijn; Fries naast
#       Nederlands officiële taal; Vaalserberg 322 m; bodemdaling/bevingen door gaswinning Groningen; Utrechtse Heuvelrug = stuwwal
#       uit de voorlaatste ijstijd; poldermolens Noord-Holland; Het Loo jachtslot van stadhouder Willem III (1684-1686, Veluwe); hunebedden ca. 5.000 jaar oud, van zwerfkeien; kassen Westland.
# nl-2: Middelburg handelsstad (VOC-kamer Zeeland); Lelystad naar ir. Cornelis Lely; Tweede Kamer in Den Haag; Maastricht van
#       Latijn Traiectum ad Mosam; Leeuwarden ontstaan op terpen; Slag om Arnhem 1944 (John Frostbrug); Zwolle Hanzestad;
#       Haarlem op een strandwal; 's-Hertogenbosch vesting met moerassen (beleg 1629); Domtoren 112 m, hoogste kerktoren.
# nl-4: Den Helder marinehaven; sluizen IJmuiden (Noordzeekanaal); veerboten Harlingen naar Terschelling en Vlieland;
#       Philips in Eindhoven (1891); textiel in Twente; Zaanse industriemolens (houtzagen, olie, verf); loodsen op de Westerschelde; Westerschelde vaarweg naar Antwerpen;
#       Eiland van Dordrecht; Universiteit Leiden 1575, na het beleg van 1574; Urk vissersdorp, was eiland.
# eu-1: Zwitserland 4 landstalen; Noorwegen olie en gas; Italië vulkanen door botsende platen; Vaticaanstad paus;
#       Rijn, Elbe en Weser stromen naar de Noordzee; Luxemburg banken; Liège (Ndl. Luik) in Wallonië, Franstalig;
#       Rusland 11 tijdzones, ca. 9.000 km breed; Griekenland eilanden en zeevaart.
# eu-2: Parijs op het Île de la Cité; Rome 753 v.Chr., "Eeuwige Stad" (Romeins idee: de stad blijft altijd); Berlijnse Muur
#       1961-1989 tegen de vlucht naar het westen; Madrid hoofdstad 1561; grachtengordel Amsterdam 17e eeuw (handel, pakhuizen);
#       Brussel EU; Weens hof en componisten (Mozart, Beethoven); Akropolis; Oslofjord; Karelsbrug tot 1841 enige brug in Praag.
# eu-5: Frankfurt ECB; reliekschrijn Drie Koningen in Keulen sinds 1164; Essen/Ruhrgebied steenkool; Gent aan Schelde en Leie;
#       Genève: VN-kantoor, Zwitserland neutraal; Airbus Europees samenwerkingsverband; wijn Bordeaux; Manchester
#       vroege katoenstad (steenkool, haven Liverpool); Catalaans; vruchtbare vulkaangrond rond de Vesuvius, Pompeji 79.
# w-2: Brazilië Portugese kolonie; moesson in India (rijstbouw); Australië lang geïsoleerd; Canada: meeste mensen in het zuiden;
#       Suriname hoorde tot 1975 bij het Koninkrijk; Chinese Muur; Mount Everest; Indonesië op de evenaar;
#       Japan: eilanden, veel visserij; binnenland Suriname regenwoud, rivieren als wegen; Verenigde Staten land van migranten.
# w-3: Vrijheidsbeeld cadeau van Frankrijk (1886); onafhankelijkheid VS 1776; aardbevingsbestendige torens Tokio;
#       Brasilia 1960; Canberra compromis; piramides van Gizeh; Verboden Stad; Ankara 1923 (Istanbul 1918-1923 bezet); Kaap verversingspost (1652);
#       India onafhankelijk in 1947.
# w-5: Florida "Sunshine State"; Alaska poolzomer (middernachtzon in het noorden); Hawaï vulkaaneilanden; Hollywood
#       (zon, veel landschappen); Texas olie (1901); Chicago spoor en Grote Meren; Detroit autostad; Las Vegas water uit
#       Lake Mead; New Orleans grotendeels onder zeeniveau, Katrina 2005; Grand Canyon uitgesleten door de Colorado.
W = lambda i, v, a, f1, f2, u: {'id': i, 'v': v, 'a': a, 'f': [f1, f2], 'u': u}

LAGEN = {
    'nl-1-waarom': ('Waarom is het zo?', 'Waarom heeft Zeeland zoveel eilanden? Waarom zijn de wegen in Flevoland recht?', [
        W('prov:flevoland', 'Waarom zijn de wegen in Flevoland zo recht?', 'Het nieuwe land is eerst getekend.', 'Er waait daar veel wind.', 'Auto\u2019s mogen daar nooit een bocht maken.',
          'Flevoland was eerst zee. Mensen tekenden de wegen met een liniaal.'),
        W('prov:zeeland', 'Zeeland heeft veel eilanden. Hoe komt dat?', 'Daar komen rivieren in zee.', 'Een grote vulkaan maakte ze.', 'Er was ooit een heel grote aardbeving.',
          'In Zeeland komen rivieren in zee. Het water sneed het land in stukken.'),
        W('prov:friesland', 'In Friesland staan borden in twee talen. Waarom?', 'Mensen spreken er Fries en Nederlands.', 'De borden zijn voor toeristen.', 'Het land hoort ook bij Duitsland.',
          'Fries is naast Nederlands een officiële taal.'),
        W('prov:limburg', 'In Limburg zijn heuvels. Waar in Limburg?', 'in het zuiden', 'in het noorden', 'langs de zee',
          'In Zuid-Limburg ligt de Vaalserberg. Die is 322 meter hoog.'),
        W('prov:noord-holland', 'In Noord-Holland staan veel oude molens. Waarom?', 'Ze pompten het water uit de polders.', 'Ze maakten stroom voor de lampen.', 'Ze bliezen de wolken weg.',
          'Een polder ligt laag. Molens maalden het water weg. Zo bleef het land droog.'),
        W('prov:groningen', 'In Groningen beeft de grond soms. Hoe komt dat?', 'Er is gas uit de grond gehaald.', 'Er rijden te veel zware treinen.', 'Er liggen vulkanen onder de stad.',
          'Onder Groningen zat veel aardgas. Door het oppompen zakt de grond. Daardoor beeft hij soms.'),
        W('prov:utrecht', 'In Utrecht ligt een lange rij heuvels. Hoe is die ontstaan?', 'Het ijs duwde het zand omhoog.', 'Mensen hebben het zand opgeschept.', 'De zee spoelde zand aan.',
          'Lang geleden lag hier dik ijs. Dat ijs duwde zand op tot heuvels.'),
        W('prov:gelderland', 'In Gelderland staat paleis Het Loo. Waarom bouwde een prins het daar?', 'Hij jaagde graag in de bossen.', 'Daar was het altijd zomer.', 'Daar woonde de rest van zijn familie.',
          'Prins Willem de Derde jaagde graag. Op de Veluwe was veel wild.'),
        W('prov:drenthe', 'In Drenthe staan hunebedden. Wat zijn dat?', 'graven van grote stenen', 'oude kerken van hout', 'dijken van klei',
          'Hunebedden zijn meer dan 5.000 jaar oud. Ze zijn van grote stenen uit de ijstijd.'),
        W('prov:zuid-holland', 'In Zuid-Holland staan heel veel kassen. Waarom?', 'In een kas groeit groente het hele jaar.', 'Kassen houden de zee tegen.', 'In de kassen wonen de boeren.',
          'Een kas is van glas. Binnen is het warm en licht. Zo groeien tomaten ook in de winter.'),
    ]),
    'nl-2-waarom': ('Waarom is het zo?', 'Waarom heet Lelystad zo? En waarom ligt Leeuwarden op terpen?', [
        W('plaats:nl:middelburg', 'Middelburg was vroeger een rijke stad. Hoe kwam dat?', 'Er kwamen veel schepen met handel.', 'Er zat goud in de grond.', 'De koning woonde er in een groot paleis.',
          'Schepen brachten specerijen en stoffen mee. Middelburg was een belangrijke handelsstad.'),
        W('plaats:nl:lelystad', 'Lelystad is genoemd naar een man. Wat deed hij?', 'Hij maakte het plan voor de Afsluitdijk.', 'Hij was de eerste koning van Nederland.', 'Hij bouwde de eerste trein van Nederland.',
          'Cornelis Lely bedacht hoe de Zuiderzee dicht kon. Zo kwamen er ook polders.'),
        W('plaats:nl:den-haag', 'In Den Haag zit de Tweede Kamer. Wat gebeurt daar?', 'Politici praten over nieuwe wetten.', 'Daar wordt al het geld van Nederland gemaakt.', 'Daar worden alle treinen van het land gebouwd.',
          'In de Tweede Kamer maken politici afspraken voor heel Nederland.'),
        W('plaats:nl:maastricht', 'Waar komt de naam Maastricht vandaan?', 'van een oversteek over de Maas', 'van een oude koning die Maas heette', 'van een vis uit de Maas',
          'De Romeinen staken hier de Maas over. Zo\u2019n plek noemden ze Traiectum.'),
        W('plaats:nl:leeuwarden', 'Leeuwarden is gebouwd op terpen. Waarom maakten mensen die?', 'Zo bleven ze droog bij hoog water.', 'Zo konden ze verder over zee kijken.', 'Zo was het er in de winter veel warmer.',
          'Terpen zijn heuvels die mensen zelf opwierpen. Vroeger kwam de zee vaak over het land.'),
        W('plaats:nl:arnhem', 'Bij Arnhem was in 1944 een grote strijd. Waar ging het om?', 'de brug over de Rijn', 'het grote station', 'de haven aan zee',
          'Soldaten wilden de brug veroveren. Nu heet die brug de John Frostbrug.'),
        W('plaats:nl:zwolle', 'Zwolle was vroeger een Hanzestad. Wat deden Hanzesteden samen?', 'Ze handelden met elkaar.', 'Ze voetbalden tegen elkaar.', 'Ze bouwden samen een groot kasteel.',
          'Hanzesteden lagen aan het water. Hun kooplieden handelden over zee en rivieren.'),
        W('plaats:nl:haarlem', 'Haarlem ligt vlak achter de duinen. Waarom bouwden mensen daar een stad?', 'Op de rug van zand bleef het droog.', 'Daar lag toen de grootste haven van het land.', 'Daar was het in de winter warm.',
          'Haarlem ligt op een oude strandwal. Dat is een rug van zand, hoger dan het natte land eromheen.'),
        W('plaats:nl:s-hertogenbosch', "Om 's-Hertogenbosch lagen vroeger muren en moerassen. Waarom?", 'Zo kon geen vijand de stad innemen.', 'Zo bleef de stad koel in de zomer.', 'Zo konden boeren er vissen.',
          'Door het natte land eromheen was de stad moeilijk aan te vallen.'),
        W('plaats:nl:utrecht', 'In Utrecht staat de Domtoren. Wat is daar bijzonder aan?', 'Het is de hoogste kerktoren van Nederland.', 'Het is de oudste vuurtoren van Nederland.', 'De toren staat midden in het water.',
          'De Domtoren is 112 meter hoog. Je kunt bovenin over de stad kijken.'),
    ]),
    'nl-4-waarom': ('Waarom is het zo?', 'Waarom heeft Den Helder een marinehaven? En waarom werd Eindhoven zo groot?', [
        W('plaats:nl:den-helder', 'Den Helder ligt op de kop van Noord-Holland. Waarom heeft de marine hier een haven?', 'Je bent snel op de Noordzee en de Waddenzee.', 'Hier waait het nooit, dus liggen de schepen stil.', 'Hier is het zeewater het warmst van Nederland.',
          'Vanuit Den Helder varen schepen zo de zee op. Daarom ligt de marinehaven hier al heel lang.'),
        W('plaats:nl:ijmuiden', 'Bij IJmuiden liggen grote sluizen. Waarom?', 'Zo varen schepen van zee naar Amsterdam.', 'Zo blijft het strand droog bij zware storm.', 'Zo tellen vissers hun vangst.',
          'Achter de sluizen begint het Noordzeekanaal. Dat loopt naar de haven van Amsterdam.'),
        W('plaats:nl:harlingen', 'Waarom vertrekken de boten naar Terschelling en Vlieland vanuit Harlingen?', 'Vanuit Harlingen is de oversteek naar die eilanden kort.', 'In Harlingen is het zeewater het warmst.', 'Alleen in Harlingen mogen boten de zee op.',
          'Harlingen ligt dicht bij die eilanden. De boot naar Texel gaat vanuit Den Helder.'),
        W('plaats:nl:eindhoven', 'Eindhoven werd rond 1900 snel groter. Door welk bedrijf?', 'Philips, dat lampen maakte', 'Heineken, dat bier maakte', 'Fokker, dat vliegtuigen maakte',
          'Philips begon in 1891 met gloeilampen. Veel mensen kwamen in Eindhoven werken.'),
        W('plaats:nl:enschede', 'Enschede had vroeger veel fabrieken. Wat maakten die?', 'stoffen van katoen', 'schepen van staal', 'kaas en boter',
          'In Twente stonden veel textielfabrieken. Ze weefden stoffen van katoen.'),
        W('plaats:nl:zaandam', 'Langs de Zaan stonden vroeger honderden molens. Waarom?', 'Ze zaagden hout en maalden met windkracht.', 'Ze maakten stroom voor de fabrieken.', 'Ze hielden de wind uit de stad tegen.',
          'Met windkracht zaagden de molens hout voor schepen. Andere molens maakten olie of verf.'),
        W('plaats:nl:vlissingen', 'Bij Vlissingen stappen loodsen aan boord van grote schepen. Waarom?', 'Zij kennen de lastige vaargeul op de Westerschelde.', 'Zij controleren of iedereen aan boord een paspoort heeft.', 'Zij brengen vers eten voor de reis.',
          'De Westerschelde heeft zandbanken en sterke stroming. Een loods helpt het schip veilig naar de haven.'),
        W('plaats:nl:dordrecht', 'Dordrecht is helemaal omringd door water. Hoe komt dat?', 'Het ligt op een eiland tussen rivieren.', 'Het ligt midden in het IJsselmeer.', 'Er is een gracht om de stad.',
          'Dordrecht ligt op het Eiland van Dordrecht. Om de stad stromen rivieren.'),
        W('plaats:nl:leiden', 'Waarom kreeg Leiden in 1575 een universiteit?', 'als beloning na het beleg', 'omdat Leiden toen de grootste stad was', 'omdat de koning van Spanje er woonde',
          'In 1574 hielden de Leidenaren een lang beleg vol. Willem van Oranje gaf de stad daarna een universiteit.'),
        W('plaats:nl:urk', 'Urk was vroeger een eiland in de Zuiderzee. Waarvan leefden de mensen daar?', 'van de visserij', 'van de kolenmijnen', 'van de fruitteelt',
          'Op Urk woonden veel vissers. Er is nog steeds een grote vissersvloot.'),
    ]),
    'eu-1-waarom': ('Waarom is het zo?', 'Waarom heeft Zwitserland vier talen? En waarom is Noorwegen zo rijk?', [
        W('land:CHE', 'Zwitserland heeft vier officiële talen. Hoe komt dat?', 'Er wonen groepen met elk een eigen taal.', 'Elke stad moest zelf een taal kiezen.', 'De koning sprak vier talen.',
          'In Zwitserland spreken mensen Duits, Frans, Italiaans of Reto-Romaans. Dat verschilt per streek.'),
        W('land:NOR', 'Noorwegen is een van de rijkste landen van Europa. Waardoor vooral?', 'olie en gas uit de zee', 'goud uit de hoge bergen', 'bananen uit de warme landen',
          'Onder de zeebodem zit veel olie en gas. Noorwegen verkoopt dat aan andere landen.'),
        W('land:ITA', 'In Italië liggen vulkanen, zoals de Etna en de Vesuvius. Hoe komt dat?', 'Daar duwen twee aardplaten tegen elkaar.', 'Het is er in de zomer erg warm.', 'Er wonen heel veel mensen.',
          'Onder Italië schuiven stukken aardkorst. Daardoor komt er hete lava omhoog.'),
        W('land:NLD', 'Nederland heeft veel dijken. Waarom?', 'Veel land ligt onder zeeniveau.', 'Dijken zijn mooi om op te fietsen.', 'Zo houden boeren hun koeien binnen.',
          'Zonder dijken zou een groot deel van Nederland onder water staan.'),
        W('land:VAT', 'Vaticaanstad is het kleinste land van de wereld. Wie is daar de baas?', 'de paus', 'de koning van Italië', 'de burgemeester van Rome',
          'De paus is het hoofd van de katholieke kerk. Hij woont en werkt in Vaticaanstad.'),
        W('land:DEU', 'In Duitsland stromen de meeste rivieren naar het noorden. Waarom?', 'Het zuiden is hoog en het noorden laag.', 'In het noorden regent het meer.', 'De wind blaast het water naar het noorden.',
          'Water stroomt van hoog naar laag. De Rijn, de Elbe en de Weser stromen naar de Noordzee.'),
        W('land:GRC', 'Griekenland heeft duizenden eilanden. Wat deden de oude Grieken daarom veel?', 'varen met schepen', 'bergbeklimmen', 'jagen in grote bossen',
          'Met een boot kwam je het snelst bij andere eilanden. Zo werden de Grieken goede zeevaarders.'),
        W('land:LUX', 'Luxemburg is klein, maar heel rijk. Waardoor vooral?', 'Er zijn veel banken en bedrijven.', 'Er wordt veel olie gevonden.', 'Er ligt een grote zeehaven aan de oceaan.',
          'Veel banken en bedrijven hebben een kantoor in Luxemburg. Daar werken veel mensen.'),
        W('plaats:be:luik', 'In de stad Luik zelf staat op de borden Liège. Waarom?', 'In Luik spreken de mensen Frans.', 'De stad is twee keer gebouwd.', 'Liège is een oude naam uit Italië.',
          'Luik ligt in Wallonië, waar de mensen Frans spreken. Liège is de echte naam. Luik is de Nederlandse naam ervoor.'),
        W('land:RUS', 'Rusland heeft elf tijdzones. Waarom zoveel?', 'Het land is van west naar oost heel breed.', 'In Rusland draait de aarde sneller.', 'Elke stad kiest zelf de tijd.',
          'Rusland is ongeveer 9.000 kilometer breed. Als het in het oosten ochtend is, is het in Moskou nog avond.'),
    ]),
    'eu-2-waarom': ('Waarom is het zo?', 'Waarom ligt Parijs aan de Seine? En waarom heet Rome de Eeuwige Stad?', [
        W('plaats:fr:parijs', 'Parijs begon op een eiland in de Seine. Waarom bouwden mensen daar?', 'Op het eiland waren ze veilig.', 'Op het eiland was het warmer.', 'Op het eiland groeiden druiven.',
          'Water om je heen beschermt tegen vijanden. Het eiland heet nu het Île de la Cité.'),
        W('plaats:it:rome', 'Rome heet de Eeuwige Stad. Waarom?', 'De Romeinen dachten dat de stad altijd zou blijven.', 'Iedereen in Rome wordt meer dan honderd jaar oud, ook nu nog.', 'De paus wil dat de stad nooit groter of kleiner wordt.',
          'Volgens het verhaal is Rome gesticht in 753 voor Christus. Er staan nog veel Romeinse gebouwen.'),
        W('plaats:de:berlijn', 'Van 1961 tot 1989 stond er een muur dwars door Berlijn. Waarom?', 'Zo konden mensen niet naar het westen vluchten.', 'Zo bleef het water van de rivier netjes in de stad.', 'Zo hoefden auto\u2019s niet meer door de drukke binnenstad.',
          'Veel Oost-Duitsers vluchtten naar West-Berlijn. In 1989 viel de muur en werd de stad weer één.'),
        W('plaats:es:madrid', 'Madrid ligt midden in Spanje. Waarom werd juist deze stad de hoofdstad?', 'Vanuit het midden bestuur je het hele land.', 'Madrid ligt het dichtst bij de zee.', 'In Madrid valt de meeste regen.',
          'Koning Filips de Tweede maakte Madrid in 1561 de hoofdstad. Vanuit het midden was elk deel van Spanje te bereiken.'),
        W('plaats:nl:amsterdam', 'Amsterdam heeft heel veel grachten. Waarom zijn die gegraven?', 'Zo kwamen boten met goederen tot bij de huizen.', 'Zo konden mensen in de zomer zwemmen.', 'Zo was de stad mooier op de kaart.',
          'In de Gouden Eeuw was Amsterdam een grote handelsstad. Over de grachten gingen goederen naar de pakhuizen.'),
        W('plaats:be:brussel', 'In Brussel staan veel gebouwen van de Europese Unie. Wat gebeurt daar?', 'Landen maken er samen afspraken.', 'Daar wordt chocola gemaakt.', 'Daar wonen alle koningen van Europa.',
          'In Brussel werken de Europese Commissie en het Europees Parlement. Daar maken landen samen regels.'),
        W('plaats:at:wenen', 'Rond 1800 woonden veel componisten in Wenen. Waarom?', 'Het rijke hof van de keizer betaalde voor muziek.', 'In Wenen kreeg iedereen die muziek maakte een gratis piano.', 'In Wenen was muziek maken verplicht.',
          'Wenen was de stad van de keizer. Rijke mensen betaalden componisten als Mozart en Beethoven.'),
        W('plaats:gr:athene', 'Op een heuvel in Athene staat de Akropolis. Wat is dat?', 'oude tempels van de Grieken', 'een nieuw voetbalstadion', 'een hoge vuurtoren',
          'De Grieken bouwden daar meer dan 2.400 jaar geleden tempels. De bekendste is het Parthenon.'),
        W('plaats:no:oslo', 'Oslo ligt aan het water. Aan wat voor water?', 'aan het eind van een fjord', 'op een klein eiland midden in de oceaan', 'aan een groot meer in de bergen',
          'Een fjord is een diepe inham van de zee. De Oslofjord is ongeveer 100 kilometer lang.'),
        W('plaats:cz:praag', 'In Praag staat de Karelsbrug. Waarom was die brug vroeger zo belangrijk?', 'Het was lang de enige brug in de stad.', 'Er reden de eerste treinen overheen.', 'Op de brug stond het paleis van de koning.',
          'Ruim 400 jaar was de Karelsbrug de enige brug over de Moldau in Praag. Alle handel moest eroverheen.'),
    ]),
    'eu-5-waarom': ('Waarom is het zo?', 'Waarom staan er wolkenkrabbers in Frankfurt? En waarom werken landen samen aan Airbus?', [
        W('plaats:de:frankfurt', 'Frankfurt heeft veel wolkenkrabbers. Waarom?', 'Er zitten veel grote banken.', 'Er is weinig ruimte tussen de bergen.', 'Het is de oudste stad van Duitsland.',
          'Frankfurt is de bankenstad van Duitsland. De Europese Centrale Bank bepaalt er zaken over de euro.'),
        W('plaats:de:keulen', 'Waarom kwamen er vroeger zoveel pelgrims naar de Dom van Keulen?', 'Daar bewaren ze resten van de Drie Koningen.', 'Daar was de grootste klok van de wereld.', 'Daar woonde de keizer.',
          'In 1164 kwamen de resten van de Drie Koningen naar Keulen. Voor al die pelgrims bouwden ze een enorme kerk.'),
        W('plaats:de:essen', 'Essen ligt in het Ruhrgebied. Waarom kwamen daar veel fabrieken?', 'Er zat veel steenkool in de grond.', 'Er was veel goud in de rivieren.', 'Het was er het warmst van Duitsland.',
          'Met steenkool stookten fabrieken hun ovens. Zo werd het Ruhrgebied een groot industriegebied.'),
        W('plaats:be:gent', 'Gent ligt waar de Schelde en de Leie samenkomen. Waarom werd Gent groot?', 'Over de rivieren kon je handel drijven.', 'Er lag een grote goudmijn vlak bij de stad.', 'Er woonde vroeger de paus van Rome met zijn hof.',
          'In de middeleeuwen was Gent een rijke stad. Schepen brachten wol. In Gent weefden ze daar laken van.'),
        W('plaats:ch:geneve', 'In Genève zitten veel organisaties waar landen samen praten, zoals een groot kantoor van de Verenigde Naties. Waarom juist in Zwitserland?', 'Zwitserland kiest in een oorlog geen kant.', 'Zwitserland is het grootste land van Europa.', 'In Zwitserland spreekt iedereen Engels.',
          'Zwitserland is neutraal. Daarom voelen landen zich er veilig om samen te praten.'),
        W('plaats:fr:toulouse', 'Een Airbus uit Toulouse heeft onderdelen uit Frankrijk, Duitsland, Spanje en Groot-Brittannië. Waarom werken die landen samen?', 'Alleen samen konden ze op tegen Boeing uit Amerika.', 'Geen enkel land in Europa heeft genoeg ijzer.', 'Vliegtuigen mogen alleen door vier landen gebouwd worden.',
          'Een groot vliegtuig maken kost heel veel geld. Samen werden de Europese landen sterk genoeg om Boeing bij te houden.'),
        W('plaats:fr:bordeaux', 'Rond Bordeaux liggen veel wijngaarden. Waarom groeien druiven daar goed?', 'Het is er warm en de grond is goed.', 'Het sneeuwt er de hele winter.', 'Er valt in de zomer elke dag heel veel regen.',
          'Druiven hebben zon en warmte nodig. Het zachte klimaat bij de oceaan helpt ook.'),
        W('plaats:gb:manchester', 'Waarom kwamen er rond 1800 zoveel katoenfabrieken in Manchester?', 'Per schip kwam er via een haven katoen uit Amerika.', 'Op de velden rond de stad groeide veel katoen.', 'Er woonden de rijkste mensen van de wereld.',
          'Manchester was een van de eerste fabriekssteden van de wereld. Het katoen kwam per schip via de haven van Liverpool.'),
        W('plaats:es:barcelona', 'In Barcelona spreken veel mensen Catalaans. Waarom?', 'Barcelona ligt in Catalonië, met een eigen taal.', 'Barcelona was vroeger een stad in Frankrijk.', 'Catalaans is de taal van alle Spaanse steden.',
          'Catalonië is een streek in Spanje met een eigen taal. Barcelona is de hoofdstad ervan.'),
        W('plaats:it:napels', 'Rond de vulkaan de Vesuvius bij Napels wonen veel mensen. Waarom, al is het gevaarlijk?', 'De grond van vulkaanas is erg vruchtbaar.', 'Een vulkaan houdt de winter buiten de stad.', 'Nergens anders in Italië mag je een huis bouwen.',
          'Vulkaanas maakt de grond rijk. Daar groeien druiven, tomaten en citroenen goed. In het jaar 79 begroef de Vesuvius de stad Pompeji.'),
    ]),
    'w-2-waarom': ('Waarom is het zo?', 'Waarom spreken ze Portugees in Brazilië? En waarom wonen er kangoeroes in Australië?', [
        W('land:BRA', 'In Brazilië spreken mensen Portugees. Waarom?', 'Brazilië was vroeger een kolonie van Portugal.', 'Brazilië ligt in Europa, vlak naast Spanje en Portugal.', 'Portugees is de taal van heel Zuid-Amerika.',
          'Portugal nam Brazilië rond 1500 in bezit. In de meeste andere landen van Zuid-Amerika spreken ze Spaans.'),
        W('land:IND', 'In India valt in de zomer heel veel regen, de moesson. Waarom is die regen zo belangrijk?', 'Boeren hebben het water nodig voor hun rijst.', 'De regen maakt de straten schoon.', 'Zonder regen gaan de scholen niet open.',
          'Rijst groeit in natte velden. Valt de moesson tegen, dan is er minder eten.'),
        W('land:AUS', 'In Australië leven kangoeroes en koala\u2019s. Waarom bijna nergens anders?', 'Australië ligt al heel lang los van andere werelddelen.', 'In andere landen is het te koud voor ze.', 'Ze zijn daar door mensen naartoe gebracht.',
          'Miljoenen jaren lang konden de dieren daar niet weg. Zo ontstonden er dieren die nergens anders leven.'),
        W('land:CAN', 'Canada is heel groot. Toch wonen de meeste mensen vlak bij het zuiden. Waarom?', 'In het noorden is het erg koud.', 'In het zuiden staan meer bergen.', 'In het noorden mag niemand wonen.',
          'Hoe verder naar het noorden, hoe kouder. Daar is veel bos, ijs en toendra.'),
        W('land:SUR', 'In het binnenland van Suriname zijn bijna geen wegen. Waarom?', 'Het is bijna helemaal dicht regenwoud.', 'Er wonen daar helemaal geen mensen.', 'De grond is te hard om in te graven.',
          'Door het dichte regenwoud is een weg aanleggen heel lastig. Mensen reizen daar met een boot over de rivieren.'),
        W('land:CHN', 'In China staat een heel lange muur. Waarom is die gebouwd?', 'om vijanden uit het noorden tegen te houden', 'om het water van de grote rivieren tegen te houden', 'om de grens met India op de kaart te tekenen',
          'De Chinese Muur is duizenden kilometers lang. Er is meer dan 2.000 jaar aan gebouwd.'),
        W('land:NPL', 'In Nepal ligt de Mount Everest. Wat is daar bijzonder aan?', 'Het is de hoogste berg van de hele wereld.', 'Het is de grootste vulkaan van de wereld.', 'Het is de warmste berg van de wereld.',
          'De Mount Everest is bijna 8.850 meter hoog. Hij ligt in de Himalaya, op de grens met China.'),
        W('land:IDN', 'In Indonesië is het het hele jaar warm. Hoe komt dat?', 'Het land ligt op de evenaar.', 'Er liggen veel vulkanen.', 'Het zeewater is er altijd kokend heet.',
          'Bij de evenaar staat de zon het hele jaar hoog. Daarom is het er altijd warm.'),
        W('land:JPN', 'In Japan eten mensen heel veel vis. Waarom?', 'Japan bestaat uit eilanden met overal zee.', 'In Japan groeit geen gras voor koeien.', 'Vis is het enige eten dat in Japan te koop is.',
          'Bijna niemand in Japan woont ver van de zee. Vissers vangen er al eeuwen veel vis.'),
        W('land:USA', 'In de Verenigde Staten wonen mensen uit de hele wereld. Hoe komt dat?', 'Veel mensen trokken er vroeger heen voor werk.', 'Iedereen moest er van de koning wonen.', 'Het land ligt precies in het midden van de wereld.',
          'Miljoenen mensen uit Europa, Azië en Latijns-Amerika kwamen naar de Verenigde Staten. Velen zochten werk of een beter leven.'),
    ]),
    'w-3-waarom': ('Waarom is het zo?', 'Waarom is Canberra de hoofdstad van Australië? En waarom staan er piramides bij Caïro?', [
        W('plaats:us:new-york', 'In New York staat het Vrijheidsbeeld. Waar komt het vandaan?', 'Het was een cadeau van Frankrijk.', 'Het werd gevonden in de zee.', 'Het werd gemaakt door de eerste president.',
          'Frankrijk gaf het beeld in 1886 als teken van vriendschap. Het staat bij de haven van New York.'),
        W('plaats:us:washington', 'In Washington woont de president. Waarom hebben de Verenigde Staten geen koning?', 'Het land maakte zich los van de Britse koning.', 'Er was nooit iemand rijk genoeg om koning te worden.', 'De koning van het land woont al heel lang in New York.',
          'In 1776 maakten de Verenigde Staten zich los van Groot-Brittannië. Sindsdien kiezen ze een president.'),
        W('plaats:jp:tokio', 'In Japan zijn veel aardbevingen. Waarom zijn de hoge torens in Tokio toch veilig?', 'Ze kunnen meebuigen zonder te breken.', 'Ze staan op een dikke laag ijs.', 'Ze zijn helemaal van dun glas gemaakt.',
          'In Tokio schudt de grond vaak. Hoge torens kunnen een beetje heen en weer bewegen zonder te breken.'),
        W('plaats:br:brasilia', 'Brasilia werd rond 1960 als nieuwe hoofdstad gebouwd. Waarom midden in het land?', 'Zo gingen er meer mensen in het binnenland wonen.', 'Aan de kust was geen plaats meer voor nieuwe huizen.', 'In het midden is het altijd koel.',
          'Eerst was Rio de Janeiro de hoofdstad. Brazilië wilde dat ook het binnenland zou groeien.'),
        W('plaats:au:canberra', 'De hoofdstad van Australië is Canberra, niet Sydney. Waarom?', 'Sydney en Melbourne wilden allebei hoofdstad worden.', 'Sydney ligt te ver naar het noorden, vlak bij de evenaar.', 'Canberra is de grootste stad van Australië.',
          'Daarom bouwden ze een nieuwe stad tussen Sydney en Melbourne in. Dat werd Canberra.'),
        W('plaats:eg:cairo', 'Bij Caïro staan de piramides van Gizeh. Wat waren dat?', 'graven van farao\u2019s', 'kerken van de Romeinen', 'paleizen van de koningin',
          'De farao\u2019s waren de koningen van het oude Egypte. Ze lieten zich in een piramide begraven.'),
        W('plaats:cn:peking', 'In Peking staat de Verboden Stad. Wat was dat?', 'het paleis van de keizer', 'een stad zonder huizen', 'een groot vliegveld',
          'Gewone mensen mochten er niet in. Daarom heet het de Verboden Stad.'),
        W('plaats:tr:ankara', 'Turkije koos in 1923 Ankara als hoofdstad. Waarom niet Istanbul?', 'Ankara was moeilijker aan te vallen dan Istanbul.', 'Istanbul ligt niet in Turkije.', 'Ankara is de oudste stad ter wereld.',
          'Istanbul ligt aan zee en was na de oorlog bezet. Ankara ligt ver landinwaarts.'),
        W('plaats:za:kaapstad', 'Bij Kaapstad ligt Kaap de Goede Hoop. Waarom stopten Nederlandse handelsschepen daar vroeger?', 'Op weg naar Azië haalden ze daar eten en water.', 'Daar zat in die tijd heel veel goud in de grond.', 'Daar lag toen de allergrootste haven van heel Afrika.',
          'De reis naar Azië duurde maanden. Bij de Kaap haalden de schepen vers eten en water.'),
        W('plaats:in:new-delhi', 'In New Delhi was in 1947 een groot feest. Waarom?', 'India werd onafhankelijk van Groot-Brittannië.', 'New Delhi werd toen de grootste stad.', 'India won toen de wereldbeker.',
          'Daarvoor was India een kolonie van Groot-Brittannië. New Delhi bleef de hoofdstad, nu van het vrije India.'),
    ]),
    'w-5-waarom': ('Waarom is het zo?', 'Waarom heet Florida de Sunshine State? En hoe is de Grand Canyon ontstaan?', [
        W('regio:us:florida', 'Florida heet de Sunshine State. Waarom?', 'Het is er bijna het hele jaar warm en zonnig.', 'Er staan meer zonnepanelen dan in alle andere staten.', 'Het is er nooit donker.',
          'Florida ligt ver in het zuiden. Veel mensen gaan er in de winter op vakantie.'),
        W('regio:us:alaska', 'In Alaska is het in de zomer bijna altijd licht. Hoe komt dat?', 'Het ligt ver in het noorden, dicht bij de pool.', 'Er staan heel veel lantaarnpalen.', 'De zon staat daar dichter bij de aarde.',
          'Hoe dichter bij de Noordpool, hoe langer de dagen in de zomer. In de winter is het juist lang donker.'),
        W('regio:us:hawai', 'Hawaï is een staat van eilanden in de oceaan. Hoe zijn die eilanden ontstaan?', 'door vulkanen op de bodem van de oceaan', 'door zand dat de grote rivieren uit Amerika meebrachten', 'door mensen die er land opspoten in de oceaan',
          'De vulkanen spuwden lava tot boven het water. Op Hawaï zijn sommige vulkanen nog actief.'),
        W('plaats:us:los-angeles', 'In Hollywood bij Los Angeles worden veel films gemaakt. Waarom begon dat daar?', 'Er waren zon, zee, bergen en woestijn dichtbij.', 'Er stond al de grootste bioscoop.', 'In Hollywood waren de filmcamera’s gratis.',
          'Rond Los Angeles kon je bijna elk landschap filmen. Door het droge weer kon je bijna altijd buiten werken.'),
        W('regio:us:texas', 'Texas is rijk geworden. Waardoor vooral?', 'olie uit de grond', 'goud uit de rivieren', 'rijst uit natte velden',
          'In 1901 vonden ze in Texas veel olie. Nu is Texas nog steeds een grote olieproducent.'),
        W('plaats:us:chicago', 'Chicago ligt aan het Michiganmeer. Waarom werd het een grote stad?', 'Treinen en schepen kwamen er samen.', 'Er zat goud op de bodem van het meer.', 'Het was de eerste hoofdstad van Amerika.',
          'Via de Grote Meren en het spoor kwamen er goederen uit het hele land.'),
        W('plaats:us:detroit', 'Detroit heet Motor City. Waarom?', 'Er werden veel auto\u2019s gebouwd.', 'Er rijden de snelste treinen van Amerika.', 'Er staan de meeste motoren te koop.',
          'Henry Ford bouwde in Detroit auto\u2019s aan de lopende band. Daarna kwamen er meer autofabrieken.'),
        W('plaats:us:las-vegas', 'Las Vegas ligt in de woestijn. Waar komt het water vandaan?', 'uit een groot stuwmeer in de Colorado', 'uit de zee naast de stad', 'uit regen die er elke dag valt',
          'De Hooverdam houdt water van de Colorado tegen. Zo ontstond Lake Mead.'),
        W('plaats:us:new-orleans', 'Bij een orkaan loopt New Orleans soms onder water. Hoe kan dat?', 'Grote delen van de stad liggen lager dan het water.', 'De stad ligt hoog in de bergen.', 'Er zijn helemaal geen dijken.',
          'New Orleans ligt aan de Mississippi, niet ver van de monding in de Golf van Mexico. Bij orkaan Katrina in 2005 braken de dijken.'),
        W('regio:us:arizona', 'In Arizona ligt de Grand Canyon. Hoe is die ontstaan?', 'Een rivier sleet miljoenen jaren de rotsen uit.', 'Een grote meteoriet sloeg er een diep gat in de grond.', 'Mensen groeven hem uit voor een kanaal.',
          'De rivier de Colorado sleet een kloof uit van meer dan een kilometer diep.'),
    ]),
}
for sid, (_, _, ws) in LAGEN.items():
    assert len(ws) == 10 and len({w['id'] for w in ws}) == 10, sid
    _rang = [0, 0, 0]
    for w in ws:
        lens = [len(w['a'])] + [len(f) for f in w['f']]
        assert len(set(lens)) == 3, (sid, w['id'], 'keuzes even lang')
        _rang[sum(l > lens[0] for l in lens[1:])] += 1
    assert max(_rang) <= 4, (sid, 'goed antwoord te vaak op dezelfde lengterang', _rang)


def voeg_toe(lagen, gebied, maak_set):
    """Zet de waaromset achteraan in de juiste laag. gebied = 'nl', 'eu' of 'w'; maak_set(id, naam, ids, uitleg) maakt de set."""
    for sid, (naam, uitleg, ws) in LAGEN.items():
        g, nr = sid.split('-')[0], int(sid.split('-')[1])
        if g != gebied:
            continue
        laag = next(l for l in lagen if l['nr'] == nr)
        laag['sets'].append(dict(maak_set(sid, naam, [w['id'] for w in ws], uitleg), waarom=ws))
