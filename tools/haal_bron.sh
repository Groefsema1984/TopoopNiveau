#!/bin/sh
# Haalt de Natural Earth-kaarten (publiek domein) op in tools/bron. Daarna: python3 tools/nl.py, eu.py, wereld.py
set -e
cd "$(dirname "$0")"; mkdir -p bron; cd bron
for n in ne_10m_admin_0_countries ne_10m_admin_1_states_provinces ne_10m_geography_marine_polys ne_10m_geography_regions_polys \
         ne_10m_lakes ne_10m_land ne_10m_populated_places ne_10m_rivers_europe ne_10m_rivers_lake_centerlines ne_50m_admin_0_countries ne_50m_land; do
  [ -f "$n.geojson" ] || curl -fsSL -o "$n.geojson" "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/$n.geojson"
done
