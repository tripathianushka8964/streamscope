# StreamScope — Netflix Analytics & ML Explorer

A beginner-friendly **full-stack web project** built from the existing `streamscope` data analysis and machine learning notebooks.

- **Frontend:** HTML5, CSS3, Vanilla JS (`fetch`), React 18, and Chart.js (zero Node.js build step required)
- **Backend:** Django + SQLite ORM + JSON API + Scikit-Learn model serving (`outputs/models/netflix_classifier.pkl`)

## Project Structure

```text
streamscope/
├── netflix_titles.csv                  # Original raw dataset (8,807 rows)
├── streamscope.ipynb                   # Data cleaning & EDA notebook
├── netflix_ml_model.ipynb              # Random Forest ML training notebook
├── data/processed/netflix_cleaned.csv  # Cleaned dataset (17 columns)
├── outputs/
│   ├── figures/                        # 6 saved matplotlib PNG charts
│   └── models/netflix_classifier.pkl   # Saved RandomForestClassifier (77.20% accuracy)
└── backend/                            # Django + React full-stack web app
    ├── manage.py
    ├── requirements.txt
    ├── streamscope_project/            # Django project settings & URLs
    ├── api/
    │   ├── models.py                   # NetflixTitle SQLite database model
    │   ├── admin.py                    # Django admin registration
    │   ├── ml_service.py               # Loads netflix_classifier.pkl & predicts
    │   ├── views.py                    # API endpoints + frontend view + figure server
    │   ├── urls.py                     # App routes
    │   └── management/commands/
    │       └── load_netflix_data.py    # Imports CSV into SQLite
    ├── templates/index.html            # Main HTML page loading React & Chart.js
    └── static/
        ├── css/styles.css              # Responsive dark theme styles
        └── js/
            ├── api.js                  # Fetch API helpers
            ├── charts.jsx              # Reusable Chart.js React wrapper
            └── app.jsx                 # React UI (Overview, Catalog, Predictor, Charts)
```

## Features

1. **Overview Dashboard** — KPI cards (total titles, movies, TV shows, countries, top rating) and 6 interactive Chart.js charts (Movies vs. TV Shows, Yearly Additions with Total/Split toggle, Top 10 Countries, Monthly Additions, Top 10 Ratings, Top 10 Genres).
2. **Explore Catalog** — Live debounced search across title/director/cast/description, dropdown filters (type, country, rating, genre), sorting, pagination, and a detailed popup modal for every title.
3. **ML Predictor** — Interactive form connected to the saved `RandomForestClassifier` (`outputs/models/netflix_classifier.pkl`) with quick-try presets, probability bars, feature importance chart, confusion matrix, and classification report.
4. **Notebook Charts** — Gallery displaying the 6 original matplotlib PNG figures from `outputs/figures/` with lightbox preview.

## How to Run Locally

Use your Anaconda Python (which already has `pandas`, `scikit-learn`, `joblib`, and `django` installed):

```powershell
# 1. Run migrations (already done once)
C:\Users\HP\anaconda3\python.exe backend\manage.py migrate

# 2. Load the cleaned CSV into SQLite (already done once)
C:\Users\HP\anaconda3\python.exe backend\manage.py load_netflix_data

# 3. Start the Django development server
C:\Users\HP\anaconda3\python.exe backend\manage.py runserver
```

Then open **http://127.0.0.1:8000/** in your browser.

*(Optional)* Explore the built-in Django Admin panel by creating a superuser:

```powershell
C:\Users\HP\anaconda3\python.exe backend\manage.py createsuperuser
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Serves the React frontend |
| `GET` | `/api/overview/` | KPI stats & chart series data |
| `GET` | `/api/filters/` | Unique dropdown options (countries, ratings, genres) |
| `GET` | `/api/titles/?q=&type=&country=&rating=&genre=&sort=&page=` | Paginated catalog search & filter |
| `GET` | `/api/titles/<show_id>/` | Single title detail |
| `GET` | `/api/ml/info/` | Model accuracy, feature importances, confusion matrix & dropdowns |
| `POST` | `/api/ml/predict/` | Predicts `Movie` vs `TV Show` from 4 JSON inputs |
| `GET` | `/api/figures/` | Lists saved notebook PNG charts |
| `GET` | `/figures/<filename>` | Serves a notebook PNG chart |

> **Note:** The frontend loads React 18, Babel, Chart.js, and the Inter font from public CDNs, so an internet connection is needed when viewing the page in the browser.
