"""Zo onthoud je ze: korte geheugensteun of route per set van Nederland (ronde 4, uitleg vooraf).
Elke zin is nagekeken op feiten en met de taalcheck. Nooit het verboden woord (zie tools/verbodencheck.js): altijd "onthouden".
De bouw stopt als een set van Nederland geen tekst heeft."""

ONTHOUD = {
    'nl-0a': 'Nederland ligt aan de Noordzee. Links is de zee. Rechts ligt Duitsland. Onder ligt België. '
             'De Waddeneilanden liggen als een rijtje bovenaan. Amsterdam is de hoofdstad. In Den Haag zit de regering.',
    'nl-0b': 'Begin boven en draai met de klok mee. Denk aan: Nooit Oorlog Zonder Wapens. Dat is noord, oost, zuid en west.',
    'nl-1': 'Leer de provincies in rijtjes. Bovenaan liggen Friesland en Groningen, met Drenthe eronder. '
            'Daaronder, van links: Noord-Holland, Flevoland, Overijssel. Dan Zuid-Holland, Utrecht en Gelderland. '
            'Onderaan liggen Zeeland, Noord-Brabant en Limburg. Limburg is lang en smal.',
    'nl-2': 'Leer de hoofdsteden in dezelfde rijtjes als de provincies. Let op de lastige hoofdsteden. Noord-Holland heeft Haarlem. '
            'Zuid-Holland heeft Den Haag. Flevoland heeft Lelystad. Groningen en Utrecht heten net als hun provincie.',
    'nl-3a': 'Zoek eerst de provincie en dan de stad. Veel grote steden liggen in de Randstad, in het westen. '
             'Eindhoven, Tilburg, Breda en Helmond liggen alle vier in Noord-Brabant.',
    'nl-3b': 'Onthoud de volgorde van west naar oost met de beginletters: TV-TAS. '
             'Texel is het grootste eiland en ligt vlak bij Den Helder.',
    'nl-3c': 'Koppel elke streek aan een provincie. De Veluwe en de Achterhoek liggen in Gelderland. Twente ligt in Overijssel. '
             'De Noordoostpolder ligt in Flevoland. Zeeuws-Vlaanderen ligt onder de Westerschelde, West-Friesland rond Hoorn. '
             'De Betuwe ligt tussen de rivieren. Het Gooi ligt rond Hilversum, de Peel bij Helmond. Zuid-Limburg heeft heuvels.',
    'nl-3d': 'Van boven naar beneden: eerst de Waddenzee achter de eilanden. Dan de Afsluitdijk, het IJsselmeer en het Markermeer. '
             'In Zeeland ligt de Oosterschelde boven en de Westerschelde onder. '
             'Daarboven liggen de Grevelingen en het Haringvliet. Het Hollands Diep ligt bij Moerdijk. '
             'Het Veluwemeer ligt tussen Flevoland en de Veluwe.',
    'nl-3e': 'De Rijn komt bij Lobith ons land in. Daarna splitst hij zich in de Waal, de Nederrijn en de IJssel. '
             'De IJssel stroomt naar het noorden, de Waal naar het westen. De Maas komt uit het zuiden, door Limburg. '
             'Het Noordzeekanaal brengt schepen van Amsterdam naar zee. De Nieuwe Waterweg doet dat voor Rotterdam. '
             'De Vecht stroomt door Overijssel naar het Zwarte Water.',
    'nl-3g': 'Loop in gedachten van de kust naar het oosten. Eerst de duinen. Dan klei en veen in het lage westen en noorden. '
             'In het midden liggen de rivieren, in het oosten en zuiden zand. Heuvels zijn er alleen in het zuiden van Limburg.',
    'nl-3h': 'Elke plek ligt daar met een reden. Kijk wat er vlakbij ligt: een rivier, de zee, een dijk of hoge grond.',
    'nl-3k': 'Boven op de kaart is noord. Draai met de klok mee: Nooit Oorlog Zonder Wapens. '
             'Bij de schaal doe je keer. Is 1 centimeter 10 kilometer? Dan is 3 centimeter 30 kilometer.',
    'nl-1-waarom': 'Elke provincie is anders. Kijk naar water, grond en taal.',
    'nl-2-waarom': 'Elke stad heeft een verhaal. Kijk naar het water en naar wat er gebeurde.',
    'nl-4-waarom': 'Een stad groeit door werk: een haven, een fabriek, een universiteit of de visserij.',
    'nl-3l': 'Een thematische kaart gaat over één ding: hoogte, mensen, bodem of weer. Kijk altijd eerst in de legenda.',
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
    'nl-4-noord-brabant': "Begin bij 's-Hertogenbosch. In het westen liggen Bergen op Zoom en Roosendaal. "
                          'In het midden liggen Breda en Tilburg. In het zuidoosten liggen Eindhoven en Helmond.',
    'nl-4-limburg': 'Limburg is lang en smal. Van boven naar beneden: Venray, Venlo, Roermond, Sittard en helemaal onderaan Maastricht. '
                    'Heerlen, Kerkrade en Vaals liggen in het zuidoosten.',
    'nl-4-gelderland': 'Begin bij Arnhem en Nijmegen, aan de Rijn en de Waal. Apeldoorn ligt op de Veluwe en Zutphen aan de IJssel. '
                       'Winterswijk ligt helemaal in het oosten, in de Achterhoek.',
    'nl-4-overijssel': 'Begin bij Zwolle. In het oosten liggen de steden van Twente: Enschede, Hengelo, Almelo en Oldenzaal. '
                       'Deventer ligt aan de IJssel en Giethoorn in het noorden, tussen het water.',
    'nl-4-flevoland': 'Flevoland is nieuw land, gemaakt van de bodem van het water. Lelystad en Almere liggen aan de westkant. '
                      'Emmeloord ligt in de Noordoostpolder, en Urk was vroeger een eiland.',
    'nl-4-drenthe': 'Begin bij Assen in het noorden. Emmen ligt in het zuidoosten, Hoogeveen en Meppel in het zuidwesten. '
                    'Westerbork ligt in het midden.',
    'nl-4-friesland': 'Begin bij Leeuwarden. Harlingen ligt aan de Waddenzee, Dokkum in het noordoosten en Sneek tussen de Friese meren. '
                      'Workum, Hindeloopen en Stavoren liggen aan het IJsselmeer.',
    'nl-4-groningen': 'Begin bij de stad Groningen. Delfzijl ligt in het noordoosten aan de Eems. '
                      'Lauwersoog ligt in het noordwesten aan de Waddenzee. Ter Apel ligt helemaal in het zuidoosten.',
}
# mijn schoolomgeving (waarom_omgeving.py): per provincie dezelfde denkstap
from waarom_omgeving import OMGEVING as _OMG
for _sl in _OMG:
    ONTHOUD['nl-4-omgeving-' + _sl] = 'Kijk eerst naar de grond en het water. Dan snap je hoe mensen er wonen en werken.'
