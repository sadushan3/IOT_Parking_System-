# MLModels_trained

A machine learning project for parking occupancy prediction and analysis.

## Project Structure

```
MLModels_trained/
├── src/
│   ├── config/
│   │   └── settings.py
│   ├── core/
│   │   ├── db_client.py
│   │   └── file_manager.py
│   ├── repositories/
│   │   └── parking_repository.py
│   ├── preprocess/
│   │   └── data_preprocessor.py
│   ├── models/
│   │   ├── temporal_trend_model.py
│   │   ├── anomaly_detector.py
│   │   ├── clustering_model.py
│   │   └── occupancy_classifier.py
│   ├── visualization/
│   │   └── temporal_visualizer.py
│   └── main.py
├── outputs/
├── .env
├── requirements.txt
└── README.md
```

## Installation

Install the required dependencies:

```bash
pip install -r requirements.txt
```

## Usage

Run the main application:

```bash
python src/main.py
```

## Features

- **Temporal Trend Analysis**: Analyze time-series patterns in parking data
- **Anomaly Detection**: Identify unusual occupancy patterns
- **Clustering**: Group similar parking patterns
- **Occupancy Classification**: Predict parking space availability
- **Visualization**: Generate temporal visualizations of results
- **TinyML Export**: Train four compact edge models and convert each to TensorFlow Lite

## TinyML Training

Train four TinyML models from `slothistory` and alert data, then export TensorFlow Lite artifacts for edge inference:

```bash
python src/train_tinyml.py
```

This script saves:

- `outputs/tinyml_status_classifier.h5`
- `outputs/tinyml_status_classifier.tflite`
- `outputs/tinyml_occupancy_regressor.h5`
- `outputs/tinyml_occupancy_regressor.tflite`
- `outputs/tinyml_cluster_pattern_classifier.h5`
- `outputs/tinyml_cluster_pattern_classifier.tflite`
- `outputs/tinyml_alert_autoencoder.h5`
- `outputs/tinyml_alert_autoencoder.tflite`
- `outputs/tinyml_training_report.txt`

## Configuration

Configure your environment variables in `.env` file.


frontend - npm run dev
backend - node server.js
