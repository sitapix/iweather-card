<div align="center">

# iWeather Card

A weather card for Home Assistant with an animated sky, hourly forecasts and up to 10 days of highs and lows.

[![Latest release](https://img.shields.io/github/v/release/sitapix/iweather-card?style=flat-square)](../../releases/latest)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?style=flat-square&logo=buymeacoffee&logoColor=black)](https://www.buymeacoffee.com/sitapix)

[Try the demo](https://sitapix.github.io/iweather-card/) · [Install](#install) · [Layouts](#layouts) · [Examples](docs/examples.md) · [Settings](docs/configuration.md) · [Privacy](#what-leaves-your-browser)

<p align="center">
  <a href="docs/images/hero.webp"><img src="docs/images/hero.webp" alt="Full page at sunset with hourly and daily forecasts, radar and weather readings." width="41%"></a>
  <a href="docs/images/home-day.webp"><img src="docs/images/home-day.webp" alt="Home view by day, with the clock and temperature above readings for rain, wind, humidity and air quality." width="26%"></a>
  <a href="docs/images/home-night.webp"><img src="docs/images/home-night.webp" alt="Home view at night, with the next four days’ forecasts below the temperature." width="26%"></a>
</p>

<p align="center">
  <a href="docs/images/sky-sunny.webp"><img src="docs/images/sky-sunny.webp" alt="Sunlight in a clear blue sky." width="11%"></a>
  <a href="docs/images/sky-rain.webp"><img src="docs/images/sky-rain.webp" alt="Rain streaks across the sky and droplets run down the forecast panels." width="11%"></a>
  <a href="docs/images/sky-snow.webp"><img src="docs/images/sky-snow.webp" alt="Snow falls beneath low clouds." width="11%"></a>
  <a href="docs/images/sky-night.webp"><img src="docs/images/sky-night.webp" alt="The moon and stars on a clear night." width="11%"></a>
  <a href="docs/images/sizes.webp"><img src="docs/images/sizes.webp" alt="Nine dashboard sizes, from one line of current weather to wide cards with room for the forecast." width="47%"></a>
</p>

</div>

## Install

You’ll need Home Assistant 2023.9.3 or later and a weather entity. No API key required.

### HACS

[![Open iWeather Card in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=sitapix&repository=iweather-card&category=plugin)

Install **iWeather Card** in HACS, then reload your browser.

To add it by hand, open **HACS → ⋮ → Custom repositories** and add `https://github.com/sitapix/iweather-card` as a **Dashboard** repository.

### Manual

1. Download the card files from the [latest release](../../releases/latest).
2. Copy **all the files** into `/config/www/iweather/`. The card loads its images, maps and translations from the same folder.
3. In **Settings → Dashboards → ⋮ → Resources**, add `/local/iweather/iweather-card.js` as a **JavaScript module**. Reload your browser.

For updates, replace the files and change the version in the resource URL to force a refresh. For example, use `/local/iweather/iweather-card.js?v=2`.

## Use

Edit your dashboard and choose **Add card → iWeather**. The editor starts with **Full page**. Check the suggested weather entity and save.

YAML defaults to **Expanded**. Replace `weather.home` with your entity ID.

```yaml
type: custom:iweather-card
entity: weather.home
```

<details>
<summary>Full page with radar and historical averages</summary>

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: page
place_name: St. Louis
averages: open-meteo
map: rainviewer
```

`place_name` changes the label. For [weather in another town](docs/configuration.md#weather-for-somewhere-else), choose a weather entity for that town and set its zone.

</details>

If your weather station only reports current conditions, [add a forecast provider](docs/examples.md#your-weather-station-with-a-forecast-provider) under **Data sources → Forecast**.

## Layouts

| Try it in the demo | `weather_layout` | What you get |
|---|---|---|
| [Strip](https://sitapix.github.io/iweather-card/#layout=strip) | `strip` | Current conditions on one line |
| [Compact](https://sitapix.github.io/iweather-card/#layout=compact) | `compact` | A small tile with the temperature, conditions and today’s high and low |
| [Expanded](https://sitapix.github.io/iweather-card/#layout=expanded) | `expanded` | Hourly and daily forecasts, with fewer details in short rows |
| [Home view](https://sitapix.github.io/iweather-card/#layout=homeview) | `homeview` | A large clock and temperature with a row of readings or a four-day forecast |
| [Full page](https://sitapix.github.io/iweather-card/#layout=page) | `page` | Forecasts, alerts, detail tiles and an optional weather map |

In **Home view**, swipe the bottom row to switch between readings and the forecast.

[Wall tablet setup](docs/examples.md#a-wall-tablet) · [Card sizes](docs/configuration.md#card-sizes) · [Appearance](docs/configuration.md#appearance)

## Detail tiles

In **Full page**, tap **Wind** for a compass and gust speeds, or **Moon** for a calendar of phases.

Tiles only appear when they have data. If one’s missing, check **Full page → Tiles** in the editor, then look under **Data sources** for any readings your weather entity doesn’t provide.

<details>
<summary>All 12 tiles and their data sources</summary>

| Tile | What it shows | Data source |
|---|---|---|
| `air_quality` | Index, category and comparison with yesterday when available | `air_quality_entity` or Open-Meteo |
| `wind` | Speed, direction and gusts on a compass | Wind speed, with direction and gusts when available |
| `moon` | Phase, next moonrise or moonset, and a calendar of phases | Calculated phase, with rise and set times for the forecast coordinates |
| `sun` | Next sunrise or sunset and the sun’s path | `sun.sun` at home, forecast coordinates for other locations |
| `uv` | UV index, risk level and sun protection guidance | UV index |
| `map` | Radar or forecast precipitation, wind, temperature or air quality | `map: rainviewer` or `map: local` |
| `feels_like` | How the temperature feels | Reported apparent temperature, or an estimate using the air temperature with humidity for heat index and wind speed for wind chill |
| `averages` | Today’s high relative to the usual high for this date, or recent precipitation compared with the average | `averages` |
| `precipitation` | Recent or expected precipitation and when rain or snow is next due | Forecast amounts or chances, with recent totals from a configured gauge |
| `visibility` | How far you can see and what may be limiting the view | Visibility |
| `humidity` | Relative humidity and dew point | Humidity, with dew point when available |
| `pressure` | Barometric pressure and its recent trend | Pressure, with history for the trend |

</details>

[Choose and reorder tiles](docs/configuration.md#tiles-and-sheets) · [Set up the map](docs/configuration.md#the-map)

## What leaves your browser

**Full page** can send your forecast coordinates to Open-Meteo and the National Weather Service. Map providers receive the area in view. These services can see your IP address. The other layouts get their weather from Home Assistant.

Set `local_only: true` to disable the built-in online services. The card still contacts any servers you specify in `map_tile_url` or `map_layers`. To keep map requests on your network, [use a local tile server](docs/configuration.md#local-only).

<details>
<summary>Services, location precision and refresh intervals</summary>

| When Full page requests data | Service and purpose | Location in the request |
|---|---|---|
| Forecast values are missing and `open_meteo_forecast` is on | Open-Meteo fills gaps, by default every 60 minutes while the card is visible. | Forecast coordinates rounded to about 100 m, plus time zone |
| Air quality tile is enabled without an AQI sensor | Open-Meteo supplies current and previous-day AQI and pollutant readings, refreshed hourly. | Forecast coordinates rounded to about 100 m |
| No alert sensors are set, and the entity uses NWS or Home Assistant’s country is the US or a covered territory | The National Weather Service supplies active alerts, checked every five minutes while visible. | Forecast coordinates rounded to about 10 m |
| `averages: open-meteo` | Open-Meteo supplies 1991–2020 averages, cached in the browser, and the last 30 days of precipitation, refreshed every six hours. | Forecast coordinates rounded to about 100 m |
| Online map | RainViewer supplies radar and coverage. The card checks for new images every five minutes by default. | Map area |
| Online map, one-hour forecast in the contiguous US | The Iowa Environmental Mesonet serves NOAA HRRR simulated radar at 15-minute intervals. The animated tile and open map share a run and check for updates every ten minutes while in use. | Map area |
| Online map, 12-hour precipitation forecast | Regional sources include NOAA’s HRRR archive at the University of Utah for the contiguous US and MET Norway for the Nordic region. Environment and Climate Change Canada supplies regional and global models. Open-Meteo provides a fallback. | Map area |
| Online map, wind, temperature or air quality | Open-Meteo supplies weather across the map. Over the US, southern Canada and northern Mexico, AirNow supplies measured air quality. | Map area for Open-Meteo. AirNow serves the same coverage file for every location. |
| Base map tiles | The online map uses OpenFreeMap and OpenStreetMap. The local weather map uses OpenStreetMap by default. A custom `map_tile_url` selects your tile server. | Map area |
| Custom overlays | Servers you configure in `map_layers` supply overlay tiles. | Map area |

</details>

## Support

[Troubleshooting](docs/examples.md#when-something-is-missing) · [Discussions](../../discussions) · [Report a bug](../../issues)

When reporting a bug, include your weather integration, layout and what you expected to see.

## Languages

The card and editor follow your Home Assistant language. They support English, Chinese (Simplified and Traditional), Czech, Danish, Dutch, Finnish, French, German, Italian, Japanese, Korean, Norwegian Bokmål, Polish, Portuguese, Spanish and Swedish. Other languages use English.

## Development

Use Node.js 22.18 or later and pnpm. The build puts the files for [manual installation](#manual) in `dist/`.

```sh
pnpm install --frozen-lockfile
pnpm dev     # Local demo and preview pages
pnpm check   # Type checks, lint, formatting, tests and production build
pnpm build   # Card and assets in dist/
pnpm demo    # Static demo and setup guide in _site/
```

Open the [local demo](http://127.0.0.1:4174/demo/) or the [preview pages](http://127.0.0.1:4174/demo/preview/). Before the first `pnpm check`, run `pnpm exec playwright install chromium-headless-shell firefox webkit`.

<details>
<summary>Benchmarks, assets and releases</summary>

- With the dev server running, `pnpm perf run` measures all 38 weather presets on desktop, phone and tablet, by day and night. Results go to `perf-results/`. Run browser tests separately so they don’t compete for the GPU.
- `pnpm compress` creates gzip and Brotli copies of scripts and styles. Run it after each build if your server uses them.
- `node scripts/clouds.ts` regenerates cloud images with `avifenc`. `node scripts/readme-images.ts` regenerates the screenshots with Chrome, ffmpeg and the libwebp tools.
- Push a version tag to create a draft release. Review the attached files before publishing.

[Performance guide](docs/weather-performance-2026-11-03.md) · [Firefox rain](docs/firefox-rain-performance-2026-11-03.md) · [Firefox glass](docs/firefox-glass-copy-performance-2026-11-03.md) · [GPU rain](docs/gpu-rain-performance-2026-11-04.md)

</details>

[Project glossary](docs/glossary.md) · [Design decisions](docs/adr)

## Credits

- Moon imagery from [NASA’s CGI Moon Kit](https://svs.gsfc.nasa.gov/4720), based on Lunar Reconnaissance Orbiter imagery (public domain).
- Forecasts, air quality and climate averages from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). US alerts from the [National Weather Service](https://www.weather.gov/) (public domain).
- Radar from [RainViewer](https://www.rainviewer.com/) (free for personal use with attribution). Air quality measurements from [AirNow](https://www.airnow.gov/).
- Precipitation forecasts from [NOAA HRRR](https://registry.opendata.aws/noaa-hrrr-pds/) via the [University of Utah](https://mesowest.utah.edu/html/hrrr/) and [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/GIS/model.phtml), [MET Norway](https://thredds.met.no/thredds/catalog/mepslatest/catalog.html) (MEPS, CC BY 4.0) and [Environment and Climate Change Canada](https://eccc-msc.github.io/open-data/msc-geomet/readme_en/) (Open Government Licence – Canada).
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Tiles from [OpenMapTiles](https://openmaptiles.org/) and [OpenFreeMap](https://openfreemap.org/). [MapLibre GL JS](https://maplibre.org/) ships with its BSD 3-Clause license.

## License

[MIT License](LICENSE)
