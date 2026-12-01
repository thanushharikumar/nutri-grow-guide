# Nutri-Grow Guide (project summary)

## What the app currently does

- Accepts crop and soil inputs, retrieves weather context, and calls the `getFertilizerRecommendation` Supabase Edge Function.
- Calculates N/P/K quantities with database crop baselines or fixed defaults and explicit soil/weather multipliers. The results page shows the exact inputs, factors, and outputs.
- Can retrieve SoilGrids data by location and extract text from uploaded Soil Health Cards with Google Vision. SHC values are marked for review; missing OCR fields are shown as placeholders.
- Can screen crop images with simple client-side color heuristics. This is not a diagnosis and does not change fertilizer quantities.

## Model evaluation

The separate offline classifier predicts fertilizer-name labels, not quantities. On 8,000 rows and eight input features, the selected model reached 14.56% holdout accuracy versus a 14.88% majority-class baseline. It is not used by the active recommendation endpoint. The repository's separate [`ml-prediction` function](supabase/functions/ml-prediction/index.ts) uses hand-written threshold rules and fixed confidence values rather than that trained classifier; the deployed function's source has not been compared with the repository. See [model evaluation](docs/model_evaluation.md) and the [machine-readable report](models/evaluation_report.json).

## Limitations

The recommendation multipliers and sustainability index are prototypes, not field-validated agronomic methods. No yield improvement, cost saving, or response-time result has been measured. Verify soil values and units with a qualified source before using them in practice.

