import argparse
import hashlib
import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import (
    ExtraTreesClassifier,
    HistGradientBoostingClassifier,
    RandomForestClassifier,
)
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.model_selection import StratifiedKFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


ROOT = Path(__file__).resolve().parent
DEFAULT_DATA = ROOT / "data_core.csv"
DEFAULT_OUTPUT = ROOT / "models"
TARGET = "Fertilizer Name"
NUMERIC_FEATURES = [
    "Temparature",
    "Humidity",
    "Moisture",
    "Nitrogen",
    "Potassium",
    "Phosphorous",
]
CATEGORICAL_FEATURES = ["Soil Type", "Crop Type"]
RANDOM_STATE = 42
TEST_SIZE = 0.2
CV_FOLDS = 5


def build_pipeline(model):
    preprocessor = ColumnTransformer(
        transformers=[
            ("numeric", SimpleImputer(strategy="median"), NUMERIC_FEATURES),
            (
                "categorical",
                Pipeline(
                    steps=[
                        ("imputer", SimpleImputer(strategy="most_frequent")),
                        ("encoder", OneHotEncoder(handle_unknown="ignore")),
                    ]
                ),
                CATEGORICAL_FEATURES,
            ),
        ],
        remainder="drop",
    )
    return Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", model),
        ]
    )


def candidate_models():
    return {
        "random_forest_50_depth_8": RandomForestClassifier(
            n_estimators=50,
            max_depth=8,
            random_state=RANDOM_STATE,
            n_jobs=-1,
        ),
        "random_forest_300_leaf_2": RandomForestClassifier(
            n_estimators=300,
            min_samples_leaf=2,
            random_state=RANDOM_STATE,
            n_jobs=-1,
        ),
        "extra_trees_300_leaf_2": ExtraTreesClassifier(
            n_estimators=300,
            min_samples_leaf=2,
            random_state=RANDOM_STATE,
            n_jobs=-1,
        ),
        "hist_gradient_boosting": HistGradientBoostingClassifier(
            max_iter=150,
            max_leaf_nodes=31,
            l2_regularization=1.0,
            random_state=RANDOM_STATE,
        ),
    }


def sha256_file(path):
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def evaluate(y_true, predictions):
    return {
        "accuracy": float(accuracy_score(y_true, predictions)),
        "balanced_accuracy": float(balanced_accuracy_score(y_true, predictions)),
        "macro_f1": float(f1_score(y_true, predictions, average="macro")),
        "weighted_f1": float(f1_score(y_true, predictions, average="weighted")),
    }


def run(data_path, output_dir):
    df = pd.read_csv(data_path)
    df.columns = df.columns.str.strip()
    required_columns = NUMERIC_FEATURES + CATEGORICAL_FEATURES + [TARGET]
    missing_columns = sorted(set(required_columns) - set(df.columns))
    if missing_columns:
        raise ValueError(f"Dataset is missing required columns: {missing_columns}")

    df = df[required_columns].copy()
    for column in NUMERIC_FEATURES:
        df[column] = pd.to_numeric(df[column], errors="coerce")
    for column in CATEGORICAL_FEATURES + [TARGET]:
        df[column] = df[column].astype("string").str.strip().replace("", pd.NA)

    original_rows = len(df)
    invalid_targets = int(df[TARGET].isna().sum())
    df = df.dropna(subset=[TARGET])
    exact_duplicate_rows = int(df.duplicated().sum())
    df = df.drop_duplicates().reset_index(drop=True)

    if df[TARGET].nunique() < 2:
        raise ValueError("At least two fertilizer classes are required for training.")

    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET].astype(str)
    class_counts = y.value_counts().sort_index()
    if int(class_counts.min()) < CV_FOLDS:
        raise ValueError(
            f"Each fertilizer class needs at least {CV_FOLDS} rows for "
            f"{CV_FOLDS}-fold stratified cross-validation."
        )

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE,
        stratify=y,
    )
    grouped_features = df.groupby(
        NUMERIC_FEATURES + CATEGORICAL_FEATURES,
        dropna=False,
        sort=False,
    )[TARGET].agg(["size", "nunique"])
    duplicate_feature_groups = grouped_features[grouped_features["size"] > 1]
    train_feature_keys = set(
        map(
            tuple,
            X_train.astype("string").fillna("<NA>").to_numpy(),
        )
    )
    test_feature_keys = list(
        map(
            tuple,
            X_test.astype("string").fillna("<NA>").to_numpy(),
        )
    )
    overlapping_test_rows = sum(key in train_feature_keys for key in test_feature_keys)
    cv = StratifiedKFold(
        n_splits=CV_FOLDS,
        shuffle=True,
        random_state=RANDOM_STATE,
    )
    scoring = {
        "accuracy": "accuracy",
        "balanced_accuracy": "balanced_accuracy",
        "macro_f1": "f1_macro",
    }

    cv_results = {}
    for name, model in candidate_models().items():
        scores = cross_validate(
            build_pipeline(model),
            X_train,
            y_train,
            cv=cv,
            scoring=scoring,
            n_jobs=1,
            error_score="raise",
        )
        cv_results[name] = {
            metric: {
                "fold_scores": [float(value) for value in scores[f"test_{metric}"]],
                "mean": float(scores[f"test_{metric}"].mean()),
                "std": float(scores[f"test_{metric}"].std(ddof=1)),
            }
            for metric in scoring
        }

    selected_name = max(
        cv_results,
        key=lambda name: (
            cv_results[name]["accuracy"]["mean"],
            cv_results[name]["macro_f1"]["mean"],
        ),
    )
    selected_model = candidate_models()[selected_name]
    fitted_pipeline = build_pipeline(selected_model)
    fitted_pipeline.fit(X_train, y_train)
    test_predictions = fitted_pipeline.predict(X_test)

    baseline = build_pipeline(DummyClassifier(strategy="most_frequent"))
    baseline.fit(X_train, y_train)
    baseline_predictions = baseline.predict(X_test)
    baseline_metrics = evaluate(y_test, baseline_predictions)
    holdout_metrics = evaluate(y_test, test_predictions)

    output_dir.mkdir(parents=True, exist_ok=True)
    final_pipeline = build_pipeline(candidate_models()[selected_name])
    final_pipeline.fit(X, y)
    model_path = output_dir / "fertilizer_classifier.joblib"
    joblib.dump(final_pipeline, model_path, compress=3)

    transformed_names = final_pipeline.named_steps[
        "preprocessor"
    ].get_feature_names_out()
    importances = final_pipeline.named_steps[
        "classifier"
    ].feature_importances_
    top_features = sorted(
        [
            {"feature": str(name), "importance": float(importance)}
            for name, importance in zip(transformed_names, importances)
        ],
        key=lambda item: item["importance"],
        reverse=True,
    )[:10]

    report = {
        "dataset": {
            "file": data_path.name,
            "sha256": sha256_file(data_path),
            "rows_in_file": original_rows,
            "rows_used": len(df),
            "invalid_target_rows_removed": invalid_targets,
            "exact_duplicate_rows_removed": exact_duplicate_rows,
            "missing_values_by_column": {
                column: int(count)
                for column, count in df.isna().sum().items()
            },
            "leakage_checks": {
                "target_excluded_from_features": TARGET not in X.columns,
                "preprocessing_inside_cv_pipeline": True,
                "holdout_used_for_model_selection": False,
                "duplicate_feature_groups": int(len(duplicate_feature_groups)),
                "duplicate_feature_rows": int(duplicate_feature_groups["size"].sum()),
                "duplicate_feature_groups_with_conflicting_labels": int(
                    (duplicate_feature_groups["nunique"] > 1).sum()
                ),
                "test_rows_with_feature_vector_also_in_training": int(
                    overlapping_test_rows
                ),
            },
            "class_counts": {
                str(label): int(count) for label, count in class_counts.items()
            },
        },
        "task": "7-class fertilizer-name classification",
        "features": {
            "numeric": NUMERIC_FEATURES,
            "categorical": CATEGORICAL_FEATURES,
            "raw_feature_count": len(NUMERIC_FEATURES) + len(CATEGORICAL_FEATURES),
            "target": TARGET,
        },
        "evaluation": {
            "split": {
                "train_rows": len(X_train),
                "test_rows": len(X_test),
                "test_fraction": TEST_SIZE,
                "random_state": RANDOM_STATE,
                "stratified": True,
            },
            "model_selection": {
                "method": f"{CV_FOLDS}-fold stratified CV on training split only",
                "selection_metric": "accuracy",
                "candidates": cv_results,
                "selected_model": selected_name,
            },
            "holdout": {
                "rows": len(X_test),
                "baseline_most_frequent_class": baseline_metrics,
                "selected_model": holdout_metrics,
                "classification_report": classification_report(
                    y_test,
                    test_predictions,
                    output_dict=True,
                    zero_division=0,
                ),
                "confusion_matrix": confusion_matrix(
                    y_test,
                    test_predictions,
                    labels=sorted(class_counts.index),
                ).tolist(),
                "class_label_order": sorted(class_counts.index),
            },
        },
        "top_transformed_feature_importances": top_features,
        "saved_model": model_path.name,
        "warning": (
            "The selected model did not beat the majority-class holdout accuracy "
            "baseline; do not use it as agronomic advice."
            if holdout_metrics["accuracy"] <= baseline_metrics["accuracy"]
            else "The model predicts labels, not fertilizer quantities, and the "
            "dataset provenance and measurement units are unverified. Validate "
            "before any agronomic use."
        ),
    }
    report_path = output_dir / "evaluation_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(f"Dataset: {data_path}")
    print(f"Rows used: {len(df)}; features: {len(NUMERIC_FEATURES) + len(CATEGORICAL_FEATURES)}")
    print(f"Train/test rows: {len(X_train)}/{len(X_test)}")
    print(f"Selected model: {selected_name}")
    print("Holdout baseline:", json.dumps(report["evaluation"]["holdout"]["baseline_most_frequent_class"]))
    print("Holdout model:", json.dumps(report["evaluation"]["holdout"]["selected_model"]))
    print(f"Saved model: {model_path}")
    print(f"Saved evaluation: {report_path}")


def main():
    parser = argparse.ArgumentParser(
        description="Train and evaluate a fertilizer-name classifier."
    )
    parser.add_argument("--data", type=Path, default=DEFAULT_DATA)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    run(args.data.resolve(), args.output_dir.resolve())


if __name__ == "__main__":
    main()
