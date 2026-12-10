"""Provincies, hoofdsteden en plaatsen van Nederland. Coördinaten (breedte, lengte) in graden, op ongeveer 1 km nauwkeurig:
genoeg voor een stip op de topokaart. Uitbreiden = een regel toevoegen; de build zet het op de kaart."""
import re, unicodedata


def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


PROVINCIES = {
    'Groningen': 'Helemaal in het noordoosten, boven Drenthe.',
    'Friesland': 'In het noorden, met de Friese meren en vier Waddeneilanden.',
    'Drenthe': 'Tussen Groningen en Overijssel, met hunebedden.',
    'Overijssel': 'In het oosten, met Twente en de stad Zwolle.',
    'Flevoland': 'De jongste provincie, gemaakt uit het IJsselmeer.',
    'Gelderland': 'De grootste provincie, met de Veluwe.',
    'Utrecht': 'De kleine provincie in het midden van het land.',
    'Noord-Holland': 'In het westen, boven Zuid-Holland, met Amsterdam.',
    'Zuid-Holland': 'In het westen, met Rotterdam en Den Haag.',
    'Zeeland': 'In het zuidwesten, met eilanden en zeearmen.',
    'Noord-Brabant': 'In het zuiden, tegen België.',
    'Limburg': 'De lange smalle provincie in het zuidoosten.',
}

# naam: (breedte, lengte, provincie)
HOOFDSTEDEN = {
    'Amsterdam': (52.370, 4.895, 'Noord-Holland'),
    'Groningen': (53.219, 6.567, 'Groningen'),
    'Leeuwarden': (53.201, 5.799, 'Friesland'),
    'Assen': (52.993, 6.564, 'Drenthe'),
    'Zwolle': (52.512, 6.094, 'Overijssel'),
    'Lelystad': (52.518, 5.471, 'Flevoland'),
    'Arnhem': (51.985, 5.899, 'Gelderland'),
    'Utrecht': (52.091, 5.122, 'Utrecht'),
    'Haarlem': (52.387, 4.646, 'Noord-Holland'),
    'Den Haag': (52.070, 4.300, 'Zuid-Holland'),
    'Middelburg': (51.499, 3.614, 'Zeeland'),
    "'s-Hertogenbosch": (51.697, 5.304, 'Noord-Brabant'),
    'Maastricht': (50.851, 5.691, 'Limburg'),
}

# per provincie: (naam, breedte, lengte). De hoofdstad staat er steeds bij, zodat een provincieset compleet is.
PLAATSEN = {
    'Noord-Holland': [
        ('Amsterdam', 52.370, 4.895), ('Haarlem', 52.387, 4.646), ('Zaandam', 52.439, 4.826), ('Alkmaar', 52.632, 4.748),
        ('Hoorn', 52.643, 5.060), ('Den Helder', 52.959, 4.760), ('Hilversum', 52.223, 5.176), ('Purmerend', 52.505, 4.959),
        ('Amstelveen', 52.304, 4.860), ('Hoofddorp', 52.303, 4.689), ('Enkhuizen', 52.703, 5.291), ('IJmuiden', 52.459, 4.619),
        ('Heerhugowaard', 52.669, 4.836), ('Schagen', 52.787, 4.799), ('Edam', 52.513, 5.048), ('Volendam', 52.495, 5.071),
        ('Bussum', 52.274, 5.161), ('Weesp', 52.308, 5.042), ('Zandvoort', 52.372, 4.533), ('Medemblik', 52.771, 5.106),
        ('Beverwijk', 52.487, 4.657), ('Castricum', 52.548, 4.669), ('Huizen', 52.299, 5.242), ('Den Burg', 53.054, 4.797),
    ],
    'Zuid-Holland': [
        ('Den Haag', 52.070, 4.300), ('Rotterdam', 51.922, 4.479), ('Leiden', 52.160, 4.494), ('Dordrecht', 51.813, 4.690),
        ('Zoetermeer', 52.060, 4.494), ('Delft', 52.012, 4.357), ('Gouda', 52.012, 4.711), ('Alphen aan den Rijn', 52.129, 4.656),
        ('Schiedam', 51.919, 4.399), ('Vlaardingen', 51.912, 4.342), ('Spijkenisse', 51.845, 4.329), ('Gorinchem', 51.834, 4.974),
        ('Katwijk', 52.201, 4.416), ('Noordwijk', 52.236, 4.433), ('Hellevoetsluis', 51.832, 4.133), ('Brielle', 51.902, 4.162),
        ('Hoek van Holland', 51.977, 4.133), ('Capelle aan den IJssel', 51.929, 4.578), ('Rijswijk', 52.036, 4.325),
        ('Naaldwijk', 51.994, 4.210), ('Ridderkerk', 51.872, 4.603), ('Lisse', 52.258, 4.557),
        ('Kinderdijk', 51.884, 4.640),
    ],
    'Utrecht': [
        ('Utrecht', 52.091, 5.122), ('Amersfoort', 52.156, 5.389), ('Veenendaal', 52.028, 5.559), ('Nieuwegein', 52.029, 5.081),
        ('Zeist', 52.090, 5.233), ('Houten', 52.033, 5.168), ('Woerden', 52.086, 4.883), ('Soest', 52.174, 5.292),
        ('IJsselstein', 52.020, 5.043), ('Maarssen', 52.135, 5.040), ('Rhenen', 51.959, 5.568), ('Wijk bij Duurstede', 51.974, 5.343),
        ('Baarn', 52.212, 5.288), ('Bunschoten', 52.243, 5.373), ('Doorn', 52.033, 5.344), ('Breukelen', 52.172, 5.001),
        ('Montfoort', 52.046, 4.952), ('Vianen', 51.992, 5.092), ('Leerdam', 51.893, 5.092),
    ],
    'Zeeland': [
        ('Middelburg', 51.499, 3.614), ('Vlissingen', 51.442, 3.573), ('Goes', 51.504, 3.889), ('Terneuzen', 51.336, 3.828),
        ('Hulst', 51.280, 4.053), ('Zierikzee', 51.650, 3.918), ('Veere', 51.548, 3.667), ('Domburg', 51.564, 3.497),
        ('Yerseke', 51.494, 4.050), ('Sluis', 51.308, 3.386), ('Breskens', 51.396, 3.553), ('Tholen', 51.532, 4.221),
        ('Brouwershaven', 51.727, 3.912), ('Westkapelle', 51.529, 3.439), ('Axel', 51.267, 3.908), ('Oostburg', 51.326, 3.488),
    ],
    'Noord-Brabant': [
        ("'s-Hertogenbosch", 51.697, 5.304), ('Eindhoven', 51.441, 5.478), ('Tilburg', 51.560, 5.091), ('Breda', 51.589, 4.776),
        ('Helmond', 51.481, 5.661), ('Oss', 51.765, 5.518), ('Roosendaal', 51.531, 4.465), ('Bergen op Zoom', 51.495, 4.288),
        ('Waalwijk', 51.683, 5.070), ('Oosterhout', 51.645, 4.860), ('Uden', 51.661, 5.619), ('Veghel', 51.617, 5.549),
        ('Boxtel', 51.591, 5.329), ('Valkenswaard', 51.351, 5.459), ('Etten-Leur', 51.570, 4.636), ('Cuijk', 51.729, 5.879),
        ('Veldhoven', 51.419, 5.405), ('Deurne', 51.464, 5.796), ('Heusden', 51.731, 5.138), ('Kaatsheuvel', 51.658, 5.038),
        ('Willemstad', 51.693, 4.437), ('Woudrichem', 51.814, 5.001),
    ],
    'Limburg': [
        ('Maastricht', 50.851, 5.691), ('Venlo', 51.370, 6.172), ('Roermond', 51.194, 5.987), ('Heerlen', 50.888, 5.979),
        ('Sittard', 51.000, 5.869), ('Geleen', 50.974, 5.829), ('Kerkrade', 50.866, 6.063), ('Weert', 51.252, 5.706),
        ('Venray', 51.526, 5.974), ('Valkenburg', 50.865, 5.832), ('Vaals', 50.771, 6.019), ('Gennep', 51.698, 5.973),
        ('Echt', 51.104, 5.873), ('Brunssum', 50.947, 5.971), ('Thorn', 51.161, 5.842), ('Horst', 51.454, 6.052),
    ],
    'Gelderland': [
        ('Arnhem', 51.985, 5.899), ('Nijmegen', 51.842, 5.853), ('Apeldoorn', 52.211, 5.969), ('Ede', 52.040, 5.665),
        ('Doetinchem', 51.965, 6.289), ('Harderwijk', 52.342, 5.621), ('Zutphen', 52.138, 6.201), ('Tiel', 51.887, 5.429),
        ('Wageningen', 51.969, 5.665), ('Barneveld', 52.140, 5.585), ('Winterswijk', 51.972, 6.720), ('Culemborg', 51.955, 5.227),
        ('Zaltbommel', 51.810, 5.247), ('Elburg', 52.447, 5.834), ('Nijkerk', 52.220, 5.486), ('Epe', 52.348, 5.984),
        ('Lochem', 52.159, 6.411), ('Groenlo', 52.041, 6.611), ('Lobith', 51.863, 6.118), ('Hattem', 52.475, 6.064),
    ],
    'Overijssel': [
        ('Zwolle', 52.512, 6.094), ('Enschede', 52.221, 6.894), ('Hengelo', 52.266, 6.793), ('Almelo', 52.357, 6.663),
        ('Deventer', 52.255, 6.163), ('Kampen', 52.555, 5.911), ('Oldenzaal', 52.313, 6.929), ('Hardenberg', 52.576, 6.619),
        ('Rijssen', 52.308, 6.517), ('Raalte', 52.386, 6.276), ('Steenwijk', 52.787, 6.119), ('Giethoorn', 52.740, 6.077),
        ('Ommen', 52.521, 6.421), ('Nijverdal', 52.361, 6.464), ('Haaksbergen', 52.156, 6.739), ('Genemuiden', 52.624, 6.040),
    ],
    'Flevoland': [
        ('Lelystad', 52.518, 5.471), ('Almere', 52.370, 5.214), ('Dronten', 52.525, 5.718), ('Emmeloord', 52.711, 5.749),
        ('Zeewolde', 52.331, 5.540), ('Urk', 52.662, 5.601), ('Biddinghuizen', 52.455, 5.694), ('Marknesse', 52.712, 5.862),
    ],
    'Drenthe': [
        ('Assen', 52.993, 6.564), ('Emmen', 52.786, 6.897), ('Hoogeveen', 52.723, 6.477), ('Meppel', 52.696, 6.194),
        ('Coevorden', 52.661, 6.741), ('Roden', 53.138, 6.427), ('Beilen', 52.863, 6.514), ('Borger', 52.925, 6.793),
        ('Westerbork', 52.850, 6.608), ('Klazienaveen', 52.727, 6.991), ('Zuidlaren', 53.094, 6.682), ('Dwingeloo', 52.834, 6.370),
    ],
    'Friesland': [
        ('Leeuwarden', 53.201, 5.799), ('Sneek', 53.033, 5.659), ('Drachten', 53.106, 6.099), ('Heerenveen', 52.960, 5.920),
        ('Harlingen', 53.175, 5.422), ('Franeker', 53.187, 5.541), ('Dokkum', 53.326, 5.998), ('Bolsward', 53.064, 5.531),
        ('Joure', 52.966, 5.790), ('Lemmer', 52.844, 5.711), ('Wolvega', 52.875, 5.998), ('Workum', 52.979, 5.446),
        ('Hindeloopen', 52.942, 5.401), ('Stavoren', 52.885, 5.362), ('Sloten', 52.895, 5.645), ('Burgum', 53.192, 5.991),
    ],
    'Groningen': [
        ('Groningen', 53.219, 6.567), ('Delfzijl', 53.330, 6.919), ('Appingedam', 53.322, 6.858), ('Hoogezand', 53.162, 6.761),
        ('Veendam', 53.106, 6.879), ('Winschoten', 53.144, 7.034), ('Stadskanaal', 52.989, 6.950), ('Ter Apel', 52.876, 7.070),
        ('Leek', 53.162, 6.377), ('Zuidhorn', 53.247, 6.405), ('Winsum', 53.330, 6.519), ('Uithuizen', 53.408, 6.671),
        ('Haren', 53.173, 6.605), ('Lauwersoog', 53.405, 6.213),
    ],
}

GROTE_PLAATSEN = ['Rotterdam', 'Eindhoven', 'Tilburg', 'Almere', 'Breda', 'Nijmegen', 'Apeldoorn', 'Enschede', 'Amersfoort',
                  'Zaandam', 'Dordrecht', 'Leiden', 'Zoetermeer', 'Delft', 'Alkmaar', 'Hilversum', 'Deventer', 'Venlo',
                  'Heerlen', 'Emmen', 'Den Helder', 'Hoorn', 'Vlissingen', 'Helmond', 'Oss', 'Roosendaal', 'Sittard',
                  'Hengelo', 'Amstelveen', 'Gouda']
