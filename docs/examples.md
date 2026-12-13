# Dashboard examples

Replace `weather.home` with your weather entity ID. Paste a card example into the dashboard card’s code editor. The whole-page example goes in the dashboard’s raw configuration.

**Quick setup** offers Compact, Home view, Expanded, Full page and Wall tablet. Wall tablet is a Full page preset. Presets keep your data sources, units, actions, privacy settings, tiles and dashboard size. You can undo a preset until your next edit.

## A single row of weather

Choose **Strip** under **Layout** for one line of current weather. Wider cards also show today’s high and low.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: strip
```

## A small city tile

Current conditions and today's high and low, with the sky behind them. Add several for different places. The entity's coordinates determine the sky; set `time_zone` when the place uses a different time zone from Home Assistant.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: compact
place_name: Home
```

Compact starts at three rows in a Sections dashboard. See [card sizes](configuration.md#card-sizes) for the other layouts.

## A clock and forecast for a bedside display

Home view starts with the next four days. Set `homeview_row: details` to start with current readings instead. Swipe to switch or tap a column for details.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: homeview
homeview_row: details
```

## Weather beside your other cards

This matches the **Expanded** preset in Quick setup. For up to ten days, remove `forecast_days`. Tap a day for its forecast or switch the hourly panel between conditions, precipitation and wind.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: expanded
forecast_hours: 24
forecast_days: 5
```

## A whole weather page

A panel view gives the weather card the full screen. In the dashboard’s raw configuration, add the entry starting with `- title: Weather` to your existing `views:` list. The example shows where it belongs.

The radar map and climate averages use [online services](../README.md#what-leaves-your-browser). You can leave out `map` and `averages`.

```yaml
views:
  - title: Weather
    path: weather
    icon: mdi:weather-partly-cloudy
    type: panel
    cards:
      - type: custom:iweather-card
        entity: weather.home
        weather_layout: page
        map: rainviewer
        averages: open-meteo
```

You can also choose **iWeather** when creating a community dashboard. Its strategy selects an available weather entity, preferring one with forecasts, and makes a panel view for it.

## A wall tablet

The **Wall tablet** preset uses larger text and low-power animation. Use this card in a panel view or add it to an existing dashboard.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: page
size: extra_large
low_power: true
glass_refraction: false
map_wind_animation: false
forecast_hours: 12
forecast_days: 5
```

For a still sky, add `weather_animation: false`. iWeather also follows the device's reduced-motion preference. A device's performance still depends on its browser, GPU, screen resolution and other dashboard cards.

## Your weather station, with a forecast provider

Use your weather integration for forecasts and sensors in your yard for current readings. Keep only the sensors you have. If a sensor becomes unavailable, the card falls back to the weather entity’s reading.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: page
temperature_entity: sensor.outdoor_temperature
humidity_entity: sensor.outdoor_humidity
wind_speed_entity: sensor.wind_speed
wind_gust_speed_entity: sensor.wind_gust
wind_bearing_entity: sensor.wind_direction
pressure_entity: sensor.outdoor_pressure
```

If your station is already a weather entity, select it as `entity` and set `forecast_entity: weather.forecast_home` to a second entity with forecasts. The editor lists the forecast types each provider supports.

## Home Assistant data only

A full page with no supplemental service requests. Your Home Assistant weather integration may itself use a cloud service; this setting controls requests made by the card.

```yaml
type: custom:iweather-card
entity: weather.home
weather_layout: page
local_only: true
tiles:
  - wind
  - sun
  - moon
  - precipitation
  - humidity
  - pressure
```

Add an air quality or other sensor in the editor to show more. Tiles without readings hide themselves.

## When something is missing

| What you see | What to check |
| --- | --- |
| No weather entity to select | Add a weather integration in **Settings → Devices & services**. A temperature sensor alone is not a weather entity. |
| Entity not found | The entity may have been renamed or removed. Choose its current name in the editor. |
| Entity unavailable | Check the weather integration's status. iWeather cannot refresh a provider that Home Assistant cannot reach. |
| Current weather but no forecast | Check the editor's supported forecast types. An observation-only source needs a forecast provider in **Data sources → Forecast**. |
| Fewer days than requested | The provider may return fewer days. The requested count is a maximum. The page can optionally fill gaps with Open-Meteo. |
| Missing detail tile | The tile needs a reading. Use **Data sources** to add an appropriate sensor, and check the tile is selected under **Full page → Tiles**. |
| Missing map or air quality in local-only mode | These need your own sources. Online radar and automatic air quality are disabled in this mode. |
| Card cannot load after a manual install | Copy **every** file from `dist/` into the same folder, then reload. Copying only the main JavaScript file leaves assets and languages missing. |
| Card taller after updating | Older Automatic cards now use Expanded. For current conditions alone, choose Compact or Strip. See [card sizes](configuration.md#card-sizes). |
| Old appearance after updating | Update the resource URL's version suffix and reload; see [installation](../README.md#manual). |

See [all configuration options](configuration.md) for units, custom map tiles, interaction actions and sensor details.
