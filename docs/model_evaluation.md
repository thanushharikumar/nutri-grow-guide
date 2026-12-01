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
- The evaluation was rerun on 2026-12-01 with `python train_models_with_export.py`. The selected Extra Trees model's five training-fold accuracies were **13.98%, 13.28%, 17.03%, 15.39%, and 13.98%** (mean **14.73%**, sample standard deviation **1.50 percentage points**).

Dataset label counts:

| Fertilizer-name label | Rows |
| --- | ---: |
| 10-26-26 | 1,128 |
| 14-35-14 | 1,188 |
| 17-17-17 | 1,124 |
| 20-20 | 1,103 |
| 28-28 | 1,120 |
| DAP | 1,167 |
| Urea | 1,170 |

Leakage and data checks on the same run:

| Check | Result |
| --- | ---: |
| Exact duplicate rows removed | 0 |
| Missing values in used columns | 0 |
| Repeated feature-vector groups | 0 |
| Conflicting labels for identical feature vectors | 0 |
| Test rows whose feature vector also appeared in training | 0 |
| Target included as a model feature | No |
| Preprocessing fitted inside each CV pipeline | Yes |
| Holdout used to select the model | No |

These checks do not prove that the original dataset has no source-level or temporal leakage: the CSV does not include verified sample IDs, collection dates, farms, or an independently documented provenance.

## Dataset and limits

The committed CSV contains 8,000 records, six numeric fields, two categorical fields, and a fertilizer-name target. Its provenance and labeling methodology have not been independently verified. Do not describe it as laboratory-tested or as a validated agricultural dataset without evidence.

## Recommendation path and metrics

The active app endpoint is `getFertilizerRecommendation`. It uses database crop baselines or fixed defaults, then applies explicit pH, soil-type, soil-nutrient, and weather multipliers. The result includes a calculation trace. It does not load this classifier or export decision-tree rules.

## Check against Uttar Pradesh crop guidance

The database baselines seeded by the repository's migrations are compared below with published Uttar Pradesh Agriculture Department guidance. The source pages describe different crop varieties and conditions, so this is a screening comparison, not proof that the app's soil-adjusted recommendations are agronomically validated. Rates are shown in the app's N/P₂O₅/K₂O order, in kg/ha; the guidance's conventional N:P:K notation is interpreted as N:P₂O₅:K₂O.

| Crop and source conditions | UP Agriculture Department guidance | Repository baseline | Assessment |
| --- | ---: | ---: | --- |
| Basmati rice, new varieties | N 90–100, P₂O₅ 40, K₂O 30 | Rice: 120/60/40 | Baseline is higher in all three nutrients; this is not a like-for-like comparison because the stored rule is generic rice. |
| Dwarf wheat after a Kharif crop | N 120, P₂O₅ 60, K₂O 40 | Wheat: 150/80/60 | Baseline is 25% higher in N, 33% in P₂O₅, and 50% in K₂O. |
| Bajra without a soil-test recommendation (non-hybrid) | N 60, P₂O₅ 40, K₂O 40 | Millets: 60/40/30 | N and P₂O₅ match; the generic millet baseline is 25% lower in K₂O. |

Sources: [UP Agriculture Department — Scientific Cultivation of Basmati Rice](https://upagripardarshi.gov.in/StaticPages/KharifBasmati2.aspx), [Wheat](https://upagripardarshi.gov.in/staticpages/rabi4.aspx), and [Zayed Millet Farming (Bajra)](https://upagripardarshi.gov.in/staticpages/JayadBajra.aspx). The published pages were discoverable through the department portal's indexed content, but direct page retrieval was unavailable during this check. Wheat guidance varies by crop type and conditions; for example, the same department's page also gives a lower rate for rain-fed wheat.

The recommendation function further adjusts these baselines using its current generic multipliers. In a reproducible synthetic case (loamy soil, pH 7, zero entered N/P/K, no weather data), it returns rice 114/57/38, wheat 143/76/57, and millets 57/38/29 kg/ha. This input is only a deterministic smoke case, not a representative field profile. The comparison exposes that the existing seed values are not consistently aligned with even these published crop-specific rates; they should not be presented as state-approved recommendations. Correcting them requires selecting crop varieties, growing conditions, soil-test units, and a source-backed basis for each crop rule.

Yield improvement, cost savings, and the previous sustainability figures were not measured in field studies. The UI no longer presents generated yield or cost values as outcomes. The remaining sustainability index is explicitly labeled as an unvalidated heuristic.

Four external provider integrations are verified in source: SoilGrids, Google Vision (Soil Health Card OCR), Kindwise Crop.health (crop-image validation), and OpenWeatherMap. Supabase is the application backend, not an additional agronomic data provider; browser geolocation is a browser capability. Integrations are optional/per-request and are not all called for every recommendation.

SoilGrids property conversions follow the [official layer documentation](https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_01.html): pH is divided by 10; clay and sand are divided by 10 to obtain percentages; soil organic carbon uses the `soc` property and is divided by 100 to obtain percent. SoilGrids `nitrogen` is **total nitrogen**, not the available N input expected by this recommendation form, so the app does not use it as available N. N/P/K are marked as editable placeholders unless supplied in compatible units by a soil test. SoilGrids documents its REST API as beta and without an uptime guarantee; its access page reported a temporary pause, and a live query timed out during verification on 2026-11-30.

No Edge Function response-time benchmark is reported. The endpoint persists recommendation records, so a valid production latency test needs an authorized, non-production environment or a deliberate non-mutating benchmark setup.
