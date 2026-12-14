# Configuration

Look up a YAML option, its default, and what it changes. The visual editor shows the settings that apply to your layout and saves values that differ from the defaults. If you switch layouts, hidden settings keep their values.

- [Card](#card)
- [Forecast](#forecast)
- [Full page](#full-page)
- [Appearance](#appearance)
- [Units](#units)
- [Data sources](#data-sources)
- [Advanced](#advanced)
- [Home view](#home-view)
- [The full-page layout](#the-full-page-layout)
- [Tiles and sheets](#tiles-and-sheets)
- [Alerts](#alerts)
- [Averages](#averages)
- [Next-hour precipitation](#next-hour-precipitation)
- [The map](#the-map)
- [Filling the forecast](#filling-the-forecast)
- [Local only](#local-only)
- [Card sizes](#card-sizes)
- [Styling](#styling)

## Card

| Option | Default | Description |
|---|---|---|
| `entity` | required | Any `weather.*` entity |
| `weather_layout` | `expanded` | `expanded`, `page`, `homeview`, `compact` or `strip`. See [card sizes](#card-sizes). |

New cards in the visual picker start with **Full page**. YAML without a layout uses **Expanded**. Older cards saved with `weather_layout: auto` now use Expanded too. You can remove that line. In a masonry view, this changes the default height from 280 to 700 px.

Choose **Full page** to see **Map and online services** and **Alerts and sensors**. The preview highlights the part of the card you’re editing.

## Forecast

| Option | Default | Description |
|---|---|---|
| `show_forecast` | `true` | Hourly forecast |
| `forecast_hours` | `24` | Hourly entries, 2–48. Sunrise and sunset sit between them. |
| `show_daily` | `true` | Daily list |
| `forecast_days` | `10` | Maximum days to show, 1–10. The Expanded preset in Quick setup sets this to 5. |
| `show_high_low` | `true` | Today's high and low under the condition |
| `weather_mode` | `auto` | The hourly view to start in: `conditions`, `rain`, `wind`, or `auto`, which opens on Conditions |

## Full page

These apply to the `page` layout.

| Option | Default | Description |
|---|---|---|
| `size` | `standard` | How large the page draws: `standard`, `large` (a quarter larger) or `extra_large` (half as large again), for a screen seen from across a room. Text, tiles and gaps scale together, so fewer columns fit. |
| `top_padding` | `50` | Space above the current weather, as a percentage of the original spacing: `0`–`200`. The default halves it; `100` restores the original. Text size and the gap below the weather stay the same. |
| `sheet_style` | `auto` | How a tile opens its details: `auto` (a sheet on a phone, a popover anywhere larger), `sheet` or `popover`. A sheet slides up from the foot of the screen, and goes when pulled down by a finger or a mouse. |
| `tiles` | all, in the default order | The [tiles](#tiles-and-sheets) to show, in this order |
| `alert_entities` | none | Sensors or binary sensors with weather alerts. Without them, the page shows the National Weather Service's alerts in the United States. See [Alerts](#alerts). |
| `next_hour_entity` | none | A weather entity whose forecast steps less than an hour, or a sensor listing minute-by-minute precipitation. See [Next-hour precipitation](#next-hour-precipitation). |
| `air_quality_entity` | none | A sensor reporting an air quality index. Without one, the `page` layout shows Open-Meteo's US index for the weather's place |
| `air_quality_scale` | `auto` | The scale that sensor reports on: `auto`, `us`, `at`, `ca`, `cn`, `de`, `es`, `eu`, `fr`, `ie`, `in`, `kr`, `mx`, `sg` or `uk`. `auto` goes by the sensor's name, such as `aqhi` or `daqi`, and otherwise the US scale |
| `averages` | none | `open-meteo`, or a temperature sensor whose long-term statistics cover at least two years. See [Averages](#averages). |
| `local_only` | `false` | Turn off the built-in online services. Custom tile and overlay URLs still apply. See [Local only](#local-only). |
| `open_meteo_forecast` | `true` | Fill what your entity's forecast leaves out. `false` never asks. See [Filling the forecast](#filling-the-forecast). |
| `forecast_refresh_minutes` | `60` | Minutes between supplemental Open-Meteo forecast requests while visible: a whole number from 15 to 360. The browser's saved forecast uses the same interval. Does not change Home Assistant forecasts or the map's forecast grids. |
| `radar_refresh_minutes` | `5` | Minutes between RainViewer frame checks while visible: a whole number from 1 to 60. Checking more often cannot make the provider publish new frames sooner. |
| `map` | none | `rainviewer` adds radar and the wind across the map (recommended), `local` uses Home Assistant data, and `none` or `false` shows no map. See [The map](#the-map). |
| `map_wind_animation` | `true` | Animate wind on the tile. Turn it off to show wind motion only when you open the map. |
| `map_precipitation_animation` | `true` | Play the precipitation outlook on the tile. Turn it off to show the latest radar image. See [the map](#the-map). |

| `map_tile_url` | OpenStreetMap | Custom base map. Use an `https` URL with `{z}`, `{x}` and `{y}`, such as `https://tiles.example.com/{z}/{x}/{y}.png`. The card shows your tiles as they come on every theme, so pick dark ones for a dark theme. |
| `map_layers` | none | Tile overlays for each map kind from any service: `precipitation`, `wind`, `air_quality` and `temperature`, each an `https` URL with `{z}`, `{x}` and `{y}` |

## Home view

These apply to the `homeview` layout. See [The home view](#the-home-view).

| Option | Default | Description |
|---|---|---|
| `homeview_row` | `days` | Start with the next four days (`days`) or current readings (`details`). Swipe to switch. |
| `show_clock` | `true` | The time at the upper right |
| `glass_refraction` | `true` | Draw the temperature as glass that bends the sky behind it. `false`, `low_power`, or a browser without WebGL shows plain figures in the sky's colour. |
| `show_high_low` | `true` | Today's high and low under the condition |
| `glass_strength` | `standard` | How deep the glass temperature is cut and how far it bends the sky: `subtle`, `standard` or `strong`, or `clear` for the deepest cut without the white tint, which is harder to read over a dark sky |
| `sheet_style` | `auto` | How a column opens its details: `auto` (a sheet on a phone, a popover anywhere larger), `sheet` or `popover`. |
| `air_quality_entity` | none | A sensor reporting an air quality index, shown among the readings |
| `alert_entities` | none | Sensors or binary sensors with weather alerts. An alert above minor severity replaces the condition. See [Alerts](#alerts). |
| `next_hour_entity` | none | Minute-by-minute precipitation. The chart replaces the row if rain or snow is falling or due within 50 minutes. See [Next-hour precipitation](#next-hour-precipitation). |

<a id="look"></a>

## Appearance

| Option | Default | Description |
|---|---|---|
| `show_name` | `true` | Show the location name |
| `name` | entity name | Location shown above the temperature |
| `font` | `auto` | Choose under **Appearance → Font**. `auto` uses the device’s system font, with a rounded preference in Home view. `theme` follows the Home Assistant dashboard font. `rounded` uses the rounded system font in every layout where supported. `custom` uses `font_family`. |
| `font_family` | none | One font name for **Custom…**, such as `Georgia`. Use a font installed on the viewing device or loaded by the dashboard. A blank name uses Automatic. An unavailable font falls back to the device’s system font. |
| `place_name` | none | Your town or city, for the `page` layout. It heads the page under Home Assistant's name for your home, with a location arrow, and names the map's pin when the weather is for somewhere more than 10 km from home. Unset, the page shows `name` alone and the pin goes unnamed away from home, unless a [`zone`](#weather-for-somewhere-else) names them. The card asks no service to look your place up. |
| `weather_scene` | `true` | Live sky, clouds, sun, moon, rain and snow |
| `weather_animation` | `true` | Animate the sky. Off when your system asks for reduced motion. |
| `glass_refraction` | `true` | Show the sky refracted through raindrops on the panels. Off keeps moving droplets, highlights and shadows, while reducing rendering work. |
| `low_power` | `false` | For a wall tablet or an older screen: a softer sky, at most 20 frames a second, a third of the rain and snow, and no drops on the panels |
| `haptics` | `moon` | `moon`: a light tick for each mark the moon’s timeline passes as it scrolls, and a firmer one at each midnight; the menu at the top of a sheet on a phone ticks too, as a held finger passes each sheet in it. `all` adds a tap as views and days change, charts are read, tiles are pressed and the map is moved. `off` gives none. The Home Assistant app gives it; in a browser, only with Vibrate turned on in your profile. |
| `tap_action` | more-info | What tapping the current weather does, as a [Home Assistant action](https://www.home-assistant.io/dashboards/actions/). |
| `hold_action` | none | What holding it does. |
| `double_tap_action` | none | What double-tapping it does. |

## Units

| Option | Default | Description |
|---|---|---|
| `temperature_unit` | `auto` | `°C` or `°F`. `auto` uses the weather entity's units. |
| `wind_speed_unit` | `auto` | `mph`, `km/h`, `m/s`, `bft` (Beaufort force) or `kn` |
| `precipitation_unit` | `auto` | `in` or `mm`. Inches read in steps of .05″, millimetres whole, and a trace as `<.05″` or `<1 mm`. |
| `pressure_unit` | `auto` | `mbar`, `inHg`, `mmHg`, `hPa` or `kPa` |
| `distance_unit` | `auto` | Visibility in `mi` or `km` |

The pressure, wind, visibility, precipitation, averages and conditions sheets end with **Options**, where each of their units can be picked from a menu: the system's own with a mouse or trackpad, and the card's glass menu under a finger. A unit picked there is kept in the browser and shown on that device in place of the card's setting, until the card's setting for that unit changes.

## Data sources

| Option | Default | Description |
|---|---|---|
| `forecast_entity` | none | Another weather entity that fills in what yours lacks: forecast types it doesn't provide, such as hourly alongside a daily-only integration; details it leaves out, such as rain chance, UV or gusts, matched hour by hour; and readings now, such as UV or pressure. The card converts them into your entity's units. |
| `condition_entity` | none | The condition from another weather entity, or from a `sensor`, `input_select` or `select` whose state is a Home Assistant condition (`sunny`, `rainy`, …) |
| `temperature_entity`, `apparent_temperature_entity`, `humidity_entity`, `dew_point_entity`, `pressure_entity`, `uv_index_entity`, `wind_speed_entity`, `wind_gust_speed_entity`, `wind_bearing_entity`, `visibility_entity`, `cloud_coverage_entity`, `precipitation_entity` | none | A `sensor`, `input_number`, `number` or `weather` entity for any reading. It replaces your weather entity's value, or supplies one the integration doesn't provide. |

The card converts values from the source's unit. Wind direction may be degrees or a compass point. A rain gauge or rain-rate sensor as `precipitation_entity` also gives the precipitation tile what fell in the last 6 hours, or the last 24 when nothing fell in the 6. If the rate sensor was unavailable for part of that period, `≥` marks the amount measured during the known intervals. A partial day does not count as a measured 24-hour total.

Each reading now comes from the first source that has it: its sensor above, your weather entity, `forecast_entity`, then the forecast for the hour under way, which includes `forecast_entity`'s hours and Open-Meteo's. Every tile, sheet and the sky read the same values.

- **Dew point:** when your entity doesn't report one, the card works it out from the temperature and humidity, as long as both come from the same source, so it agrees with the humidity shown beside it. Otherwise it takes the forecast's.
- **Gusts:** a gust from another source is never shown below the wind now.
- **Values that mean "none":** a share outside 0–100% (such as a −99% chance of rain), a negative UV index, or a gust of 0 in a wind counts as missing, and is filled in like one.
- **Conditions:** one outside Home Assistant's set shows as the integration writes it, and the sky and its symbols follow the nearest of Home Assistant's, read from English words such as "light rain", "thunderstorm", "mist" or "overcast clouds". Words that name no weather the card knows show an overcast sky. An entity with no condition (`unknown`) still shows its readings, and takes a condition from `forecast_entity` or the hour under way when either has one. `condition_entity` sets one outright.
- **Days:** a daily forecast stamped at midnight belongs to the date it names, in whatever zone it's written, so days stamped at midnight UTC don't fall a day early west of it.

## Advanced

| Option | Default | Description |
|---|---|---|
| `zone` | your entity's own place, else home | The zone the weather is for, such as `zone.paris`. See [Weather for somewhere else](#weather-for-somewhere-else). |
| `time_zone` | Your profile's | IANA zone for forecast hours, such as `America/Chicago`. Unset, it follows your profile's time zone setting: your device's, or Home Assistant's. |

### Weather for somewhere else

The card shows the weather entity it is given, for wherever that entity is set up, and most integrations take any place. What the card works out for itself goes by a place too: the sky's sun and moon, the moon tile, the map, and what it asks of Open-Meteo. That place is the `zone` you set, else the entity's own where it reports one (few do), else Home Assistant's home.

So for another town, add the weather integration for it and a zone there, then set both:

```yaml
type: custom:iweather-card
entity: weather.paris
zone: zone.paris
time_zone: Europe/Paris
```

More than 10 km from home, the zone's name heads the page and names the map's pin, unless `place_name` gives another. Set `time_zone` too: the card can't tell a place's time zone by itself, so forecast hours otherwise follow yours.

## The home view

Home view shows the temperature, clock, current conditions and today’s high and low. Swipe the bottom row or use the arrow keys to switch between two views. Tap a day or reading for details.

- **Days** shows the next four days with a weather icon, high and low for each.
- **Readings** shows up to four items. The card checks for upcoming rain or snow, wind, humidity, air quality and UV in that order. Air quality needs an `air_quality_entity` sensor.

If an [alert](#alerts) above minor severity comes from `alert_entities`, its title replaces the condition. Tap it to see all alerts. Home view uses your own sensors for alerts and air quality.

With [minute-by-minute precipitation data](#next-hour-precipitation), a chart replaces the bottom row when rain or snow is falling or due within 50 minutes. Tap the chart for the minute-by-minute forecast.

Home view is square by default. Below 250 px tall, the bottom row disappears. Below 170 px, the card switches to a single line of current weather.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: homeview
homeview_row: details
air_quality_entity: sensor.air_quality_index
```

## The full-page layout

`weather_layout: page` shows the current conditions over the live sky, then the hourly and daily panels and a grid of detail tiles. The columns follow the width: two on a phone, then at the standard size four from 656 px, five from 908 and six from 1165. From four columns the tiles are 144 px square with 16 px between them. They never stretch, and the grid stays centred with the sky on either side.

At four columns or more, the hourly forecast, daily list and map sit together. Alerts, the next hour and elevated air quality appear first. Wind and Moon can span two columns to show readings beside the dial or moon.

In a panel view or a card with a fixed height, scroll through the forecast while the current conditions stay at the top. Panel headings stick below the conditions as you scroll.

At the bottom, tap the location and data credits to run the same action as tapping the conditions. The credits list each source once. If your integration hasn’t updated in three hours, the card shows the time of its last update.

Screen readers announce an hourly summary such as “Rain until 4 PM.” In the Precipitation view, pull the hourly strip past its start to see the intensity labels.

## Tiles and sheets

The tile list and what each one needs are in the [README](../README.md#detail-tiles). The default order:

```yaml
tiles: [air_quality, wind, moon, sun, uv, map, feels_like, averages, precipitation, visibility, humidity, pressure]
```

Tiles keep your order, apart from a few that move up while they matter:

- Air quality goes first once the AQI is over 100. The map then shows air quality too, unless precipitation is near.
- Feels like moves up when it is 5 °F (3 °C) or more from the temperature.
- Averages moves up on an unusual day.

A tile shows when any source has its reading (see [Data sources](#data-sources)), and stays hidden when none does. Met.no, for example, has no visibility unless Open-Meteo fills it. Air quality comes from `air_quality_entity` when you set one, and otherwise from Open-Meteo for the weather's place, on the US scale, whatever integration gives the weather. Open-Meteo is then credited at the foot of the page.

Tap a tile for its sheet: an hourly chart for each forecast day, a comparison with yesterday from Home Assistant's history, and an "About" note.

The Conditions sheet also has **Data Updates**, with the age and date of each configured weather source's last entity change and the last supplemental forecast retrieval. These times describe Home Assistant changes and browser requests, not when the weather was observed. Reopening the sheet or reading a saved forecast does not reset those times. Missing or invalid timestamps are omitted.

The card receives Home Assistant entity and forecast changes as they arrive; it does not wait for the next forecast hour. The integration and its provider determine how soon a change outdoors reaches Home Assistant. **Map and online services → Refresh intervals** controls only the card's own radar and supplemental forecast requests. Requests pause while the card is out of sight or the tab is hidden, and overdue data is requested when it returns. The card checks due times on its minute tick and relevant updates, so routine refreshes can run up to a minute after their interval.

- **Pressure** shows whether it is rising, falling or steady, and the gauge marks the trend.
- **Wind** gives the Beaufort force.
- **Moon** has illumination, moonrise and moonset, the next full and new moons, the distance and a month of phases.
- **Air quality** lists the primary pollutant and every pollutant sensor on the same device as `air_quality_entity`, or without one the pollutants Open-Meteo gives, with health guidance.

## Alerts

`alert_entities` takes sensors or binary sensors with weather alerts, for example from NWS Alerts, Meteoalarm, Météo-France, DWD Weather Warnings or Environment Canada. The page shows them as one panel, first on the page, or after the tiles that matter when every alert is minor (green).

- **Météo-France:** each hazard shows at its own colour, and none while the sensor reads Vert (green).
- **DWD Weather Warnings:** each warning shows with its headline, message, times and level.
- **Environment Canada:** add its warnings, watches, advisories and statements sensors you want. Statements and endings count as minor.

Without `alert_entities`, the page asks the [National Weather Service](https://www.weather.gov/) for the alerts in force at the weather's place, every five minutes while the card is in sight. It asks only where the service covers the weather: the entity comes from Home Assistant's NWS integration, or Home Assistant's country is the United States or one of its territories. Test messages and cancelled alerts are left out, and each alert links to the forecast page for the place. `local_only: true` stops it, and alert sensors take over from it once set.

The panel is headed by the first alert's own event, after a sign in the colour of the most severe alert ("Flood Watch & 1 More" for several, or the first event alone where that runs past 25 characters). Under it, it says when the first alert holds, names the rest, counting an event repeated by several alerts once, and says who issued them. Times show their zone unless it is yours.

Tap the panel to read every alert in full: its severity, when it begins, the whole message, what to do and how soon, the area and who issued it, with a link to the source.

## Averages

With `averages: open-meteo`, the browser fetches 1991–2020 daily highs, lows and precipitation for the weather's place (the `zone` set, else your entity's own, else home) from [Open-Meteo](https://open-meteo.com/)'s archive once and keeps only the averages. Every six hours it also fetches the last 30 days' precipitation from Open-Meteo's forecast service.

The tile turns to precipitation when those 30 days brought half as much again as usual, or half as little, while today's high is within 5 °F (3 °C) of its normal. This applies in places where at least 10 mm (0.4″) usually falls in 30 days.

With a temperature sensor, the card reads Home Assistant's own long-term statistics and the tile shows temperature only.

## Next-hour precipitation

`next_hour_entity` needs minute or five-minute data, so an hourly forecast can't drive it. It takes a weather entity whose forecast steps less than an hour, or a sensor listing precipitation in an attribute (`forecast`, `minutely`, `data`…).

With none set, an OpenWeatherMap entity in its One Call mode gives the next hour by itself: the card asks Home Assistant for its minute forecast every five minutes while in sight, from data Home Assistant already holds.

The panel appears while precipitation falls or starts within 50 minutes, and its title says how heavy it gets: "Light Rain Forecasted", "Rain Forecasted" or "Heavy Rain Forecasted", and "Flurries", "Snow" or "Heavy Snow Forecasted" for snow. Tap it to see the hour minute by minute, with the rest of the day's forecast. Gaps in the source are unknown. For example, “Rain · Now–+4m” means the available readings cover four more minutes of rain; it does not predict when the rain will stop.

## The map

`map: rainviewer` and `map: local` both show the map tile, which follows the forecast panel and the weather:

1. The wind, while the hourly panel shows wind.
2. Precipitation while it is near: the next-hour panel is up, it is falling, or the coming hour brings it within 50 minutes.
3. Air quality when the AQI is over 100.
4. Otherwise the radar with `rainviewer`, or the temperature with `local`.

| | `rainviewer` | `local` |
|---|---|---|
| Radar | [RainViewer](https://www.rainviewer.com/), free for personal use with attribution, stopping at zoom 7 | None |
| Wind | Across the whole map, from Open-Meteo, asked for hourly while the map needs it | Your entity's wind around home only |
| Temperature and air quality | Across the map, from Open-Meteo. Over the United States, southern Canada and northern Mexico, the air quality is drawn from [AirNow](https://www.airnow.gov/)'s monitors, which show one city's air beside the next | Your own entity and sensor |
| Ground | OpenFreeMap's tiles through MapLibre, with OpenStreetMap's tiles behind them | OpenStreetMap's tiles |

Use `map_tile_url` for your own base map and `map_layers` for overlays. The built-in map follows your dashboard theme. Wind uses a blue background. Custom tiles keep their own colors.

**On the dashboard**, the RainViewer tile checks for new radar images every five minutes while visible. Change `radar_refresh_minutes` to adjust the interval. When rain or snow is falling or expected within the hour, the tile animates up to 50 minutes ahead. It blends the latest observation into the same short forecast as the open map wherever WebGL and forecast coverage are available. Otherwise it projects recent radar motion, or holds the latest image still if it lacks enough recent radar data. When precipitation is farther away, it can show the next 12 hours of forecast precipitation.

Set `map_precipitation_animation: false` for a still radar image or `map_wind_animation: false` for still wind. Both animations respect `weather_animation` and the device’s reduced-motion setting.

**Open the map** to see the last two hours of radar observations and to move through the timeline. The large map zooms in when precipitation is nearby.

In the contiguous US, the open map’s **1h** view can show up to an hour of NOAA HRRR simulated radar from the [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/GIS/model.phtml), free with no account or API key. These are actual model frames at 15-minute intervals, interpolated between their valid times. Look under **Map Data** for the source. The model can place storms differently from the radar observations.

The animated tile and the open map share one completed model run, checked every ten minutes while either view needs it and is visible. Runs older than six hours, observations older than thirty minutes, failed forecast tiles, and views outside the model's coverage leave the open map's timeline on observed radar. With custom base tiles or without WebGL, the open map’s **1h** view shows observations only. The **12h** view continues to use its regional and global precipitation forecasts.

## Filling the forecast

Weather integrations send different things. Met.no gives 48 hours and 6 days, with no rain chances, gusts, feels-like, dew point or visibility. On the `page` layout, when your entity's forecast leaves a rain chance or a gust out of any hour, or has fewer days than `forecast_days`, the browser asks [Open-Meteo](https://open-meteo.com/) for the rest. You need no integration, account or key, and it's free for non-commercial use, which includes home automation.

- **What goes out:** the weather's place, to three decimals (about 100 m): the `zone` you set, else your entity's own where it gives one, else your home's. With it goes the time zone, every `forecast_refresh_minutes` while the card is in sight (60 minutes by default), and again when either changes. An entity that sends everything causes no request. Set `open_meteo_forecast: false` to stop it altogether.
- **Your entity wins,** field by field and hour by hour. Within the hours it covers, the card fills only rain chance, gusts, feels-like, dew point and visibility. Past them, and for days it doesn't reach, the hours and days are Open-Meteo's, so a chart can step where one forecast meets the other. Readings the card doesn't ask Open-Meteo for (UV, humidity and pressure) stop with your entity's hours, and their sheets offer only those days.
- **If it fails,** the card carries on with what it has and tries again a quarter of an hour later.
- **Credit:** while it fills the forecast, the air quality or the averages, the page links to Open-Meteo at its foot, as its CC BY 4.0 licence asks.

## Local only

Set `local_only: true` to turn off the built-in online services in the `page` layout.

- `open_meteo_forecast` counts as `false`, so your entity's forecast stands alone, gaps and all.
- `averages: open-meteo` stops, and the averages tile hides. An averages sensor keeps working.
- Air quality comes only from `air_quality_entity`, and without it the air quality tile hides.
- Alerts come only from `alert_entities`.
- The radar stops, and `map: rainviewer` counts as `map: local`.
- The map tile hides unless you set `map_tile_url`, because the map has no ground without tiles.

With `map_tile_url` the card asks that server, and any `map_layers` you name, for tiles. You chose those services, so the setting leaves them alone. Point them at a tile server on your own network to keep every request at home.

Your other settings stay in place, so turning `local_only` off brings them all back. The other layouts send nothing out, so the setting changes nothing there.

## A weather dashboard

In Home Assistant 2026.5 or later, open **Settings → Dashboards → Add dashboard** and choose iWeather. It creates a panel view with a Full page card and picks an available weather entity, preferring one with forecasts. You can change the entity in the card editor.

## Card sizes

| Layout | Starting size in a Sections dashboard | Height in a masonry view |
|---|---|---|
| Expanded | 12 columns × 6 rows | 700 px |
| Full page | 12 columns, height follows content | Height follows content |
| [Home view](#the-home-view) | 6 columns × 6 rows | Square |
| Compact | 12 columns × 3 rows | 180 px |
| Strip | 12 columns × 1 row | 56 px |

Resize **Expanded** down to three columns or one row. At 320 px tall and above, you can scroll through the hourly and daily forecasts. Shorter cards and cards under 200 px wide hide the daily list.

- **One row** shows current weather. Below 400 px wide, the high and low disappear. Below 200 px, the condition disappears too. Under 150 px, only the temperature remains.
- **Two rows** can fit the hourly forecast beside current conditions from 420 px wide.
- **Three rows or more** usually show the hourly forecast below current conditions. Wide cards can show it alongside them. Below 200 px wide, hours stack vertically once the card reaches 300 px tall.

For a fixed height outside a grid, set `--iweather-height` in a theme or with card-mod. A [Full page](#the-full-page-layout) card in a panel view fills the screen and scrolls in place.

The editor’s **Interactions** section uses Home Assistant’s native action pickers for **Tap**, **Hold**, and **Double tap**. Choose Navigate to send the user to a dashboard or subview, or choose another supported Home Assistant action. In Compact and Strip, the whole card responds to these gestures, and Interactions appears directly below Layout. The default tap opens the weather entity’s details; hold and double tap do nothing until configured.

The editor for Compact and Strip hides forecast panels, glass refraction, haptic feedback, units other than temperature, and sensor overrides that do not affect the tile. Data sources keeps temperature and the readings that refine the condition text and sky; its missing-data count includes only those readings. Hidden settings stay saved, including map layers, tile order and custom YAML, so switching back restores them. Editing a source or time zone highlights the compact tile in the preview.

## Styling

The card draws its own surface rather than `ha-card`, so styles aimed at `ha-card { }` match nothing. It follows your theme's `--ha-card-border-radius`, and the rest can be styled from `:host` and the card's own classes.

Choose **Appearance → Font** in the visual editor to preview a font on this card. To set a font for all iWeather cards using **Automatic**, add `iweather-font-family` to your Home Assistant theme. For example, `iweather-font-family: "var(--ha-font-family-body)"` makes those cards follow the dashboard font. With card-mod, set `--iweather-font-family` on the card’s `:host` to give it its own default.
