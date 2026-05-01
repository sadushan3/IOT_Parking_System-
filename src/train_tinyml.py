import os
import sys
import joblib

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from src.config.settings import Settings
from src.core.db_client import MongoDBClient
from src.core.file_manager import FileManager
from src.preprocess.data_preprocessor import DataPreprocessor
from src.repositories.parking_repository import ParkingRepository


class TinyMLTrainer:
    def __init__(self):
        self.db_client = MongoDBClient()
        self.repository = None
        self.preprocessor = DataPreprocessor()

    def connect(self):
        db = self.db_client.connect()
        if db is None:
            raise ConnectionError("MongoDB connection failed.")
        self.repository = ParkingRepository(self.db_client)

    # =========================
    # SAFE SPLIT
    # =========================
    @staticmethod
    def split(X, y, stratify=None):
        if len(X) < 5:
            print(f"⚠️ Only {len(X)} samples → using full dataset")
            return X, X, y, y

        if stratify is not None and len(np.unique(stratify)) > 1:
            return train_test_split(X, y, test_size=0.2, random_state=42, stratify=stratify)

        return train_test_split(X, y, test_size=0.2, random_state=42)

    # =========================
    # LOAD SLOTS
    # =========================
    def load_slots(self):
        slots_df = self.repository.get_slots_df()

        if slots_df is None or slots_df.empty:
            print("⚠️ No DB data → generating synthetic slot data...")

            timestamps = pd.date_range(start="2024-01-01", periods=100, freq="h")

            slots_df = pd.DataFrame({
                "timestamp": timestamps,
                "status": np.random.choice(["FREE", "OCCUPIED"], size=100),
                "distance": np.random.uniform(1, 10, 100),
            })

        slots_df = self.preprocessor.preprocess_slots(slots_df)

        if "status_num" not in slots_df.columns:
            raise ValueError("❌ Preprocessing failed: status_num missing")

        if "distance" not in slots_df.columns:
            slots_df["distance"] = 0.0

        slots_df["prev_status"] = slots_df["status_num"].shift(1).fillna(0)
        slots_df["rolling_occupancy"] = slots_df["status_num"].rolling(5).mean().fillna(0)

        print("📊 Slot Data Size:", len(slots_df))
        return slots_df

    # =========================
    # LOAD ALERTS
    # =========================
    def load_alerts(self):
        alerts_df = self.repository.get_alerts_df()

        if alerts_df is None or alerts_df.empty:
            print("⚠️ No alert data → generating synthetic alerts...")

            timestamps = pd.date_range(start="2024-01-01", periods=100, freq="h")

            alerts_df = pd.DataFrame({
                "timestamp": timestamps,
                "value": np.random.uniform(0, 100, 100),
            })

        alerts_df = self.preprocessor.preprocess_alerts(alerts_df)

        if "value" not in alerts_df.columns:
            raise ValueError("❌ value column missing after preprocessing")

        alerts_df["value"] = pd.to_numeric(alerts_df["value"], errors="coerce").fillna(0)

        print("📊 Alert Data Size:", len(alerts_df))
        return alerts_df

    # =========================
    # SAVE MODEL
    # =========================
    def save_tflite(self, model, name):
        model.save(os.path.join(Settings.OUTPUT_DIR, f"{name}.h5"))

        converter = tf.lite.TFLiteConverter.from_keras_model(model)
        converter.optimizations = [tf.lite.Optimize.DEFAULT]

        tflite_model = converter.convert()

        with open(os.path.join(Settings.OUTPUT_DIR, f"{name}.tflite"), "wb") as f:
            f.write(tflite_model)

    # =========================
    # MODELS
    # =========================
    def build_classifier(self, dim):
        model = tf.keras.Sequential([
            tf.keras.layers.Input(shape=(dim,)),
            tf.keras.layers.Dense(8, activation="relu"),
            tf.keras.layers.Dense(4, activation="relu"),
            tf.keras.layers.Dense(1, activation="sigmoid"),
        ])
        model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
        return model

    def build_regressor(self, dim):
        model = tf.keras.Sequential([
            tf.keras.layers.Input(shape=(dim,)),
            tf.keras.layers.Dense(8, activation="relu"),
            tf.keras.layers.Dense(4, activation="relu"),
            tf.keras.layers.Dense(1),
        ])
        model.compile(optimizer="adam", loss="mse", metrics=["mae"])
        return model

    def build_autoencoder(self, dim):
        inp = tf.keras.Input(shape=(dim,))
        x = tf.keras.layers.Dense(6, activation="relu")(inp)
        x = tf.keras.layers.Dense(3, activation="relu")(x)
        x = tf.keras.layers.Dense(6, activation="relu")(x)
        out = tf.keras.layers.Dense(dim)(x)

        model = tf.keras.Model(inp, out)
        model.compile(optimizer="adam", loss="mse")
        return model

    # =========================
    # TRAINERS
    # =========================
    def train_status(self, df):
        features = ["hour", "day_of_week", "distance", "prev_status", "rolling_occupancy"]

        X = df[features].astype(np.float32)
        y = df["status_num"].astype(np.float32)

        scaler = StandardScaler()
        X = scaler.fit_transform(X)

        joblib.dump(scaler, os.path.join(Settings.OUTPUT_DIR, "status_scaler.pkl"))

        X_train, X_test, y_train, y_test = self.split(X, y, stratify=y)

        model = self.build_classifier(X_train.shape[1])
        model.fit(X_train, y_train, epochs=10, verbose=0)

        _, acc = model.evaluate(X_test, y_test, verbose=0)

        self.save_tflite(model, "status_model")

        return acc

    def train_regressor(self, df):
        grp = df.groupby(["hour", "day_of_week"])["status_num"].mean().reset_index()

        if len(grp) < 5:
            print("⚠️ Not enough grouped data → skipping regressor")
            return 0

        X = grp[["hour", "day_of_week"]].astype(np.float32)
        y = grp["status_num"].astype(np.float32)

        scaler = StandardScaler()
        X = scaler.fit_transform(X)

        joblib.dump(scaler, os.path.join(Settings.OUTPUT_DIR, "reg_scaler.pkl"))

        X_train, X_test, y_train, y_test = self.split(X, y)

        model = self.build_regressor(X_train.shape[1])
        model.fit(X_train, y_train, epochs=10, verbose=0)

        _, mae = model.evaluate(X_test, y_test, verbose=0)

        self.save_tflite(model, "reg_model")

        return mae

    def train_autoencoder(self, df):
        X = df[["value", "hour", "day_of_week"]].astype(np.float32)

        scaler = StandardScaler()
        X = scaler.fit_transform(X)

        joblib.dump(scaler, os.path.join(Settings.OUTPUT_DIR, "alert_scaler.pkl"))

        X_train, X_test, _, _ = self.split(X, X)

        model = self.build_autoencoder(X_train.shape[1])
        model.fit(X_train, X_train, epochs=10, verbose=0)

        recon = model.predict(X_test)
        mse = np.mean((X_test - recon) ** 2)

        self.save_tflite(model, "alert_model")

        return mse

    # =========================
    # RUN
    # =========================
    def train_all(self):
        FileManager.ensure_output_dir(Settings.OUTPUT_DIR)
        self.connect()

        slots = self.load_slots()
        alerts = self.load_alerts()

        print("🚀 Training Status Model...")
        print("Accuracy:", self.train_status(slots))

        print("🚀 Training Regressor...")
        print("MAE:", self.train_regressor(slots))

        print("🚀 Training Autoencoder...")
        print("MSE:", self.train_autoencoder(alerts))

        print("✅ TRAINING COMPLETED")


if __name__ == "__main__":
    TinyMLTrainer().train_all()