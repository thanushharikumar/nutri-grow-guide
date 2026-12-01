# Fertilizer classifier evaluation

## Result

The offline classifier is not connected to the recommendation API. It predicts one of seven fertilizer-name labels; it does not predict application quantities.

| Measure | Result |
| --- | ---: |
| Dataset rows used | 8,000 |
| Input features | 8 |
| Fertilizer-name classes | 7 |
| Holdout rows | 1,600 |
| Selected model | Extra Trees (300 estimators, minimum leaf size 2) |
| Holdout accuracy | 14.56% |
| Majority-class holdout accuracy | 14.88% |
| Selected model 5-fold training CV accuracy | 14.73% ± 1.50 percentage points |

The model is 0.32 percentage points below the majority-class baseline on the stratified holdout. It is not suitable for fertilizer advice and is not used by the active recommendation endpoint. The repository's separate [`ml-prediction` function](../supabase/functions/ml-prediction/index.ts) uses hand-written threshold rules and fixed confidence values, not this evaluated classifier. The deployed function's source has not been compared with the repository.

## Evaluation procedure

- The dataset was split into 6,400 training rows and 1,600 holdout rows using a stratified 80/20 split with random state 42.
- Four candidate classifiers were compared using 5-fold stratified cross-validation on the training partition only.
- Preprocessing is inside each model pipeline. The holdout partition was not used for model selection.
- Metrics include accuracy, balanced accuracy, macro-F1, weighted-F1, per-class results, and a confusion matrix. The machine-readable report is [evaluation_report.json](../models/evaluation_report.json).
- The training script also checks exact duplicate rows, repeated feature vectors, conflicting labels for identical features, and feature-vector overlap across the train/holdout split.
- For the checked dataset version, there were no exact duplicate rows, missing values, repeated feature vectors, conflicting duplicate-feature labels, or train/holdout feature-vector overlaps.

These checks do not prove that the original dataset has no source-level or temporal leakage: the CSV does not include verified sample IDs, collection dates, farms, or an independently documented provenance.

## Dataset and limits

The committed CSV contains 8,000 records, six numeric fields, two categorical fields, and a fertilizer-name target. Its provenance and labeling methodology have not been independently verified. Do not describe it as laboratory-tested or as a validated agricultural dataset without evidence.

## Recommendation path and metrics

The active app endpoint is `getFertilizerRecommendation`. It uses database crop baselines or fixed defaults, then applies explicit pH, soil-type, soil-nutrient, and weather multipliers. The result includes a calculation trace. It does not load this classifier or export decision-tree rules.

Yield improvement, cost savings, and the previous sustainability figures were not measured in field studies. The UI no longer presents generated yield or cost values as outcomes. The remaining sustainability index is explicitly labeled as an unvalidated heuristic.

The app's external providers verified in source are SoilGrids, Google Vision (SHC OCR), Kindwise Crop.health (crop-image validation), and OpenWeatherMap. Supabase is the application backend; browser geolocation is a browser capability. Integrations are optional/per-request and are not all called for every recommendation.

SoilGrids property conversions follow the [official layer documentation](https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_01.html): pH is divided by 10; clay and sand are divided by 10 to obtain percentages; soil organic carbon uses the `soc` property and is divided by 100 to obtain percent. SoilGrids `nitrogen` is **total nitrogen**, not the available N input expected by this recommendation form, so the app does not use it as available N. N/P/K are marked as editable placeholders unless supplied in compatible units by a soil test. SoilGrids documents its REST API as beta and without an uptime guarantee; its access page reported a temporary pause, and a live query timed out during verification on 2026-11-30.

No Edge Function response-time benchmark is reported. The endpoint persists recommendation records, so a valid production latency test needs an authorized, non-production environment or a deliberate non-mutating benchmark setup.
