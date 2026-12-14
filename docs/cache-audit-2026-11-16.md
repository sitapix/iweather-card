# Weather card performance and caching audit

November 16, 2026 · Compared with `main` at `5ab5bef`

## Implemented changes

| Check | Before | After |
| --- | ---: | ---: |
| Cloud painter and intermediate canvas requests during a clear 2× paint | 1 each | 0 |
| Timestamp parses for a warm 228-hour update, daily rows and page tiles | 2,088 | 16 |
| Full card renders during eight weather changes outside the prefetch margin | 8 | 0 |
| Live subscriptions for two cards showing hourly and daily forecasts from the same entity | 4 | 2 |
| Simultaneous recorder requests for two cards with the same pressure and temperature queries | 4 | 2 |
| Fetches per provider when switching between two locations, A → A → B → A | 3 | 2 |
| Opacity writes and active-frame attribute calls in one stationary second of a 12-frame radar preview | 360 each | 0 |
| RainViewer metadata requests for a page without a map | 1 | 0 |

Cloudless skies skip the atlas. An incoming cloudy sky requests the artwork during scene preparation. Animated skies hold a cold transition until the clouds are ready. A still sky keeps its completed frame during that wait. The moon can repaint independently, and a disabled sky leaves artwork requests to the visible tiles and sheets.

Forecast snapshots reuse sorted timestamps and the combined earlier and future hours. The card builds wind charts in wind mode. Live subscriptions share raw readings per Home Assistant connection, entity and forecast type. Each card applies its own units. Recorder sharing uses the exact request and lasts until it settles. The forecast supplement, air quality and alerts each keep up to four complete request URLs with their original timestamps and freshness rules.

A card can catch up within 200 pixels of the viewport. Its open detail sheet continues to receive updates. The radar preview writes only the opacity and active flags that change. The tile store retries after a one-minute cooldown following a blocked or timed-out open. During reads and writes it checks for expired keys periodically and removes at most 128 per store in one pass.

### Verification

The update model matched the baseline across conditions, rain and wind at four simulated times, excluding the unused wind series in the two modes that do not draw it. Daily details and tile markup matched. All 900 sampled radar playhead states matched, including labels, opacity, late frame arrival, pause, resume and wraparound. Instrumented sky draws preserved the blizzard's two precipitation layers and the cloudy preset's four decks. An offscreen card picked up the latest of eight updates on approach and continued to update an open sheet.

Both artwork configurations built. The Node suites passed 4,060 test executions across four time zones. The public entry module grew by 1,452 gzip bytes to 330,889 bytes at level 9. The optional artwork build measured 1,054,549 bytes uncompressed, and the build's size limit moved from 1,053,000 to 1,055,000 bytes. A cold start that uses only cloudless skies avoids requesting the seven cloud files listed below. The environment blocked the browser test server from binding a local port and denied the end-to-end runner permission to launch Chromium. Browser pixel comparisons, real-device frame times and actual transfer sizes remain unverified.

## Original audit

The observations and experiment below describe the starting revision.

## 1. Load cloud textures when a sky uses them

The clear preset has no cloud sprites or blanket in any of the five window sizes. In an instrumented clear-sky paint at 2× pixel density, the card requested the cloud painter and its full-size intermediate canvas once each, and drew zero cloud sprites. On first use, the WebGL renderer allocates a texture array with mipmaps and loads seven AVIFs in sequence. The intermediate canvas also gets cleared on subsequent high-density frames. [Sky paint](../src/sky/scene.ts#L973) · [Cloud canvas](../src/sky/scene.ts#L1640) · [Texture allocation and loading](../src/sky/clouds-gl.ts#L140)

| Production build | Seven AVIFs on disk | Texture dimensions | Nominal WebGL texture storage |
| --- | ---: | --- | ---: |
| Public artwork | 830,280 bytes | 3,072 × 2,688 × 7 | 73.5 MiB |
| Optional artwork in this checkout | 8,915,390 bytes | 4,096 × 2,896 × 7 | 105.6 MiB |

The storage figures come from the R8 dimensions and mip levels requested in code. The atlas is shared across cards. Actual network transfer depends on the browser cache, and GPU residency depends on the driver.

Start preparing the atlas as soon as an incoming preset needs clouds. Skip the cloud-only canvas and painter while both the current and outgoing skies have no clouds. Register the atlas-ready repaint for cards that need it. Keep precipitation draws in their existing order, including for the cloud-free blizzard preset. Check the first cold clear-to-cloudy transition, cloudy-to-clear, the initial unavailable state, and the Canvas fallback with fixed weather, time, and artwork seed.

There is a related saving for cards configured with `weather_scene: false`. Scene preparation can start the sky moon image and, with the optional artwork, weather-effect images even though the sky canvas is hidden. Gate those loads on the sky being enabled, and let visible moon tiles and sheets request their own art. [Scene preparation](../src/sky/scene.ts#L757) · [Effect loading](../src/iweather-card.ts#L1043)

## 2. Parse each forecast once

Several paths call `forecasts()` on the same list. Each call parses timestamps, copies entries, removes duplicate times, and sorts. Other paths construct a fresh array from earlier and future hours, which defeats caching by array identity. The wind series is also built when the strip shows conditions. [Forecast normalization](../src/weather/forecast-items.ts#L39) · [Update model](../src/card/update.ts#L203) · [Hourly strip](../src/cards/forecast/strip.ts#L55) · [Daily rows](../src/cards/forecast/panel.ts#L181)

The local-only demo fixture supplied 228 hours and 10 days. An isolated experiment reused normalized arrays by identity, including arrays already normalized. The counts below are `Date.parse` calls during one warm pass through each path.

| Work on the same forecast | Current | With array reuse |
| --- | ---: | ---: |
| Build the card's update model | 1,167 | 463 |
| Calculate detail for the daily rows | 228 | 228 |
| Rank the tiles and generate their markup | 693 | 237 |
| **Total** | **2,088** | **928** |

The serialized update data, daily details, and tile markup matched in this fixture. Reuse the normalized arrays for each immutable forecast, and share the combined earlier/future hours across consumers. Continue calculating the live hour, today's row, local dates, and labels from the current time, time zone, and units. Check duplicate timestamps, DST, and a new forecast arriving while a sheet is open.

## 3. Avoid full redraws for offscreen cards

The animation clock and minute timer already respect visibility. A connected card scrolled out of view still reaches `render()` through the Home Assistant setter. With rendering instrumented at its entry point, one unrelated entity change triggered zero renders, while eight weather changes triggered eight. The page layout can also reach pressure and precipitation history loads from its tile draw. [Home Assistant updates](../src/iweather-card.ts#L653) · [Sync and render](../src/iweather-card.ts#L789) · [Page tile loads](../src/iweather-card.ts#L1114)

Keep the latest data, coalesce pending visual work, and render once as the card approaches the viewport. Preserve its first layout and immediate catch-up on tab return. Check a fast scroll back to an updated card and an open detail sheet before applying this to all layouts.

## 4. Reuse identical requests across locations and cards

| Scenario | Reproduced behavior | Change |
| --- | --- | --- |
| Return to a recent location | Requested A, A, B, A one second apart. The forecast supplement, air quality, and NWS alerts each made three fetches. Each service saves one response, so B evicts A while A is fresh. | Keep a small bounded set per service keyed by the complete request URL. Two fetches cover this sequence. Check the original timestamp against each caller's refresh interval, including for alerts. |
| Two cards show the same weather entity | Two forecast consumers on one connection asked for hourly and daily data. They opened four subscriptions and stopped four. The shared five-minute snapshot helps remounts, but each consumer starts a live subscription. | Share the raw stream per connection, entity, and forecast type. Keep display-unit conversion per card. Stop the shared stream after its last consumer releases it, and preserve reconnect and retry behavior. |
| Two page cards ask for recorder history | At the same instant, two record managers issued four history calls for pressure and today's high/low. There were two distinct request bodies. | Share identical in-flight requests on the same connection. Keep entity lists, exact time ranges, and attribute flags in the key. |

[Saved provider responses](../src/lib/asking.ts#L16) · [Per-card freshness](../src/weather/open-meteo.ts#L191) · [Forecast subscriptions](../src/weather/forecast.ts#L134) · [History requests](../src/weather/history.ts#L27)

## 5. Skip redundant work during mini-map playback

The 12-hour precipitation preview walks every canvas about 30 times per second. During one simulated second of its stationary opening hold, the production playback logic issued 360 opacity assignments and 360 active-frame attribute calls. Zero opacity values or active flags changed. A browser can discard redundant writes, so the frame-time benefit needs a device measurement. [Preview playback](../src/map/radar-preview.ts#L109) · [Preview frame count](../src/map/views.ts#L182)

Remember the last applied opacity and active frame. Update the canvases whose state changed, and calculate the sorted ready-frame list when a frame becomes ready. Compare the opacity, active frame, and time label through the hold, blend, wraparound, late frame arrival, and reduced-motion behavior.

## Other map cache findings

- A visible page configured with `map: rainviewer` and `tiles: []` still requested the RainViewer frame list. The existing refresh interval suppressed an immediate second call. Tie the metadata request to a nearby map or a sheet that needs it, keeping the existing prefetch margin. [Radar refresh](../src/map/views.ts#L532) · [Map visibility](../src/map/views.ts#L1738)
- An IndexedDB open blocked once leaves the stored connection promise resolved to `null`. Two successive reads after a simulated block made one open attempt. Retry after a cooldown so a transient failure can recover on a long-running dashboard. Expired model tiles are also pruned on database open. Periodic, bounded cleanup would reclaim them while a wall display stays open. Reads already reject expired entries. [Database open and cleanup](../src/map/kept-tiles.ts#L35) · [Reads and writes](../src/map/kept-tiles.ts#L94)

## Baseline verification

Both production artwork configurations built successfully. The full Node suite passed 4,016 test executions across the configured time zones on the current code and again with the isolated forecast-array experiment. Request checks used controlled provider responses and Home Assistant connections. Rendering and animation counts came from instrumented code paths. The local environment blocked browser profiling, so on-device frame time, paint timing, actual transfer sizes and Home Assistant response headers remain unmeasured.

The public entry module measured 1,047,329 bytes before compression and 329,437 bytes with local gzip at level 9. The build already emits the artwork, language files, and MapLibre separately. The card also has a shared animation clock, cached forecast merges, and persistent basemap snapshots. [Build checks](../vite.config.ts#L66) · [Animation clock](../src/iweather-card.ts#L116) · [Forecast merges](../src/weather/forecast.ts#L452) · [Basemap snapshots](../src/map/gl.ts#L871)
