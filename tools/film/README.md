# Uitlegfilm voor ouders

`opname.js` neemt de uitlegfilm op met Playwright: links een uitlegpaneel in de huisstijl, rechts de echte app. Geen stem, alle uitleg staat in beeld.

```
python3 src/build.py
python3 -m http.server 8765 --bind 127.0.0.1 &
cd tools/film && node opname.js        # maakt opname.webm en tijden.json
ffmpeg -ss <begin uit tijden.json> -i opname.webm -vf fps=30 -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart -an uitleg-topo-v1.mp4
```

De film zelf (mp4) staat niet in git.
