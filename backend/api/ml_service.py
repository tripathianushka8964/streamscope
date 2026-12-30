"""
ML service for StreamScope.

Loads the pre-trained RandomForestClassifier saved by netflix_ml_model.ipynb
(outputs/models/netflix_classifier.pkl) and reconstructs the exact LabelEncoder
mappings from data/processed/netflix_cleaned.csv so predictions work seamlessly.
"""

import joblib
import pandas as pd
from django.conf import settings
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

FEATURES = ["release_year", "year_added", "primary_country", "rating"]
TARGET = "type"

_cache = None


def _load_bundle():
    """Load and cache the trained model, encoders, and evaluation metrics."""
    global _cache
    if _cache is not None:
        return _cache

    df = pd.read_csv(settings.CLEANED_CSV_PATH)
    ml_df = df[FEATURES + [TARGET]].dropna().copy()

    le_country = LabelEncoder()
    le_rating = LabelEncoder()
    le_type = LabelEncoder()

    ml_df["primary_country"] = le_country.fit_transform(ml_df["primary_country"].astype(str))
    ml_df["rating"] = le_rating.fit_transform(ml_df["rating"].astype(str))
    ml_df["type"] = le_type.fit_transform(ml_df["type"].astype(str))

    X = ml_df[FEATURES]
    y = ml_df[TARGET]

    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = joblib.load(settings.MODEL_PATH)
    y_pred = model.predict(X_test)

    acc = float(accuracy_score(y_test, y_pred))
    report = classification_report(y_test, y_pred, target_names=le_type.classes_, output_dict=True)
    cm = confusion_matrix(y_test, y_pred).tolist()

    feature_labels = {
        "release_year": "Release Year",
        "year_added": "Year Added",
        "primary_country": "Primary Country",
        "rating": "Rating",
    }
    feature_importances = sorted(
        [
            {
                "feature": feat,
                "label": feature_labels[feat],
                "importance": round(float(imp) * 100, 2),
            }
            for feat, imp in zip(FEATURES, model.feature_importances_)
        ],
        key=lambda item: item["importance"],
        reverse=True,
    )

    countries = sorted(le_country.classes_.tolist())
    ratings = sorted(le_rating.classes_.tolist())

    _cache = {
        "model": model,
        "le_country": le_country,
        "le_rating": le_rating,
        "le_type": le_type,
        "info": {
            "model_name": "Random Forest Classifier",
            "n_estimators": int(getattr(model, "n_estimators", 100)),
            "features": [feature_labels[f] for f in FEATURES],
            "classes": le_type.classes_.tolist(),
            "dataset_rows_used": int(len(ml_df)),
            "test_size": int(len(X_test)),
            "accuracy": round(acc * 100, 2),
            "confusion_matrix": cm,
            "classification_report": {
                cls: {
                    "precision": round(float(report[cls]["precision"]) * 100, 1),
                    "recall": round(float(report[cls]["recall"]) * 100, 1),
                    "f1_score": round(float(report[cls]["f1-score"]) * 100, 1),
                    "support": int(report[cls]["support"]),
                }
                for cls in le_type.classes_
            },
            "feature_importances": feature_importances,
            "countries": countries,
            "ratings": ratings,
            "release_year_min": int(df["release_year"].min()),
            "release_year_max": int(df["release_year"].max()),
            "year_added_min": int(df["year_added"].dropna().min()),
            "year_added_max": int(df["year_added"].dropna().max()),
        },
    }
    return _cache


def get_model_info():
    """Return metadata, metrics, and valid dropdown values for the ML Predictor."""
    return _load_bundle()["info"]


def predict_content_type(release_year, year_added, primary_country, rating):
    """Predict whether a title is a Movie or TV Show using the saved RandomForest model."""
    bundle = _load_bundle()
    le_country = bundle["le_country"]
    le_rating = bundle["le_rating"]
    le_type = bundle["le_type"]
    model = bundle["model"]

    if primary_country not in le_country.classes_:
        raise ValueError(f"Unsupported country: {primary_country}")
    if rating not in le_rating.classes_:
        raise ValueError(f"Unsupported rating: {rating}")

    sample = pd.DataFrame(
        [
            {
                "release_year": int(release_year),
                "year_added": float(year_added),
                "primary_country": int(le_country.transform([primary_country])[0]),
                "rating": int(le_rating.transform([rating])[0]),
            }
        ]
    )

    pred_idx = int(model.predict(sample)[0])
    probs = model.predict_proba(sample)[0]
    classes = le_type.classes_.tolist()

    prob_map = {cls: round(float(p) * 100, 1) for cls, p in zip(classes, probs)}
    prediction = classes[pred_idx]

    return {
        "prediction": prediction,
        "confidence": prob_map[prediction],
        "probabilities": prob_map,
        "input": {
            "release_year": int(release_year),
            "year_added": int(year_added),
            "primary_country": primary_country,
            "rating": rating,
        },
    }
