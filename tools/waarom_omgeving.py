# Mijn schoolomgeving (kerndoelen-advies 24-12, punt 6; M&M po 25C en po 26B; vo 24C later met een eigen brugklasset): per provincie een aardrijkskundige
# blik op de streek die de school kiest. Landschap, water, wonen, werken en hoe mensen het gebied hebben veranderd.
# De school kiest de provincie met de link https://topoopniveau.nl/?omgeving=<sleutel> (sleutels = OMGEVING hieronder).
# Er wordt nooit naar de plek van een leerling gevraagd. De keuze voor de provincie wordt niet bewaard; wat je oefent wel, zoals altijd.
# Geschiedenis op Niveau koppelt per provincie de regiocanons (verleden); Topo geeft de aardrijkskundige laag (nu). Zie
# project-files/geschiedenis/regios-per-provincie-24-12.tsv.
# Vorm: zelfde als waarom_lagen.py. Eerst de plek aanwijzen, dan één waarom- of hoe-vraag (één goed, twee echt fout) met uitleg.
# Leesnorm groep 7-8 (laag nl-4): max 15 woorden per zin. Per set staat het goede antwoord hooguit 4 van de 10 keer op dezelfde
# lengterang (langst, midden, kortst) en zijn de drie keuzes nooit even lang (assert onderaan).
# Feiten (nagekeken 24-12-2026, algemene naslag: Bosatlas, CBS, Rijkswaterstaat, Wikipedia NL). Herzien vóór 1-1-2028.
# Groningen: Delfzijl zeedijk aan de Eems; Nedmag wint magnesiumzout bij Veendam (oplosmijnbouw); Veenkoloniën en turfkanalen;
#   ruim 50.000 studenten in Groningen (RUG + Hanzehogeschool); kwelderklei Noord-Groningen; Lauwerszee afgesloten 1969;
#   scheepswerven Hoogezand langs het Winschoterdiep; Oldambt graanakkers op zware klei; datacentra Eemshaven (Google, 2016);
#   Van Starkenborghkanaal deel van de vaarroute Lemmer-Delfzijl.
# Friesland: Sneekweek op het Sneekermeer; Woudagemaal Lemmer (1920, werelderfgoed 1998); Philips scheerapparaten Drachten
#   sinds 1950; Heerenveen ontstaan rond 1550 bij turfwinning; toerisme Terschelling; Vlieland autovrij voor bezoekers;
#   Nationaal Park Schiermonnikoog (1989); veerdienst Stavoren-Enkhuizen (ca. 1 u 20); melkvee op klei; zandsuppleties Ameland.
# Drenthe: esdorpen (es = hoge akker, potstal); Emmen: kunstvezelfabriek Enka 1953; olieveld Schoonebeek, gevonden 1943;
#   heide door kap en schapen (Dwingelderveld); TT Assen sinds 1925; Meppel knooppunt (Drentsche Hoofdvaart, Meppelerdiep, A28, spoor);
#   Zuidlaardermarkt (paarden, oktober); Roden forensen naar Groningen; zandgrond en potstalmest; radiotelescoop Westerbork: 14 schotels.
# Overijssel: Giethoorn vaarten door vervening; biezenmatten -> tapijtindustrie Genemuiden; Reevediep bij Kampen (2019);
#   Nationaal Park Sallandse Heuvelrug, heide bloeit in augustus; Stork Hengelo (machines), zoutwinning Hengelo; Vecht hermeanderd;
#   rietteelt Weerribben-Wieden; houtwallen Twente; stervormige stadsgracht Zwolle (bastions); Deventer op een rivierduin aan de IJssel (eind laatste ijstijd).
# Flevoland: Almere eerste bewoners 1976, ruim 220.000 inwoners; Urk op keileem; Emmeloord centrum NOP met ringdorpen;
#   windpark Zeewolde; Walibi en Lowlands bij Biddinghuizen; Marker Wadden (vanaf 2016, van slib); randmeren (Veluwemeer);
#   Houtribdijk 1963-1975 voor de Markerwaard (niet aangelegd); gemalen Flevoland; provincie sinds 1986.
# Gelderland: Rijn komt bij Lobith Nederland binnen (meetpunt); Wageningen University (landbouw, voedsel, natuur);
#   pluimvee Barneveld (Pluimveemuseum); steengroeve Winterswijk: Triaszee, fossielen; drinkwater uit Veluwezand;
#   toerisme Epe/Veluwe; Betuweroute 2007 (goederen Rotterdam-Duitsland); Elburg 1392-1396 opnieuw gebouwd op rechthoekig plan;
#   Waal drukste vaarweg; sprengen Apeldoorn voor papiermolens.
# Utrecht: veenweide Woerden (kaas, Groene Hart); Houten fietsstad (auto's via de ring); Nieuwegein 1971 groeikern;
#   Dorestad bij Wijk bij Duurstede (splitsing Rijn/Lek); Spakenburg vissersdorp aan de Zuiderzee; Soester Duinen stuifzand;
#   buitenplaatsen aan de Vecht (Breukelen); werfkelders Oudegracht; Gerbrandytoren IJsselstein (zendmast);
#   Amersfoort via de Eem naar de Zuiderzee.
# Noord-Holland: kaasmarkt Alkmaar; Schiphol in de drooggemaakte Haarlemmermeer; zenderfabriek NSF in Hilversum (1918, omroepen vanaf 1923; eerste uitzending 1919 in Den Haag);
#   Westfriese Omringdijk; strand Zandvoort; Hoogovens/Tata Steel IJmuiden-Beverwijk (1918, aanvoer per zee); toerisme Volendam;
#   paalfunderingen Amsterdam; duininfiltratie drinkwater bij Castricum (PWN); villa's in het Gooi.
# Zuid-Holland: molens Kinderdijk (19, werelderfgoed), bemaling in trappen; Maeslantkering 1997; bollen op zandgrond Lisse;
#   hoge molens Schiedam (jenever); Biesbosch na de Sint-Elisabethsvloed 1421; Spijkenisse naast de haven;
#   bombardement Rotterdam 1940; Haringvlietsluizen op een kier sinds 2018; Nieuwe Waterweg 1872; uitwateringssluizen Katwijk 1807.
# Zeeland: mossels en oesters Yerseke; Kanaal Gent-Terneuzen; Westkappelse Zeedijk; Grevelingen afgesloten (1965/1971);
#   Westerschelde open voor Antwerpen; Belgen winkelen in Sluis; Westerscheldetunnel 2003; watersnood 1953 Schouwen-Duiveland;
#   fruitteelt Zuid-Beveland; harde wind en surfers bij de Brouwersdam.
# Noord-Brabant: schoen- en leerindustrie Langstraat (Waalwijk); Efteling Kaatsheuvel; voedselindustrie Oss (vleeswaren, margarine);
#   ASML Veldhoven (chipmachines); Brabantse Wal bij Bergen op Zoom; vliegbasis Volkel bij Uden; vennen bij Valkenswaard;
#   grensstation Roosendaal; Willemstad vesting 1583 aan het Hollands Diep; Zuid-Willemsvaart zie Limburg.
# Limburg: mijnen Heerlen (vanaf 1899); Chemelot Geleen uit de Staatsmijnen; mergelgroeven Valkenburg; logistiek Venlo;
#   Maasplassen door grindwinning; hoogwater Maas 1993 en 1995, daarna Maaskaden; asperges op zand bij Horst;
#   löss in Zuid-Limburg; smalste deel van Nederland bij Sittard-Echt (ca. 5 km); Zuid-Willemsvaart (1826) langs Weert.
W = lambda i, v, a, f1, f2, u: {'id': i, 'v': v, 'a': a, 'f': [f1, f2], 'u': u}
P = 'plaats:nl:'

OMGEVING = {
    'groningen': ('Groningen', [
        W(P + 'delfzijl', 'Delfzijl ligt direct aan de Eems. Hoe blijft de stad droog bij storm?', 'Een hoge zeedijk houdt het water tegen.', 'Hoge duinen van zand houden het water tegen.', 'Het water zakt meteen weg in de zandgrond.',
          'Langs de kust van Groningen liggen geen duinen. Daarom beschermen dijken het land.'),
        W(P + 'veendam', 'Waarom zitten er bij Veendam diepe putten in de grond?', 'Er wordt zout uit de diepe grond gewonnen.', 'Er wordt steenkool uit de diepe grond gehaald.', 'Er wordt regenwater in bewaard.',
          'Diep onder Veendam zit zout. Een fabriek lost het op in water en pompt het omhoog.'),
        W(P + 'stadskanaal', 'Waarom groeven mensen bij Stadskanaal vroeger lange kanalen?', 'om turf met schepen weg te varen', 'om er vis in te kweken', 'om vijanden tegen te houden',
          'Hier lag veel veen. Mensen staken er turf uit. Zo ontstonden de Veenkoloniën.'),
        W(P + 'groningen', 'Waarom wonen er in de stad Groningen zoveel jonge mensen?', 'Er zijn een universiteit en hogescholen.', 'Het is de hoofdstad van Nederland.', 'Er ligt de grootste haven van het land.',
          'Meer dan 50.000 studenten leren in de stad. Ze komen uit het hele land.'),
        W(P + 'winsum', 'Rond Winsum is de grond vruchtbare klei. Hoe komt die klei hier?', 'De zee liet die vroeger achter.', 'Rivieren uit Duitsland brachten die mee.', 'Mensen maakten die van turf.',
          'Vroeger stroomde de zee hier vaak over het land. Elke keer bleef er een laagje klei liggen.'),
        W(P + 'lauwersoog', 'Bij Lauwersoog ligt het Lauwersmeer. Waarom is dat geen zee meer?', 'In 1969 is er een dijk voor gelegd.', 'De zee is daar vanzelf opgedroogd.', 'Een rivier spoelde het vol zand.',
          'Het Lauwersmeer was een arm van de Waddenzee. Na de afsluiting werd het een natuurgebied.'),
        W(P + 'hoogezand', 'Bij Hoogezand worden schepen gebouwd, ver van de zee. Hoe kan dat?', 'Via kanalen varen ze naar zee.', 'De schepen gaan met de trein naar zee.', 'Midden in het dorp ligt een diepe zeehaven.',
          'Langs het Winschoterdiep liggen scheepswerven. Nieuwe schepen varen via kanalen naar Delfzijl en de zee.'),
        W(P + 'winschoten', 'Waarom liggen rond Winschoten zulke grote akkers met graan?', 'De zware klei is goed voor graan.', 'Er valt te weinig regen voor gras.', 'Op veen groeit alleen graan.',
          'Het Oldambt heeft rijke kleigrond. Boeren werden hier vroeger rijk van graan.'),
        W(P + 'uithuizen', 'Waarom staan er bij de Eemshaven, vlak bij Uithuizen, grote datacentra?', 'Er is veel ruimte en groene stroom.', 'Het is daar altijd warm.', 'Daar wonen de meeste mensen van het land.',
          'Een datacentrum bewaart gegevens van computers. Het heeft veel ruimte en stroom nodig, bijvoorbeeld van windmolens.'),
        W(P + 'zuidhorn', 'Waarom varen er bij Zuidhorn zoveel grote vrachtschepen?', 'Het kanaal is een drukke vaarroute.', 'Zuidhorn heeft de grootste zeehaven van Groningen.', 'De schepen halen er gas uit de grond.',
          'Het Van Starkenborghkanaal loopt van Friesland naar de stad Groningen. Schepen varen zo verder naar Delfzijl.'),
    ]),
    'friesland': ('Friesland', [
        W(P + 'sneek', 'Waarom komen er elk jaar veel zeilers naar Sneek?', 'Rond de stad liggen veel meren.', 'Sneek ligt aan de open zee.', 'Er stroomt een grote rivier door de stad.',
          'Bij Sneek ligt het Sneekermeer. In de zomer is daar de Sneekweek, een groot zeilfeest.'),
        W(P + 'lemmer', 'Waarom staat bij Lemmer een groot stoomgemaal?', 'Het pompt te veel water uit Friesland weg.', 'Het maakt stroom voor de provincie.', 'Het pompt zeewater in de meren.',
          'Het Woudagemaal pompt bij veel regen water naar het IJsselmeer. Het is werelderfgoed.'),
        W(P + 'drachten', 'Waarom werken in Drachten veel mensen in de techniek?', 'Er worden scheerapparaten gemaakt.', 'Er staat de grootste autofabriek van het land.', 'Er worden vliegtuigen gebouwd.',
          'Philips maakt al sinds 1950 scheerapparaten in Drachten. Daaromheen zitten veel technische bedrijven.'),
        W(P + 'heerenveen', 'Heerenveen heeft veen in de naam. Hoe verdienden mensen hier vroeger geld?', 'Ze staken turf uit het veen.', 'Ze vingen vis op de Noordzee.', 'Ze hakten stenen uit de heuvels.',
          'Turf is gedroogd veen. Mensen stookten het in de kachel. De plaats ontstond rond 1550.'),
        W('nl:terschelling', 'Waarom werken op Terschelling in de zomer veel meer mensen?', 'Dan komen er veel toeristen.', 'Dan vangen de vissers het meest.', 'Dan beginnen de scholen weer.',
          'Toeristen komen voor het strand, de duinen en de natuur. Hotels en campings hebben dan veel personeel nodig.'),
        W('nl:vlieland', 'Waarom mogen bezoekers geen auto meenemen naar Vlieland?', 'Het eiland is klein en moet rustig blijven.', 'Er vaart geen boot naar het eiland.', 'Auto\u2019s zakken weg in de klei.',
          'Bezoekers lopen of fietsen. Alleen mensen die op het eiland wonen, mogen een auto hebben.'),
        W('nl:schiermonnikoog', 'Waarom mag je op Schiermonnikoog niet overal komen?', 'Het eiland is een nationaal park.', 'Het hele eiland is van één boer.', 'Een groot deel ligt altijd onder water.',
          'In een nationaal park wordt de natuur extra beschermd. Vogels broeden er rustig in de duinen.'),
        W(P + 'stavoren', 'Waarom vaart er vanuit Stavoren een boot naar Enkhuizen?', 'Over het IJsselmeer is het veel korter.', 'Er is geen weg naar Noord-Holland.', 'In Stavoren is geen station.',
          'Met de boot ben je in ruim een uur in Enkhuizen. Over de weg is het veel verder.'),
        W(P + 'leeuwarden', 'Waarom zie je rond Leeuwarden zoveel koeien in de wei?', 'Op de natte klei groeit veel gras.', 'Er groeit vooral graan voor de koeien.', 'Op klei groeien geen andere gewassen.',
          'Friesland heeft veel melkkoeien. Van de melk maken fabrieken kaas, boter en melkpoeder.'),
        W('nl:ameland', 'Waarom spoelen de duinen op Ameland niet weg?', 'Mensen spuiten extra zand op het strand.', 'Een muur van beton houdt de zee tegen.', 'Het zand plakt vast door het zout.',
          'Schepen zuigen zand op uit zee en spuiten het op het strand. Zo blijft de kust op zijn plek.'),
    ]),
    'drenthe': ('Drenthe', [
        W(P + 'borger', 'Rond Borger liggen essen: oude akkers. Waarom legden boeren die juist daar?', 'Die grond lag hoger en bleef droog.', 'Daar stonden al veel essenbomen.', 'Daar lag de beste klei.',
          'Een es is een hoge akker bij een dorp. Boeren maakten de grond rijker met mest.'),
        W(P + 'emmen', 'Waarom groeide Emmen na 1950 zo snel?', 'Er kwamen nieuwe fabrieken met werk.', 'Er kwam een grote zeehaven.', 'Het werd de nieuwe hoofdstad van Drenthe.',
          'Na het afgraven van het veen was er weinig werk. Een fabriek voor kunstvezels bracht veel banen.'),
        W(P + 'coevorden', 'Waarom staan er bij Coevorden pompen in het land?', 'Ze halen aardolie uit de grond.', 'Ze halen steenkool omhoog.', 'Ze pompen het zeewater weg uit de polder.',
          'Bij Schoonebeek, vlak bij Coevorden, ligt een groot olieveld. Daar werd in 1943 olie gevonden.'),
        W(P + 'dwingeloo', 'Rond Dwingeloo ligt veel heide. Hoe is die heide ooit ontstaan?', 'Mensen kapten het bos en lieten schapen grazen.', 'Een grote bosbrand kleurde de grond daarna paars.', 'De zee liet er zaadjes achter.',
          'Schapen aten de jonge boompjes op. Zo bleef er heide over. Nu houden schapen de heide open.'),
        W(P + 'assen', 'Waarom komen er elk jaar heel veel mensen naar Assen?', 'Er is een grote motorrace.', 'Er ligt het grootste strand van Drenthe.', 'Er is een groot meer om te zeilen.',
          'Die race bestaat al sinds 1925. Hotels en winkels verdienen er veel aan.'),
        W(P + 'meppel', 'Waarom zitten er in Meppel veel bedrijven voor vervoer?', 'Daar komen water, wegen en spoor samen.', 'Meppel heeft een grote luchthaven voor vracht.', 'Meppel ligt aan de Noordzee.',
          'Vanuit Meppel ga je makkelijk naar het noorden en het westen. Ook schepen varen er langs.'),
        W(P + 'zuidlaren', 'Waarom was de markt in Zuidlaren vroeger zo groot?', 'Boeren handelden er in paarden en vee.', 'Vissers verkochten er hun verse vis van de zee.', 'Er werden heel veel tulpenbollen geveild.',
          'De Zuidlaardermarkt is elk jaar in oktober. Het is een heel oude paardenmarkt.'),
        W(P + 'roden', 'Waarom wonen er in Roden veel mensen die in Groningen werken?', 'Het is er rustiger en groener.', 'In de stad Groningen staan geen huizen meer.', 'Roden ligt midden in de stad Groningen.',
          'Roden ligt in Drenthe, vlak bij de stad Groningen. Veel mensen reizen elke dag heen en weer.'),
        W(P + 'beilen', 'Waarom deden boeren rond Beilen vroeger veel mest op het land?', 'Zandgrond heeft van zichzelf weinig voeding.', 'Mest hield de zee buiten de akkers.', 'Mest maakte de grond harder.',
          'Op arm zand groeien gewassen slecht. Boeren mengden mest met heideplaggen. Zo werd de akker vruchtbaar.'),
        W(P + 'westerbork', 'Waarom staan er bij Westerbork veertien grote schotels?', 'Ze vangen signalen op uit het heelal.', 'Ze vangen regen op voor drinkwater.', 'Ze maken stroom uit zonlicht.',
          'Samen vormen ze een radiotelescoop. Op het rustige platteland is weinig storing.'),
    ]),
    'overijssel': ('Overijssel', [
        W(P + 'giethoorn', 'Waarom heeft Giethoorn vaarten in plaats van straten?', 'Mensen groeven ze om turf weg te varen.', 'Er liep vroeger een rivier langs elk huis.', 'De straten spoelden weg in een storm.',
          'Na het turfsteken bleven sloten en plassen over. Nu varen toeristen er met bootjes door het dorp.'),
        W(P + 'genemuiden', 'Waarom maken ze in Genemuiden zoveel tapijt?', 'Het begon met matten van biezen.', 'Er werd vroeger veel katoen verbouwd.', 'Er wonen de meeste schapen van Nederland.',
          'Langs het water groeiden biezen. Mensen vlochten er matten van. Later kwamen er tapijtfabrieken.'),
        W(P + 'kampen', 'Waarom is bij Kampen een nieuwe geul gegraven, het Reevediep?', 'Zo heeft de IJssel meer ruimte bij hoog water.', 'Zo kunnen zeeschepen naar Duitsland varen.', 'Zo krijgt Kampen een strand.',
          'Bij hoog water stroomt een deel van de IJssel door het Reevediep. Zo blijft Kampen droog.'),
        W(P + 'nijverdal', 'Waarom kleurt de Sallandse Heuvelrug bij Nijverdal in de zomer paars?', 'Dan bloeit de heide.', 'Dan verkleuren de bladeren van de bomen.', 'Dan rijpen er veel druiven.',
          'De Sallandse Heuvelrug is een nationaal park. In augustus bloeit de heide er paars.'),
        W(P + 'hengelo', 'Waarom groeide Hengelo rond 1900 uit tot een fabrieksstad?', 'Er kwamen grote fabrieken voor machines.', 'Er werd veel steenkool gevonden onder de stad.', 'Er werden heel veel tulpen en bloembollen gekweekt.',
          'Stork bouwde in Hengelo stoommachines en later andere machines. Ook kwam er een zoutfabriek.'),
        W(P + 'ommen', 'Waarom heeft de Vecht bij Ommen weer bochten gekregen?', 'Zo krijgen planten en dieren meer ruimte.', 'Zo varen zeeschepen er beter.', 'Zo stroomt het water sneller weg naar zee.',
          'Vroeger werd de Vecht recht gemaakt. Nu krijgt de rivier op veel plekken weer bochten.'),
        W(P + 'steenwijk', 'Waarom maaien mensen bij Steenwijk in de winter het riet?', 'Van het riet maken ze daken.', 'Ze maken er papier van voor boeken.', 'Ze bouwen er dijken van.',
          'In De Weerribben en De Wieden groeit veel riet. Rieten daken zie je in heel Nederland.'),
        W('nl:twente', 'Waarom staan in Twente zoveel rijen bomen langs de akkers?', 'Boeren plantten ze als grens en voor hout.', 'Ze houden het zeewater tegen.', 'Ze groeiden vanzelf langs een rivier.',
          'Zulke rijen heten houtwallen. Ook dieren vinden er beschutting.'),
        W(P + 'zwolle', 'Waarom heeft de oude binnenstad van Zwolle een gracht in de vorm van een ster?', 'Zo konden soldaten de stad beter verdedigen.', 'Zo kon de zee de stad niet bereiken.', 'Zo konden schepen in de gracht makkelijker keren.',
          'De punten van de ster waren bolwerken. Van daaruit zagen soldaten de vijand van alle kanten.'),
        W(P + 'deventer', 'Waarom ligt de oude stad Deventer op een hoge oever van de IJssel?', 'Daar bleef het droog bij hoog water.', 'Daar stond vroeger een berg.', 'Daar was de rivier het diepst.',
          'Aan het eind van de ijstijd woei zand uit de rivierbedding op de oever. Zo ontstond een hoge rand.'),
    ]),
    'flevoland': ('Flevoland', [
        W(P + 'almere', 'Waarom werd Almere gebouwd?', 'De steden rond Amsterdam waren te vol.', 'Er werd olie gevonden in de nieuwe polder.', 'Er moest een zeehaven komen.',
          'De eerste mensen kwamen in 1976. Nu wonen er al meer dan 200.000 mensen.'),
        W(P + 'urk', 'Waarom ligt het oude dorp Urk hoger dan de polder eromheen?', 'Urk was een eiland op keileem.', 'De mensen hebben het hele dorp opgetild.', 'Het dorp ligt op een hoog duin.',
          'Keileem is harde grond uit de ijstijd. De polder eromheen was vroeger zeebodem.'),
        W(P + 'emmeloord', 'Waarom ligt Emmeloord midden in de Noordoostpolder?', 'Zo konden alle dorpen het centrum goed bereiken.', 'Daar lag al een oude stad.', 'Daar was de grond het hoogst.',
          'De dorpen liggen in een kring om Emmeloord. Daar zijn de winkels en scholen.'),
        W(P + 'zeewolde', 'Waarom staan er bij Zeewolde zoveel windmolens?', 'Er is veel ruimte en het waait er hard.', 'Windmolens pompen daar de hele polder droog.', 'Ze houden de wolken weg bij de akkers.',
          'In het vlakke, open land waait de wind goed door. Zo maken de molens veel stroom.'),
        W(P + 'biddinghuizen', 'Waarom komen in de zomer veel mensen naar Biddinghuizen?', 'Er zijn een pretpark en grote festivals.', 'Er ligt een breed strand aan de Noordzee.', 'Er staat de oudste kerk van heel Nederland.',
          'In de jonge polder was ruimte voor een pretpark en festivalterreinen. Dat geeft werk aan veel mensen.'),
        W('nl:markermeer', 'Waarom zijn er in het Markermeer nieuwe eilanden gemaakt?', 'Zo krijgen vogels en vissen meer ruimte.', 'Er moesten nieuwe huizen en wegen op komen.', 'Ze houden de zee tegen bij storm.',
          'De eilanden heten de Marker Wadden. Ze zijn gemaakt van slib uit het meer.'),
        W('nl:veluwemeer', 'Waarom ligt er een meer tussen Flevoland en de Veluwe?', 'Zo blijft het oude land nat genoeg.', 'Daar was de zee te diep voor een dijk.', 'Het meer was er al voor de zee kwam.',
          'Het Veluwemeer is een randmeer. Zonder dat water zou het grondwater op het oude land wegzakken.'),
        W(P + 'lelystad', 'Waarom ligt er bij Lelystad een lange dijk naar Enkhuizen?', 'Hij hoorde bij plannen voor een nieuwe polder.', 'Hij houdt de Noordzee tegen.', 'Hij was er al in de Romeinse tijd.',
          'De Houtribdijk moest de rand van de Markerwaard worden. Die polder is nooit gemaakt.'),
        W(P + 'dronten', 'Het land rond Dronten ligt onder zeeniveau. Waarom loopt het niet vol water?', 'Gemalen pompen het water steeds weg.', 'Het water zakt vanzelf weg in de zandgrond.', 'Het regent er bijna nooit.',
          'Regenwater stroomt via sloten naar de vaarten. Gemalen pompen het daarna het meer in.'),
        W('prov:flevoland', 'Waarom is Flevoland de jongste provincie van Nederland?', 'Het land is pas in de vorige eeuw drooggemaakt.', 'Het hoorde eerst bij Duitsland.', 'Er woonde eerst niemand.',
          'Eerst kwam de Noordoostpolder, daarna Oostelijk en Zuidelijk Flevoland. Sinds 1986 is het een provincie.'),
    ]),
    'gelderland': ('Gelderland', [
        W(P + 'lobith', 'Waarom meten ze bij Lobith hoeveel water de Rijn brengt?', 'Daar stroomt de Rijn Nederland binnen.', 'Daar stroomt de Rijn uit in de Noordzee.', 'Daar begint de Rijn in de bergen.',
          'Bij Lobith zie je als eerste hoeveel water er uit Duitsland komt. Dan weet men of er hoog water komt.'),
        W(P + 'wageningen', 'Waarom komen er studenten uit de hele wereld naar Wageningen?', 'Er is een universiteit voor eten en natuur.', 'Er staat de allergrootste school van heel Europa.', 'Studeren is daar voor alle studenten gratis.',
          'In Wageningen onderzoeken ze hoe we genoeg eten kunnen maken. Ook natuur en milieu horen erbij.'),
        W(P + 'barneveld', 'Waarom zijn er rond Barneveld zoveel kippenschuren?', 'Op arme zandgrond verdienden boeren meer met kippen.', 'Kippen hebben veel zout water nodig.', 'Er groeit daar veel rijst.',
          'Rond 1900 begonnen veel kleine boeren met kippen. Nu staat in Barneveld zelfs een kippenmuseum.'),
        W(P + 'winterswijk', 'Waarom vinden mensen bij Winterswijk fossielen van zeedieren?', 'Daar lag heel lang geleden een zee.', 'Vissers gooiden er hun oude vangst weg.', 'De Rijn spoelde ze mee uit Duitsland.',
          'In een steengroeve ligt kalksteen van 240 miljoen jaar oud. Daarin zitten resten van dieren uit die zee.'),
        W('nl:veluwe', 'Waarom halen bedrijven drinkwater uit de grond onder de Veluwe?', 'Regenwater wordt in het zand vanzelf schoon.', 'Onder de bossen stroomt schoon water uit de zee.', 'De bomen maken het water zoet.',
          'Regen zakt langzaam door dikke lagen zand. Het zand werkt als een filter.'),
        W(P + 'epe', 'Waarom staan bij Epe zoveel vakantieparken?', 'Toeristen komen voor de bossen en de heide.', 'Er ligt een groot zandstrand aan de Noordzee.', 'Er staat een groot pretpark met hoge achtbanen.',
          'Epe ligt op de rand van de Veluwe. Veel mensen komen er wandelen en fietsen.'),
        W('nl:betuwe', 'Waarom loopt er een spoorlijn alleen voor goederen door de Betuwe?', 'Zo gaan goederen snel van Rotterdam naar Duitsland.', 'Er rijden treinen vol toeristen naar de bollen.', 'Hij brengt fruit naar Friesland.',
          'De Betuweroute is sinds 2007 open. Zo hoeven er minder vrachtwagens over de weg.'),
        W(P + 'elburg', 'Waarom lopen de straten in Elburg zo recht en netjes?', 'De stad is in één keer volgens een plan gebouwd.', 'De straten volgen de bochten van oude rivieren en beken.', 'Het waait er altijd uit één hoek.',
          'Rond 1392 werd Elburg opnieuw gebouwd. Alle straten kregen een rechte vorm binnen de muren.'),
        W('nl:waal', 'Waarom varen er zoveel vrachtschepen over de Waal?', 'Het is de kortste vaarweg van Rotterdam naar Duitsland.', 'Over de Rijn mogen geen schepen.', 'De Waal is de enige rivier met water.',
          'De Waal is de drukste rivier van Europa. Duwboten varen er met kolen, zand en containers.'),
        W(P + 'apeldoorn', 'Waarom groeven mensen bij Apeldoorn vroeger beken, die sprengen heten?', 'Het water dreef papiermolens aan.', 'Ze moesten er het zoute zeewater mee afvoeren.', 'Ze wilden er vis in kweken.',
          'De sprengen brachten water uit de Veluwe naar de molens. Zo groeide Apeldoorn.'),
    ]),
    'utrecht': ('Utrecht', [
        W(P + 'woerden', 'Waarom zie je rond Woerden bijna geen akkers, maar wel koeien?', 'De natte veengrond is goed voor gras.', 'Akkers zijn daar door de gemeente niet toegestaan.', 'Op zand groeit alleen gras.',
          'Woerden ligt in het Groene Hart. Van de melk maken boeren daar kaas.'),
        W(P + 'houten', 'Waarom fietsen mensen in Houten zo veel?', 'Auto\u2019s moeten om de wijken heen rijden.', 'Er rijden geen bussen of treinen door het dorp.', 'Er is in het centrum geen plek om auto\u2019s te parkeren.',
          'In Houten gaan fietspaden recht door de wijken naar het centrum. Auto\u2019s rijden over een ringweg.'),
        W(P + 'nieuwegein', 'Waarom is Nieuwegein pas na 1970 een stad geworden?', 'Er waren huizen nodig voor mensen uit Utrecht.', 'Het land kwam toen pas droog te liggen na een dijk.', 'Er werd toen olie gevonden.',
          'Twee dorpen groeiden samen tot een nieuwe stad. Zo kwam er ruimte voor veel woningen.'),
        W(P + 'wijk-bij-duurstede', 'Waarom was Wijk bij Duurstede vroeger een grote handelsplaats?', 'Daar splitste de Rijn, dus schepen kwamen er langs.', 'Er lag een grote zeehaven.', 'Er waren veel kolenmijnen in de buurt.',
          'Meer dan 1200 jaar geleden lag hier Dorestad. Handelaars voeren er met schepen vol spullen langs.'),
        W(P + 'bunschoten', 'Waarom woonden er in Bunschoten-Spakenburg vroeger veel vissers?', 'Het dorp lag aan de Zuiderzee.', 'Er stroomde een grote rivier vol vis.', 'Er lagen viskwekerijen in de polder.',
          'Na de aanleg van de Afsluitdijk werd de zee een meer. Veel vissers zochten toen ander werk.'),
        W(P + 'soest', 'Waarom liggen er bij Soest duinen, ver van de zee?', 'Mensen haalden de heide weg en het zand ging stuiven.', 'De zee kwam vroeger tot Soest.', 'Rivieren brachten het zand.',
          'Zonder planten waait zand gemakkelijk weg. Zo ontstonden de Soester Duinen.'),
        W(P + 'breukelen', 'Waarom staan er langs de Vecht bij Breukelen zoveel grote huizen?', 'Rijke Amsterdammers bouwden er buitenhuizen.', 'Het waren boerderijen van vissers aan de rivier.', 'Het zijn fabrieken.',
          'In de zomer vluchtten rijke mensen uit de drukke stad. Ze bouwden mooie huizen met tuinen aan de Vecht.'),
        W(P + 'utrecht', 'Waarom heeft de Oudegracht in Utrecht kelders aan het water?', 'Daar losten schepen hun goederen.', 'Er woonden vroeger de soldaten van de stad in.', 'Ze vangen het regenwater van de straat op.',
          'De kelders heten werfkelders. Ze lagen direct aan de kade. Nu zitten er vaak cafés in.'),
        W(P + 'ijsselstein', 'Waarom staat er bij IJsselstein een heel hoge toren?', 'Hij zendt signalen uit voor radio en tv.', 'Hij houdt het water bij.', 'Hij is een vuurtoren voor schepen.',
          'De Gerbrandytoren is het hoogste bouwwerk van Nederland. Hij is ruim 360 meter hoog.'),
        W(P + 'amersfoort', 'Waarom konden schepen vroeger van Amersfoort naar zee varen?', 'Via de Eem kwamen ze in de Zuiderzee.', 'De stad lag vroeger zelf aan de Noordzee.', 'Er liep een tunnel naar zee.',
          'De Eem stroomt van Amersfoort naar het noorden. Daar lag vroeger de Zuiderzee.'),
    ]),
    'noord-holland': ('Noord-Holland', [
        W(P + 'alkmaar', 'Waarom is er in Alkmaar een beroemde kaasmarkt?', 'Boeren uit de buurt verkochten er hun kaas.', 'Daar wordt alle kaas van heel Nederland gemaakt.', 'De kaas komt van schepen uit zee.',
          'Op de markt wogen dragers de kazen in de Waag. Nu komen er vooral toeristen kijken.'),
        W(P + 'hoofddorp', 'Waarom ligt Schiphol vlak bij Hoofddorp, in de Haarlemmermeer?', 'Na het droogmaken van het meer was er veel vlak land.', 'Daar waait de wind altijd uit één hoek.', 'Er lag een oude stad.',
          'De Haarlemmermeer was een groot meer. Stoomgemalen pompten het rond 1850 leeg.'),
        W(P + 'hilversum', 'Waarom zitten er in Hilversum zoveel omroepen?', 'Daar stond een fabriek voor radiozenders.', 'Daar woonden vroeger de meeste muzikanten van het land.', 'Daar werd vroeger het internet uitgevonden.',
          'Rond 1920 stond in Hilversum een fabriek voor zenders. Later kwamen de omroepen naar het Mediapark.'),
        W('nl:west-friesland', 'Waarom ligt er een lange dijk om West-Friesland heen?', 'Die dijk hield vroeger de zee tegen.', 'Langs de hele dijk rijdt een oude stoomtrein.', 'Achter de dijk liggen hoge heuvels van zand.',
          'De Westfriese Omringdijk is meer dan zevenhonderd jaar oud. Hij is ruim honderd kilometer lang.'),
        W(P + 'zandvoort', 'Waarom komen er op zomerse dagen zoveel mensen naar Zandvoort?', 'Het strand ligt dicht bij Amsterdam.', 'Het is het warmste strand van Nederland.', 'Er schijnt altijd de zon.',
          'Met de trein ben je vanuit Amsterdam snel aan zee. Op warme dagen is het strand vol.'),
        W(P + 'beverwijk', 'Waarom staat er bij Beverwijk en IJmuiden een grote staalfabriek?', 'Schepen brengen er ijzererts en kolen over zee.', 'Er zit ijzer in het duinzand.', 'Er is daar geen wind.',
          'De fabriek ligt aan het begin van het Noordzeekanaal. Grote schepen kunnen er direct aanmeren.'),
        W(P + 'volendam', 'Waarom komen er naar Volendam zoveel toeristen uit het buitenland?', 'Ze willen een oud vissersdorp aan het water zien.', 'Er ligt het grootste strand van heel Noord-Holland.', 'Er staat een pretpark.',
          'De huizen, bootjes en kleding zijn ouderwets Hollands. Veel mensen werken in de winkels en restaurants.'),
        W(P + 'amsterdam', 'Waarom staan de oude huizen in Amsterdam op palen?', 'De slappe veengrond kan het gewicht niet dragen.', 'Zo kan het water bij hoog tij onder de huizen door.', 'Zo blijven de huizen koel.',
          'De palen gaan tot op een stevige laag zand diep in de grond. Daar staat het huis op.'),
        W(P + 'castricum', 'Waarom loopt er bij Castricum water door de duinen?', 'Duinzand maakt het water schoon.', 'Het zeewater stroomt er vanzelf in bij vloed.', 'Het is een oude rivier die naar zee loopt.',
          'Water uit rivieren en meren wordt in de duinen gepompt. Het zakt door het zand en wordt drinkwater.'),
        W('nl:gooi', 'Waarom staan er in het Gooi zoveel grote villa\u2019s?', 'Rijke mensen uit Amsterdam verhuisden naar de bossen.', 'Het waren huizen van vissers.', 'Er kwamen boeren met grote akkers.',
          'Toen de trein kwam, werd het Gooi snel bereikbaar. Rijke mensen woonden er graag in het groen.'),
    ]),
    'zuid-holland': ('Zuid-Holland', [
        W(P + 'kinderdijk', 'Waarom staan de molens bij Kinderdijk in lange rijen?', 'Samen pompten ze het water stap voor stap omhoog.', 'Zo vangen ze samen veel meer wind om stroom te maken.', 'Ze malen samen graan voor brood.',
          'De polders liggen laag. De molens brachten het water naar een hoger stuk water en dan naar de rivier.'),
        W(P + 'hoek-van-holland', 'Waarom ligt bij Hoek van Holland de Maeslantkering?', 'Bij storm sluit hij de Nieuwe Waterweg af.', 'Hij maakt elke dag stroom uit eb en uit vloed.', 'Hij houdt alle vissen uit de Noordzee tegen.',
          'De kering heeft twee enorme deuren. Bij een zware storm gaan ze dicht. Zo blijft Rotterdam droog.'),
        W(P + 'lisse', 'Waarom liggen er rond Lisse zoveel bloembollenvelden?', 'Het zand achter de duinen is goed voor bollen.', 'Het is er warmer dan in de rest van het land.', 'Bollen groeien alleen op klei.',
          'In het voorjaar bloeien de tulpen en hyacinten. Dan komen er veel toeristen kijken.'),
        W(P + 'schiedam', 'Waarom staan er in Schiedam zulke hoge molens?', 'Ze maalden graan voor de jeneverstokerijen.', 'Ze pompten het zoute zeewater weg uit de polders.', 'Ze maakten stroom voor de haven.',
          'Rond de molens stonden veel hoge huizen en pakhuizen. Daarom moesten de molens hoog zijn om wind te vangen.'),
        W('nl:biesbos', 'Hoe is de Biesbosch ontstaan?', 'Bij een stormvloed in 1421 liep land onder water.', 'Een rivier groef er een kloof.', 'Mensen groeven er een meer.',
          'Veel dorpen verdwenen in het water. Daarna ontstonden er kreken en eilanden met riet en wilgen.'),
        W(P + 'spijkenisse', 'Waarom wonen er in Spijkenisse veel mensen die in de haven werken?', 'De stad ligt vlak bij de haven.', 'In Spijkenisse zelf is geen werk.', 'Spijkenisse heeft zelf de grootste haven.',
          'Spijkenisse groeide na 1970 snel. De Rotterdamse haven en de fabrieken gaven veel werk.'),
        W(P + 'rotterdam', 'Waarom heeft de binnenstad van Rotterdam zoveel nieuwe, hoge gebouwen?', 'De oude stad werd in 1940 gebombardeerd.', 'Hoge gebouwen mogen nergens anders in Nederland.', 'De grond is daar extra stevig voor torens.',
          'Na de oorlog bouwde Rotterdam een nieuwe binnenstad. Daarna kwamen er steeds meer torens.'),
        W('nl:haringvliet', 'Waarom staan de sluizen in het Haringvliet soms een beetje open?', 'Zo kunnen vissen weer van zee naar de rivier.', 'Zo komt er veel meer zout water in de polders.', 'Zo kunnen schepen erdoor.',
          'Zalm en paling zwemmen tussen zee en rivier. Sinds 2018 staan de sluizen daarvoor op een kier.'),
        W('nl:nieuwe-waterweg', 'Waarom werd de Nieuwe Waterweg gegraven?', 'Zo konden grote schepen Rotterdam beter bereiken.', 'Om de Rijn droog te leggen.', 'Om een strand te maken.',
          'De oude vaarweg was te ondiep geworden. Sinds 1872 varen schepen via de Nieuwe Waterweg.'),
        W(P + 'katwijk', 'Waarom stroomt de Oude Rijn bij Katwijk door grote sluizen in zee?', 'Bij eb kan het water weg en bij vloed niet terug.', 'Zo houden ze de vissen uit de zee tegen bij vloed.', 'Zo maken ze stroom.',
          'Vroeger kon het rivierwater hier niet goed weg. Het land eromheen liep dan onder.'),
    ]),
    'zeeland': ('Zeeland', [
        W(P + 'yerseke', 'Waarom kweken ze in Yerseke zoveel mosselen en oesters?', 'Het zoute water is schoon en vol voedsel.', 'Het water van de rivier is daar zoet en warm.', 'Mosselen leven alleen in Zeeland.',
          'Yerseke ligt aan de Oosterschelde. Daar groeien schelpdieren goed. Je kunt er zelfs naar een mosselveiling.'),
        W(P + 'terneuzen', 'Waarom loopt er bij Terneuzen een kanaal naar België?', 'Zo kunnen zeeschepen naar Gent varen.', 'Zo stroomt het zoute zeewater het land uit.', 'Zo kunnen vissen makkelijk naar zee zwemmen.',
          'Bij Terneuzen liggen grote zeesluizen. Schepen varen van de Westerschelde het kanaal in.'),
        W(P + 'westkapelle', 'Waarom ligt er bij Westkapelle een dijk in plaats van duinen?', 'Daar waren de duinen te zwak tegen de zee.', 'Daar groeide nooit zand.', 'Duinen zijn in Zeeland verboden.',
          'Op die plek sloeg de zee steeds stukken duin weg. Daarom bouwden mensen er al eeuwen geleden een zeedijk.'),
        W('nl:grevelingen', 'Waarom heeft de Grevelingen bijna geen eb en vloed meer?', 'Dammen sluiten het water af van de zee.', 'Het water is daar heel erg diep.', 'Er stroomt een rivier in.',
          'De Grevelingen was een zeearm. Na de Deltawerken werd het een groot zout meer.'),
        W('nl:westerschelde', 'Waarom ligt er geen dam in de Westerschelde?', 'Schepen moeten naar de haven van Antwerpen kunnen.', 'Er wonen te weinig mensen langs.', 'Het water is er te ondiep.',
          'Antwerpen in België is een grote haven. De dijken langs de Westerschelde zijn daarom extra hoog en sterk.'),
        W(P + 'sluis', 'Waarom gaan er veel Belgen winkelen in Sluis?', 'Sluis ligt vlak bij de grens met België.', 'In België zijn op zaterdag geen winkels open.', 'Sluis is de grootste stad van heel Zeeland.',
          'Veel winkels in Sluis zijn ook op zondag open. Er komen veel dagjesmensen.'),
        W('nl:zeeuws-vlaanderen', 'Hoe kom je vanuit de rest van Nederland in Zeeuws-Vlaanderen?', 'Met een tunnel, een boot of via België.', 'Alleen met het vliegtuig, via een klein vliegveld.', 'Over een brug van tien kilometer.',
          'De Westerschelde ligt ertussen. Sinds 2003 rijden auto\u2019s door de Westerscheldetunnel.'),
        W(P + 'zierikzee', 'Waarom is 1953 nog altijd een bekend jaar in Zierikzee?', 'Toen brak een stormvloed door de dijken.', 'Toen kwam de eerste trein naar het eiland.', 'Toen viel er heel veel sneeuw in één nacht.',
          'Bij de watersnoodramp kwam bijna heel Schouwen-Duiveland onder water. Daarna kwamen de Deltawerken.'),
        W(P + 'goes', 'Waarom staan er rond Goes zoveel fruitbomen?', 'De klei en het zachte zeeklimaat zijn goed voor fruit.', 'De bomen houden de zee tegen.', 'Op zand groeien geen andere planten.',
          'Op Zuid-Beveland groeien veel appels en peren. In het najaar worden ze geplukt.'),
        W(P + 'brouwershaven', 'Waarom komen er bij Brouwershaven en de Brouwersdam veel surfers?', 'Er waait vaak harde wind over het water.', 'Het water is daar warm, net als in de tropen.', 'Er zijn hoge golven door een rivier.',
          'De Brouwersdam ligt open naar zee. De wind heeft er vrij spel.'),
    ]),
    'noord-brabant': ('Noord-Brabant', [
        W(P + 'waalwijk', 'Waarom werden er rond Waalwijk vroeger zoveel schoenen gemaakt?', 'Er waren veel leerlooierijen in de streek.', 'Er groeide in de streek heel veel katoen voor stof.', 'Er lag een haven aan zee.',
          'In de Langstraat maakten mensen leer van koeienhuiden. Daar maakten ze schoenen van.'),
        W(P + 'kaatsheuvel', 'Waarom komen er elk jaar miljoenen bezoekers naar Kaatsheuvel?', 'Daar ligt de Efteling.', 'Er is een groot strand aan het meer.', 'Daar staat de hoogste toren van Brabant.',
          'Het pretpark geeft werk aan duizenden mensen. Ook hotels en restaurants verdienen eraan.'),
        W(P + 'oss', 'Waarom staan er in Oss veel fabrieken voor voedsel?', 'Vroeger begonnen er slagers en boterfabrieken.', 'Oss ligt aan zee.', 'Er werd zout gevonden in de grond.',
          'Uit de boterhandel groeiden fabrieken voor margarine en vlees. Nu zitten er nog veel voedselbedrijven.'),
        W(P + 'veldhoven', 'Waarom werken in Veldhoven veel mensen aan machines voor chips?', 'Daar staat een groot bedrijf dat ze maakt.', 'Daar is een mijn met heel fijn zand voor chips.', 'Er wonen alleen studenten van de universiteit.',
          'De machines maken heel kleine chips voor telefoons en computers. Ze gaan naar fabrieken over de hele wereld.'),
        W(P + 'bergen-op-zoom', 'Waarom gaat het land bij Bergen op Zoom ineens omlaag?', 'Daar gaat het hoge zand over in lage klei.', 'Daar is de grond ingezakt door een oude mijn.', 'Mensen hebben de grond weggegraven.',
          'Die rand heet de Brabantse Wal. Aan de westkant ligt de lage klei bij de Oosterschelde.'),
        W(P + 'uden', 'Waarom hoor je bij Uden soms straaljagers?', 'Vlakbij ligt een vliegbasis van de luchtmacht.', 'Er is een grote luchthaven voor vakanties.', 'Er wordt een vliegshow gehouden elke dag.',
          'Op vliegbasis Volkel oefent de luchtmacht. De vliegtuigen vliegen over het platteland.'),
        W(P + 'valkenswaard', 'Waarom liggen er bij Valkenswaard zoveel kleine meertjes, vennen?', 'Regen blijft staan in kuilen op een harde laag.', 'Mensen groeven ze vroeger als zwembad voor de zomer.', 'De zee liet ze achter.',
          'Onder het zand zit een laag waar water niet doorheen zakt. Zo blijft het water in de kuilen staan.'),
        W(P + 'roosendaal', 'Waarom stoppen in Roosendaal veel treinen van en naar België?', 'Het is een groot station vlak voor de grens.', 'Alle treinen van Nederland beginnen en eindigen daar.', 'Er staat de grootste treinfabriek van Europa.',
          'Treinen rijden van Roosendaal naar Antwerpen. Zo kunnen mensen makkelijk de grens over.'),
        W(P + 'willemstad', 'Waarom werd Willemstad gebouwd als vesting aan het Hollands Diep?', 'Zo kon men het water en de schepen bewaken.', 'Zo bleef de stad droog bij veel regen en hoog water.', 'Zo konden er vissers wonen.',
          'Willem van Oranje liet de vesting in 1583 bouwen. Vanaf de wallen zag je wie er aan kwam varen.'),
        W(P + 'eindhoven', 'Waarom wonen er in en rond Eindhoven veel ingenieurs?', 'Er zijn veel technische bedrijven en een universiteit.', 'Er ligt een grote zeehaven.', 'Er staan veel boerderijen.',
          'De streek heet Brainport. Bedrijven en de universiteit werken er samen aan nieuwe techniek.'),
    ]),
    'limburg': ('Limburg', [
        W(P + 'heerlen', 'Waarom groeide Heerlen rond 1900 zo snel?', 'Er werden mijnen voor steenkool geopend.', 'Er kwamen veel boeren met kassen.', 'Er kwam een grote zeehaven.',
          'Mijnwerkers kwamen uit heel Europa. Rond 1974 gingen de laatste mijnen dicht.'),
        W(P + 'geleen', 'Waarom staat er bij Geleen een grote chemische fabriek?', 'Hij begon als staatsmijn voor steenkool.', 'Er stroomt olie mee met het water van de Maas.', 'Hij maakt stroom uit zout diep uit de grond.',
          'Uit steenkool maakte het bedrijf ook kunstmest. Later werd het een groot terrein voor chemie.'),
        W(P + 'valkenburg', 'Waarom zijn er bij Valkenburg grotten in de heuvels?', 'Mensen hakten er mergel uit om mee te bouwen.', 'Een rivier spoelde ze uit.', 'Het zijn oude bunkers.',
          'Mergel is een zachte gele steen. In de grotten kun je nu wandelen met een gids.'),
        W(P + 'venlo', 'Waarom staan er bij Venlo zoveel grote magazijnen?', 'Venlo ligt aan de Maas en vlak bij Duitsland.', 'Er wonen de meeste mensen van de hele provincie.', 'Er is een zeehaven.',
          'Vrachtwagens, treinen en schepen rijden vanuit Venlo snel door Europa.'),
        W(P + 'roermond', 'Waarom liggen er bij Roermond zoveel meren?', 'Mensen groeven er grind uit de grond.', 'Er smolt een grote gletsjer in de ijstijd.', 'Er lag tot kort geleden nog een stuk zee.',
          'Grind is nodig voor beton en wegen. De gaten liepen vol water. Nu varen er boten.'),
        W('nl:maas', 'Waarom kregen veel dorpen langs de Maas na 1995 een dijk?', 'In 1993 en 1995 liep veel land onder water.', 'De Maas wordt elk jaar zouter.', 'Er komen steeds meer schepen.',
          'In Limburg lagen er vroeger weinig dijken langs de Maas. Nu zijn er veel dijken bij gekomen.'),
        W(P + 'horst', 'Waarom kweken boeren rond Horst veel asperges?', 'Asperges groeien goed in losse zandgrond.', 'Asperges hebben juist veel zout water nodig.', 'Er groeit niets anders.',
          'Asperges groeien onder de grond. In los zand kunnen ze makkelijk groeien en geoogst worden.'),
        W('nl:zuid-limburg', 'Waarom is de grond in Zuid-Limburg zo goed voor akkers?', 'Er ligt een dikke laag vruchtbare löss.', 'Er ligt een dikke laag zeeklei van de Noordzee.', 'Er ligt bijna overal een dikke laag veen.',
          'Löss is heel fijn zand dat de wind in de ijstijd aanvoerde. Er groeien graan en suikerbieten op.'),
        W(P + 'sittard', 'Bij Sittard is Nederland heel smal. Hoe komt dat?', 'België en Duitsland liggen er dicht bij elkaar.', 'De zee komt daar tot aan het land.', 'Daar ligt een groot meer.',
          'Van de grens met België tot Duitsland is het hier maar een paar kilometer.'),
        W(P + 'weert', 'Waarom werd bij Weert de Zuid-Willemsvaart gegraven?', 'Zo konden schepen van Maastricht naar Den Bosch.', 'Zo kon het zeewater bij vloed het land in stromen.', 'Zo werd Weert een eiland.',
          'Het kanaal werd rond 1826 gegraven. Schepen hoefden zo niet meer over de grillige Maas.'),
    ]),
}
for sl, (_, ws) in OMGEVING.items():
    assert len(ws) == 10 and len({w['id'] for w in ws}) == 10, sl
    _rang = [0, 0, 0]
    for w in ws:
        lens = [len(w['a'])] + [len(f) for f in w['f']]
        assert len(set(lens)) == 3, (sl, w['id'], 'keuzes even lang')
        _rang[sum(l > lens[0] for l in lens[1:])] += 1
    assert max(_rang) <= 4, (sl, 'goed antwoord te vaak op dezelfde lengterang', _rang)


def voeg_omgeving_toe(lagen, maak_set):
    """Zet na elke provincieset in laag 4 de set 'landschap, wonen en werken' van die provincie."""
    laag = next(l for l in lagen if l['nr'] == 4)
    for sl, (prov, ws) in OMGEVING.items():
        sid = 'nl-4-omgeving-' + sl
        s = dict(maak_set(sid, prov + ': landschap, wonen en werken', [w['id'] for w in ws],
                          'Waarom ziet ' + prov + ' eruit zoals het is? Landschap, water, wonen en werken.'), waarom=ws)
        i = next(j for j, x in enumerate(laag['sets']) if x['id'] == 'nl-4-' + sl)
        laag['sets'].insert(i + 1, s)
