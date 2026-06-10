"""Machine learning fraud probability service.

Trains a small RandomForestClassifier on synthetically generated transaction
data and exposes a `predict_probability` method. The model is trained lazily
on first use (or loaded from disk if previously persisted) so the API can
start quickly without a training step.
"""

from __future__ import annotations

import logging
import os
from pathlib import Path
from typing import Dict

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler

logger = logging.getLogger(__name__)

FEATURE_ORDER = ["amount", "country_risk", "device_risk", "velocity", "user_risk"]


class FraudMLService:
    """Lazy-loaded RandomForest fraud classifier."""

    def __init__(self, model_path: str | None = None, seed: int = 7) -> None:
        self._model_path = Path(model_path or "ml/fraud_model.joblib")
        self._scaler_path = self._model_path.with_name("fraud_scaler.joblib")
        self._seed = seed
        self._model: RandomForestClassifier | None = None
        self._scaler: StandardScaler | None = None

    def _ensure_loaded(self) -> None:
        if self._model is not None:
            return

        if self._model_path.exists() and self._scaler_path.exists():
            try:
                self._model = joblib.load(self._model_path)
                self._scaler = joblib.load(self._scaler_path)
                logger.info("Loaded fraud ML model from %s", self._model_path)
                return
            except Exception as exc:  # pragma: no cover - corrupted cache
                logger.warning("Failed to load cached model (%s), retraining", exc)

        self._train_and_persist()

    def _train_and_persist(self, n_samples: int = 20_000) -> None:
        logger.info("Training fraud RandomForest on %d synthetic samples", n_samples)
        X, y = self._generate_dataset(n_samples)
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        model = RandomForestClassifier(
            n_estimators=120,
            max_depth=12,
            class_weight="balanced",
            n_jobs=-1,
            random_state=self._seed,
        )
        model.fit(X_scaled, y)

        self._model = model
        self._scaler = scaler

        try:
            self._model_path.parent.mkdir(parents=True, exist_ok=True)
            joblib.dump(model, self._model_path)
            joblib.dump(scaler, self._scaler_path)
            logger.info("Persisted fraud model to %s", self._model_path)
        except OSError as exc:  # pragma: no cover - non-fatal
            logger.warning("Unable to persist model: %s", exc)

    def _generate_dataset(self, n_samples: int) -> tuple[np.ndarray, np.ndarray]:
        rng = np.random.default_rng(self._seed)
        # Safe transactions: moderate amounts, low risk countries/devices/velocity
        n_safe = int(n_samples * 0.78)
        n_fraud = n_samples - n_safe

        safe = np.column_stack([
            rng.lognormal(mean=7.5, sigma=0.8, size=n_safe),       # amount (mostly < 10k)
            rng.normal(loc=8, scale=4, size=n_safe).clip(0, 100),  # country_risk
            rng.normal(loc=6, scale=3, size=n_safe).clip(0, 100),  # device_risk
            rng.poisson(lam=1.2, size=n_safe),                     # velocity
            rng.normal(loc=12, scale=8, size=n_safe).clip(0, 100), # user_risk
        ])

        fraud = np.column_stack([
            rng.lognormal(mean=10.5, sigma=1.2, size=n_fraud),     # large amounts
            rng.normal(loc=35, scale=15, size=n_fraud).clip(0, 100),
            rng.normal(loc=20, scale=8, size=n_fraud).clip(0, 100),
            rng.poisson(lam=6.0, size=n_fraud),
            rng.normal(loc=55, scale=20, size=n_fraud).clip(0, 100),
        ])

        X = np.vstack([safe, fraud]).astype(np.float32)
        y = np.concatenate([np.zeros(n_safe), np.ones(n_fraud)]).astype(np.int8)

        # Shuffle
        idx = rng.permutation(len(y))
        return X[idx], y[idx]

    def predict_probability(self, features: Dict[str, float]) -> float:
        """Return the predicted fraud probability for a single transaction."""
        self._ensure_loaded()
        assert self._model is not None and self._scaler is not None

        vector = np.array(
            [[float(features.get(name, 0.0)) for name in FEATURE_ORDER]],
            dtype=np.float32,
        )
        scaled = self._scaler.transform(vector)
        probability = float(self._model.predict_proba(scaled)[0][1])
        return probability

    def warmup(self) -> None:
        """Force model training/load on application startup."""
        self._ensure_loaded()


_model_path = os.getenv("FRAUD_MODEL_PATH", "ml/fraud_model.joblib")
ml_service = FraudMLService(model_path=_model_path)
