# Fertilizer Classifier Training

## Dataset currently in this repository

`data_core.csv` contains 8,000 rows, 8 input columns, and a `Fertilizer Name`
label with 7 classes. It is a classification dataset; it does not contain
recommended Urea/DAP/MOP quantities. Its row contents do not verify its source,
measurement units, or whether the records are field observations.

The dataset currently has no missing values or exact duplicate rows. Training
still validates required columns and reports data checks in the evaluation
artifact.

## Train and evaluate

From the project root:

```bash
python -m pip install -r requirements-ml.txt
python train_models_with_export.py
```

The script uses a stratified 80/20 holdout split, compares four classifiers
using 5-fold stratified cross-validation on the training partition only, and
evaluates the selected model once on the held-out test partition. It reports
accuracy, balanced accuracy, macro-F1, weighted-F1, per-class scores, and a
most-frequent-class baseline.

## Verified run on `data_core.csv`

- Rows used: 8,000; raw input features: 8; fertilizer labels: 7.
- Data check: no missing values, invalid target rows, or exact duplicate rows.
- Selected by training-partition cross-validation: ExtraTrees, 300 estimators,
  `min_samples_leaf=2`; 5-fold CV accuracy was 14.73%.
- Stratified holdout: 6,400 train rows and 1,600 test rows. Test accuracy was
  14.56%, balanced accuracy 14.53%, and macro-F1 14.50%.
- Majority-class baseline test accuracy was 14.88%. The selected model did not
  beat this accuracy baseline.

These results do **not** support using this model for live fertilizer advice.
The file's provenance and measurement units are not documented in this
workspace, and its label task differs from the app's N/P/K quantity
recommendation flow. MAE/R² do not apply to these fertilizer-name labels.

Generated files are written to `models/`:

- `fertilizer_classifier.joblib` — final pipeline refit on all rows, for offline
  experimentation
- `evaluation_report.json` — dataset hash, row/feature counts, CV results,
  holdout metrics, class report, confusion matrix, and feature importances

You can select different paths with `--data` and `--output-dir`.

## Important limitations

- `data_core.csv` is not the AgriNet Bareilly dataset. Its target is a fertilizer
  product label, so regression MAE/R² for fertilizer quantities do not apply.
- The project recommendation page currently expects soil pH/organic carbon and
  produces nutrient quantities; this classifier expects temperature, humidity,
  moisture, soil type, crop type, and N/P/K and predicts a label. It is not wired
  into that recommendation flow.
- Do not deploy or present this classifier as reliable if its holdout metrics
  fail to beat the baseline. A larger row count alone does not establish data
  quality or predictive value.
- The saved model is Python/joblib for local experimentation; it is not an
  Edge Function model export.
