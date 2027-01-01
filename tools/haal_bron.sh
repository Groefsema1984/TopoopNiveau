#!/bin/sh
# Haalt de Natural Earth-kaarten (publiek domein) op in tools/bron. Daarna: python3 tools/nl.py, eu.py, wereld.py
set -e
cd "$(dirname "$0")"; mkdir -p bron; cd bron
for n in ne_10m_admin_0_countries ne_10m_admin_1_states_provinces ne_10m_geography_marine_polys ne_10m_geography_regions_polys \
         ne_10m_lakes ne_10m_lakes_europe ne_10m_land ne_10m_populated_places ne_10m_rivers_europe ne_10m_rivers_lake_centerlines ne_50m_admin_0_countries ne_50m_land; do
  [ -f "$n.geojson" ] || curl -fsSL -o "$n.geojson" "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/$n.geojson"
done
# Landschappen van Nederland: Fysisch Geografische Regio's van RVO via PDOK (publiek domein)
[ -f fgr.geojson ] || curl -fsSL -o fgr.geojson "https://service.pdok.nl/rvo/fysisch-geografische-regios/wfs/v1_0?service=WFS&version=2.0.0&request=GetFeature&typeNames=fysischgeografischeregios:fysischgeografischeregios&outputFormat=application/json&srsName=EPSG:4326"
# Vijfheerenlanden ging in 2019 van Zuid-Holland naar Utrecht; Natural Earth heeft nog de oude grens (Kadaster via PDOK)
[ -f vijfheerenlanden.geojson ] || curl -fsSL -o vijfheerenlanden.geojson "https://service.pdok.nl/kadaster/bestuurlijkegebieden/wfs/v1_0?service=WFS&version=2.0.0&request=GetFeature&typeNames=bestuurlijkegebieden:Gemeentegebied&outputFormat=application/json&srsName=EPSG:4326&filter=%3CFilter%3E%3CPropertyIsEqualTo%3E%3CPropertyName%3Enaam%3C/PropertyName%3E%3CLiteral%3EVijfheerenlanden%3C/Literal%3E%3C/PropertyIsEqualTo%3E%3C/Filter%3E"
