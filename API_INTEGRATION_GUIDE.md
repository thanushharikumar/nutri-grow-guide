# Active Integrations and Recommendation Flow

This guide describes the current code path, not a claim that every external
provider is currently available or that the fertilizer rules are field-validated.

## Providers

The four external providers used by the app are SoilGrids, Google Vision,
Kindwise Crop.health, and OpenWeatherMap. Supabase supplies authentication,
database storage, and Edge Functions; browser geolocation is a browser feature.
Providers are conditional and are not all called for every recommendation.

## Soil inputs

### Location lookup

The browser requests coordinates when the user asks for location-based soil or
weather data. If permission is denied, the app may use New Delhi coordinates
for the prototype fallback. Fallback soil values are examples, not measurements,
and are marked as placeholders.

### SoilGrids

`src/services/SoilGridsService.ts` calls:

```text
GET https://rest.isric.org/soilgrids/v2.0/properties/query
  ?lat={latitude}
  &lon={longitude}
  &property=phh2o,soc,clay,sand
  &depth=0-5cm
  &value=mean
```

The app maps the returned properties using the conversion factors in the
[official SoilGrids layer documentation](https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_01.html):

- `phh2o`: divide by 10 for pH.
- `soc`: divide by 100 for organic-carbon percent.
- `clay` and `sand`: divide by 10 for percentages used in a rough soil-type
  classification.
- SoilGrids `nitrogen` is total nitrogen, not the available nitrogen expected
  by the recommendation form. It is not used as available N.
- SoilGrids does not provide the app's available P/K inputs. Available N/P/K
  remain editable placeholders unless entered from a compatible soil test.

SoilGrids describes its REST API as beta without an uptime guarantee. Its
[access documentation](https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html),
last updated 2026-01-27, reported a temporary pause; a live query also timed
out during verification on 2026-11-30. The app falls back to visibly marked
regional placeholders when a lookup fails.

### Soil Health Card OCR

The browser sends the full image data URL to the `extract-soil-health-card`
Edge Function, which calls Google Vision text detection. The function returns
extracted fields and a completeness ratio for five fields; this ratio is not
OCR accuracy.

OCR does not verify units. The form expects N/P/K in ppm, while a Soil Health
Card may report available nutrients in kg/ha. The app does not convert those
units. Review and correct the editable fields against the card before using
the calculation.

## Optional image screening

The `validate-crop-image` Edge Function calls Kindwise Crop.health to check an
uploaded image. The app then applies client-side color-pattern heuristics.
This is experimental screening, not a crop diagnosis or calibrated deficiency
score; it does not affect fertilizer quantities.

## Weather

The `get-weather` Edge Function calls OpenWeatherMap for current weather and a
forecast. It caches returned data in `weather_data` for one hour. If no cache is
available, it requests current weather and the next forecast period's rainfall.
The calculation uses rainfall and temperature multipliers; other weather
values can appear in rule-based considerations. These are not validated
fertilizer-timing instructions.

## Fertilizer calculation

The authenticated frontend calls `getFertilizerRecommendation` through the
Supabase client. The function:

1. Reads crop baseline values from `fertilizer_rules`, or uses fixed defaults
   when no matching row is available.
2. Applies explicit pH, soil-type, entered nutrient, rainfall, and temperature
   multipliers from `recommendationLogic.ts`.
3. Returns N/P/K quantities and a trace showing the baseline, inputs,
   multipliers, and final calculation.
4. Derives example Urea/DAP/MOP quantities and a fixed application schedule
   from those quantities.
5. Stores the recommendation record. It no longer stores unverified yield,
   cost, or crop-image confidence values.

The schedule, multipliers, product quantities, and sustainability index are
prototype heuristics, not field-validated agronomic advice. The trained offline
classifier is not called by this endpoint; it predicts fertilizer-name labels,
not application quantities, and scored 14.56% versus a 14.88% majority-class
holdout baseline. See [the evaluation report](docs/model_evaluation.md).

## Configuration and deployment notes

The browser uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
Provider credentials such as Google Vision, Kindwise, and OpenWeatherMap keys
belong in Supabase Edge Function secrets, not in the browser bundle.

The recommendation Edge Function writes to the database. Do not benchmark its
prediction latency against production by submitting test requests that create
records; use an authorized non-production project or a deliberate non-mutating
benchmark setup. No response-time benchmark or field validation is currently
reported.
