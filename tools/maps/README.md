# Location maps

`gen-maps.mjs` draws the four maps in `public/assets/map-*.svg`. It is not
part of the site and Vercel never runs it. Run it by hand only to add a place
or change how the maps look.

```sh
cd tools/maps
npm install
mkdir -p ne
curl -L -o ne/lakes.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson
npm run maps
```

Every map is 600 × 600 units and about 900 km across, centered on the place,
so the pin (drawn by `public/assets/style.css`, not by this script) always
sits in the middle. To add a place, add a line to `places` with its
longitude, latitude and the state or country to shade.

Data: Natural Earth land, country lines and lakes, and US state lines from
the US Census Bureau through the `us-atlas` package. Both are public domain.
