# OceanVision 🐠
### AI-Powered Marine Species Intelligence & Oceanographic Research Platform

A multi-model fish identification, genomic taxonomy, and oceanographic research platform combining:

1. **OceanVision Web App (Flask MVC)** — YOLOv8n + MobileNetV2 + OpenCV morphological analysis, interactive Leaflet ocean map, species database, and Render deployment.
2. **Marine Research Portal API (FastAPI)** — Standalone REST API (`backend_taxonomy/`) serving PyTorch CNN fish classification, Scikit-Learn ocean climate & biodiversity regression, and 7-rank k-mer genomic taxonomy.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Manaswin05/Oceanography)
[![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0-black?logo=flask)](https://flask.palletsprojects.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.103-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.1-EE4C2C.svg?logo=pytorch&logoColor=white)](https://pytorch.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## Features

| Feature | Detail |
|---|---|
| **Fish identification (Flask)** | YOLOv8n detection + MobileNetV2 species classification + 30-feature OpenCV morphological analysis |
| **Fish classifier (FastAPI)** | 4-block PyTorch CNN across 9 species classes (**94.07% validation accuracy**) |
| **Interactive ocean map** | Leaflet.js with Esri Ocean tiles, habitat polygons, migration routes, species density heatmap |
| **Species database** | Searchable encyclopaedia of Indian Ocean species with IUCN conservation status |
| **DNA taxonomy** | k-mer vectorization → 7-level taxonomic classification (Kingdom → Species) |
| **Ocean data prediction** | Environmental parameters (SST, pH, bleaching severity) → species count & biodiversity index (**R² = 0.9745**) |
| **Otolith analysis** | Research portal for CMLRE otolith image data |

---

## Local Setup

### Prerequisites
- Python 3.11
- Node.js 18+ (for npm convenience scripts & React frontend)

### 1. Run OceanVision (Flask MVC)

```bash
# Clone & create virtual environment
git clone https://github.com/Manaswin05/Oceanography.git
cd Oceanography
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS / Linux

# Install Python dependencies & configure env
pip install -r requirements.txt
copy .env.example .env

# (First time only) Generate taxonomy artifacts from dataset
python scripts/generate_artifacts.py

# Start Flask server
python app.py
# → http://127.0.0.1:5000
```

To run Flask alongside the legacy research portal pages:
```bash
npm install
npm run dev      # starts Flask on :5000 and http-server on :5500 concurrently
```

### 2. Run the FastAPI Research Backend (`backend_taxonomy/`)

```bash
pip install -r backend_taxonomy/requirements.txt
cd backend_taxonomy
uvicorn api:app --reload --host 127.0.0.1 --port 8000
```

- **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)
- **Postman Collection**: import `postman_collection.json` from the repo root.

---

## Model Weights (Flask App)

Large binary model files for the Flask pipeline are **not stored in git**. Either place them manually in `models/` (`fish_classifier_mobilenetv2.keras`, `yolov8n.pt`, `taxonomy_model.h5`, and `models/artifacts/*.pkl`), or set external download URLs (`KERAS_MODEL_URL`, `YOLO_MODEL_URL`, `TAXONOMY_MODEL_URL`, `ARTIFACTS_URL`) and run `scripts/download_models.py`.

> The Flask app starts immediately even without model weights, falling back to OpenCV-only analysis.

---

## API Endpoints

### OceanVision Flask API (`/api/v1/*`)

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Full model status + species count |
| `GET` | `/api/v1/ready` | Lightweight readiness probe |
| `POST` | `/api/v1/analyze` | Fish image analysis (multipart, field: `image`) |
| `POST` | `/api/v1/predict` | DNA taxonomy prediction (JSON) |
| `POST` | `/api/v1/predict-ocean` | Ocean environment → species count (JSON) |
| `GET` | `/api/v1/species` | List all species (`?query=&habitat=`) |
| `GET` | `/api/v1/species/<key>` | Single species by key |
| `GET` | `/api/v1/map-data` | Lightweight species list for Leaflet map |

### FastAPI Research Portal (`backend_taxonomy/api.py`)

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | API root & model status |
| `GET` | `/health` | Lightweight liveness probe |
| `POST` | `/predict` | Classify single DNA sequence (7 taxonomic ranks) |
| `POST` | `/predict/batch` | Batch classify up to 10 DNA sequences |
| `POST` | `/predict-ocean` | Predict species observed, biodiversity index & stress |
| `POST` | `/analyze-image` | Classify fish specimen image (`taxonomy`, `otolith`, `habitat`) |
| `GET` | `/sample-images` | List built-in test images in `sample_images/` |

---

## Deploy on Render

The repo ships with a `render.yaml` configured for `Manaswin05/Oceanography`:
- **Plan**: Starter (recommended for TensorFlow RAM requirements)
- **Start command**: `gunicorn --workers 1 --threads 4 --timeout 120 --preload`
- **Health check**: `/api/v1/health`

---

## Environment Variables (Flask)

| Variable | Default | Description |
|---|---|---|
| `FLASK_ENV` | `development` | `development` or `production` |
| `SECRET_KEY` | auto-generated | Flask session secret (set in production) |
| `FLASK_PORT` | `5000` | Port for dev server |
| `FLASK_DEBUG` | `true` | Enable Flask debug mode |
| `PORT` | `5000` | Used by Render / Gunicorn |

---

## License

MIT © [Manaswin](https://github.com/Manaswin05)
