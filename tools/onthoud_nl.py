"""Zo onthoud je ze: korte geheugensteun of route per set van Nederland (ronde 4, uitleg vooraf).
Elke zin is nagekeken op feiten en met de taalcheck. Nooit het verboden woord (zie tools/verbodencheck.js): altijd "onthouden".
De bouw stopt als een set van Nederland geen tekst heeft."""

ONTHOUD = {
    'nl-0a': 'Nederland ligt aan de Noordzee. Aan de linkerkant is de zee, rechts ligt Duitsland en onder ons ligt België. '
             'De Waddeneilanden liggen als een rijtje bovenaan. Amsterdam is de hoofdstad en in Den Haag zit de regering.',
    'nl-0b': 'Begin boven en draai met de klok mee: Nooit Oorlog Zonder Wapens. Dat is noord, oost, zuid en west.',
    'nl-1': 'Leer de provincies in rijtjes. Bovenaan liggen Friesland en Groningen, met Drenthe eronder. '
            'Daaronder van links naar rechts: Noord-Holland, Flevoland en Overijssel. Dan Zuid-Holland, Utrecht en Gelderland. '
            'Onderaan liggen Zeeland, Noord-Brabant en Limburg, de lange smalle provincie helemaal onderaan.',
    'nl-2': 'Leer de hoofdsteden in dezelfde rijtjes als de provincies. Let op de lastige: de hoofdstad van Noord-Holland is Haarlem, '
            'die van Zuid-Holland is Den Haag en die van Flevoland is Lelystad. Groningen en Utrecht heten net als hun provincie.',
    'nl-3a': 'Zoek eerst de provincie en dan de stad. Veel grote steden liggen in de Randstad, in het westen van het land. '
             'Eindhoven, Tilburg, Breda en Helmond liggen alle vier in Noord-Brabant.',
    'nl-3b': 'Onthoud de volgorde van west naar oost met de beginletters: TV-TAS. '
             'Texel is het grootste eiland en ligt vlak bij Den Helder.',
    'nl-3c': 'Koppel elke streek aan een provincie. De Veluwe en de Achterhoek liggen in Gelderland, Twente in Overijssel '
             'en de Noordoostpolder in Flevoland. Zeeuws-Vlaanderen ligt onder de Westerschelde, West-Friesland rond Hoorn.',
    'nl-3d': 'Van boven naar beneden: de Waddenzee achter de eilanden, dan de Afsluitdijk, het IJsselmeer en het Markermeer. '
             'In Zeeland ligt de Oosterschelde boven en de Westerschelde onder.',
    'nl-3e': 'De Rijn komt bij Lobith ons land in en splitst zich in de Waal, de Neder-Rijn en de IJssel. '
             'De IJssel stroomt naar het noorden, de Waal naar het westen. De Maas komt uit het zuiden, door Limburg. '
             'Het Noordzeekanaal brengt schepen van Amsterdam naar zee, de Nieuwe Waterweg doet dat voor Rotterdam.',
    'nl-3g': 'Loop in gedachten van de kust naar het oosten. Eerst de duinen, dan klei en veen in het lage westen en noorden. '
             'In het midden liggen de rivieren, in het oosten en zuiden zand. Heuvels zijn er alleen in het zuiden van Limburg.',
    'nl-3h': 'Elke plek ligt daar met een reden. Kijk bij elke vraag wat er vlakbij ligt: een rivier, de zee, een dijk of hoge grond.',
    'nl-3k': 'Boven op de kaart is noord. Draai met de klok mee: Nooit Oorlog Zonder Wapens. '
             'Bij de schaal doe je keer: 3 centimeter op een kaart van 10 kilometer per centimeter is 30 kilometer.',
    'nl-3f': 'Aruba, Curaçao en Bonaire liggen vlak bij Venezuela: dat zijn de ABC-eilanden. '
             'Sint Maarten, Saba en Sint Eustatius liggen verder naar het noorden.',
    'nl-4-noord-holland': 'Begin bij Amsterdam en Haarlem. Langs de kust liggen Zandvoort, IJmuiden, Castricum en helemaal bovenaan Den Helder. '
                          'Aan het IJsselmeer en het Markermeer liggen Medemblik, Enkhuizen, Hoorn, Edam en Volendam.',
    'nl-4-zuid-holland': 'Begin bij Den Haag en Rotterdam. Langs de kust liggen Noordwijk, Katwijk en Hoek van Holland. '
                         'In het oosten liggen Gouda en Gorinchem, en Kinderdijk met zijn molens.',
    'nl-4-utrecht': 'Begin bij de stad Utrecht in het midden. Amersfoort ligt in het oosten en Woerden in het westen. '
                    'Rhenen en Wijk bij Duurstede liggen in het zuiden, aan de rivier.',
    'nl-4-zeeland': 'Begin bij Middelburg op Walcheren. Vlissingen ligt aan de Westerschelde. '
                    'Terneuzen en Hulst liggen in Zeeuws-Vlaanderen, onder de Westerschelde. Zierikzee ligt op Schouwen-Duiveland.',
    'nl-4-noord-brabant': "Begin bij 's-Hertogenbosch. In het westen liggen Bergen op Zoom en Roosendaal, "
                          'in het midden Breda en Tilburg, en in het zuidoosten Eindhoven en Helmond.',
    'nl-4-limburg': 'Limburg is lang en smal. Van boven naar beneden: Venray, Venlo, Roermond, Sittard en helemaal onderaan Maastricht. '
                    'Heerlen, Kerkrade en Vaals liggen in het zuidoosten.',
    'nl-4-gelderland': 'Begin bij Arnhem en Nijmegen, aan de Rijn en de Waal. Apeldoorn ligt op de Veluwe, Zutphen aan de IJssel '
                       'en Winterswijk helemaal in het oosten, in de Achterhoek.',
    'nl-4-overijssel': 'Begin bij Zwolle. In het oosten liggen de steden van Twente: Enschede, Hengelo, Almelo en Oldenzaal. '
                       'Deventer ligt aan de IJssel en Giethoorn in het noorden, tussen het water.',
    'nl-4-flevoland': 'Flevoland is nieuw land, gemaakt van de bodem van het water. Lelystad en Almere liggen aan de westkant. '
                      'Emmeloord ligt in de Noordoostpolder, en Urk was vroeger een eiland.',
    'nl-4-drenthe': 'Begin bij Assen in het noorden. Emmen ligt in het zuidoosten, Hoogeveen en Meppel in het zuidwesten. '
                    'Westerbork ligt in het midden.',
    'nl-4-friesland': 'Begin bij Leeuwarden. Harlingen ligt aan de Waddenzee, Dokkum in het noordoosten en Sneek tussen de Friese meren. '
                      'Workum, Hindeloopen en Stavoren liggen aan het IJsselmeer.',
    'nl-4-groningen': 'Begin bij de stad Groningen. Delfzijl ligt in het noordoosten aan de Eems, '
                      'Lauwersoog in het noordwesten aan de Waddenzee en Ter Apel helemaal in het zuidoosten.',
}
