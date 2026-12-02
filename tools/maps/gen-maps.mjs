// Generates the location maps for kevinpi.dev as small static SVG files.
// Each map is the same size and the same scale (about 900 km across), centred
// on the place, so the pin always sits in the middle and the maps compare.
//
// Sources: Natural Earth 1:50m land and 1:10m lakes (public domain), via the
// world-atlas npm package and the natural-earth-vector repository; US state
// lines from the us-atlas npm package (US Census Bureau, public domain).
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoAzimuthalEqualArea, geoPath, geoGraticule, geoDistance } from "d3-geo";
import { feature, mesh } from "topojson-client";

const require = createRequire(import.meta.url);
const world = require("world-atlas/countries-50m.json");
const worldLand = require("world-atlas/land-50m.json");
const us = require("us-atlas/states-10m.json");
const lakesAll = JSON.parse(fs.readFileSync("ne/lakes.geojson", "utf8"));   // see README.md

const SIZE = 600;            // viewBox units, square
const SPAN_KM = 900;         // ground distance across the map
const R = 6371;              // earth radius, km

const colors = {
  land: "#e2e2dc",
  home: "#d2d2cb",           // the state or country the place is in
  line: "#f3f3f0",           // borders, drawn in the paper colour
  grid: "#d9d9d3",
};

const land = feature(worldLand, worldLand.objects.land);
const countries = feature(world, world.objects.countries);
const countryLines = mesh(world, world.objects.countries, (a, b) => a !== b);
const states = feature(us, us.objects.states);
const stateLines = mesh(us, us.objects.states, (a, b) => a !== b);

const places = [
  { slug: "scotts-valley", lon: -122.0147, lat: 37.0511, home: () => states.features.find((f) => f.properties.name === "California") },
  { slug: "mclean",        lon: -77.1773,  lat: 38.9339, home: () => states.features.find((f) => f.properties.name === "Virginia") },
  { slug: "boston",        lon: -71.0589,  lat: 42.3601, home: () => states.features.find((f) => f.properties.name === "Massachusetts") },
  { slug: "warsaw",        lon: 21.0122,   lat: 52.2297, home: () => countries.features.find((f) => f.properties.name === "Poland") },
];

// Round to one decimal and drop points that land on the one before them.
function tidy(d) {
  if (!d) return "";
  return d
    .replace(/-?\d+\.\d+/g, (n) => (Math.round(parseFloat(n) * 10) / 10).toString())
    .replace(/L(-?[\d.]+),(-?[\d.]+)(?=L\1,\2(?![\d.]))/g, "");
}

for (const place of places) {
  const scale = (SIZE / (SPAN_KM / R));
  const projection = geoAzimuthalEqualArea()
    .rotate([-place.lon, -place.lat])
    .scale(scale)
    .translate([SIZE / 2, SIZE / 2])
    .clipExtent([[0, 0], [SIZE, SIZE]]);
  const path = geoPath(projection).digits(1);

  // Only lakes near the place, so the file stays small.
  const near = (f) => {
    const [[x0, y0], [x1, y1]] = geoPath().bounds(f);
    const c = [(x0 + x1) / 2, (y0 + y1) / 2];
    return geoDistance(c, [place.lon, place.lat]) * R < 1200 + geoDistance([x0, y0], [x1, y1]) * R / 2;
  };
  const lakes = { type: "FeatureCollection", features: lakesAll.features.filter((f) => f.properties.scalerank <= 6 && near(f)) };
  const nearLand = {
    type: "MultiPolygon",
    coordinates: land.features[0].geometry.coordinates.filter((rings) => near({ type: "Polygon", coordinates: rings })),
  };

  const home = place.home();
  const grat = geoGraticule().step([2, 2]).extent([[-180, -80], [180, 80.01]]);

  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">`,
    `<defs><clipPath id="home"><path d="${tidy(path(home))}"/></clipPath></defs>`,
    `<path d="${tidy(path(grat()))}" fill="none" stroke="${colors.grid}" stroke-width="1"/>`,
    `<path d="${tidy(path(nearLand))}" fill="${colors.land}"/>`,
    `<path d="${tidy(path(nearLand))}" fill="${colors.home}" clip-path="url(#home)"/>`,
    `<path d="${tidy(path(lakes))}" fill="${colors.line}"/>`,
    `<path d="${tidy(path(stateLines))}" fill="none" stroke="${colors.line}" stroke-width="1.5" stroke-linejoin="round"/>`,
    `<path d="${tidy(path(countryLines))}" fill="none" stroke="${colors.line}" stroke-width="2.5" stroke-linejoin="round"/>`,
    `</svg>`,
  ];
  const svg = parts.join("\n") + "\n";
  fs.writeFileSync(`../../public/assets/map-${place.slug}.svg`, svg);
  console.log(place.slug, (svg.length / 1024).toFixed(1) + " KB");
}
