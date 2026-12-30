# StreamScope: Full-Stack Netflix Data Analysis & Content Classification

An end-to-end data science and full-stack web application exploring the Netflix Movies and TV Shows dataset (**8,807 titles**). StreamScope combines **Exploratory Data Analysis (EDA)**, a **Random Forest Classifier** (77.20% accuracy), and an interactive **Django + SQLite + React 18** web dashboard.

---

## Key Features

### 1. Data Science & Machine Learning
* **Exploratory Data Analysis (`streamscope.ipynb`):** Cleans raw Netflix data (`8,807 × 12` → `8,807 × 17` by fixing 3 misplaced duration values, filling missing values with `"Unknown"`, and engineering `year_added`, `month_added`, `month_num`, `primary_country`, and `primary_genre`) and generates 5 visualizations in `outputs/figures/`.
* **Machine Learning (`netflix_ml_model.ipynb`):** Trains a `RandomForestClassifier` (100 trees) using `release_year`, `year_added`, `primary_country`, and `rating` to classify titles as **Movie** or **TV Show**, achieving **77.20% accuracy**. Saved to `outputs/models/netflix_classifier.pkl` alongside a confusion matrix chart.

### 2. Full-Stack Web Application (`backend/`)
* **Overview Dashboard:** KPI cards (`8,807` total titles, `6,131` Movies, `2,676` TV Shows, `85` countries) and 6 interactive Chart.js charts (including a Total/Split toggle on yearly additions).
* **Explore Catalog:** Debounced search, filters for type, country (`85`), rating (`14`), and genre (`36`), sorting, pagination, and a title detail modal on click.
* **ML Predictor:** Live prediction form with quick-try presets, animated Movie vs. TV Show probability bars, feature importance chart, confusion matrix, and classification report.
* **Notebook Charts:** Gallery of all 6 original Matplotlib PNG figures served directly from `outputs/figures/` with a click-to-zoom lightbox.

---

## Key Trends & Insights

* **Movies vs. TV Shows:** Netflix's catalog is heavily movie-dominant, with **6,131 Movies (69.6%)** compared to **2,676 TV Shows (30.4%)**—more than twice as many movies as shows.
* **Top Content-Producing Countries:** Production is concentrated in the **United States** (~3,200 titles), followed by **India** (~1,000 titles) and the **United Kingdom** (~600+ titles). Canada, Japan, France, South Korea, Spain, Mexico, and Australia round out the top 10.
* **Yearly Growth Trend:** Annual additions remained minimal from **2008 to 2014** before expanding rapidly in **2015–2016**. Additions peaked in **2019** (~2,000 titles), followed by a slight decline in **2020** (~1,880) and **2021** (~1,500).
* **Monthly Seasonality:** Additions average 700–800 titles per month. **July** and **December** are the peak months (800+ titles), while **February** has the fewest additions (~560 titles).

---

## Tech Stack

* **Data & ML:** Python, Pandas, Matplotlib, Scikit-learn, Joblib, JupyterLab
* **Backend:** Django, SQLite (`backend/db.sqlite3`)
* **Frontend:** HTML, CSS, JavaScript, React 18 (CDN + Babel standalone), Chart.js (zero build step)

---

## Folder Structure

```text
├── backend/
│   ├── api/
│   │   ├── management/commands/
│   │   │   └── load_netflix_data.py   # Imports CSV into SQLite
│   │   ├── admin.py                   # Django admin registration
│   │   ├── ml_service.py              # Model loader, encoders & live predictions
│   │   ├── models.py                  # NetflixTitle ORM model
│   │   ├── urls.py                    # API & figure routes
│   │   └── views.py                   # JSON endpoints & React entrypoint
│   ├── static/
│   │   ├── css/styles.css             # Dark Netflix-inspired theme
│   │   └── js/
│   │       ├── api.js                 # Fetch API helpers
│   │       ├── app.jsx                # 4-view React application
│   │       └── charts.jsx             # Reusable Chart.js wrapper
│   ├── streamscope_project/           # Django settings, urls, wsgi
│   ├── templates/index.html           # Main HTML entrypoint
│   ├── manage.py
│   └── requirements.txt
├── data/processed/
│   └── netflix_cleaned.csv            # Cleaned dataset (8,807 × 17)
├── outputs/
│   ├── figures/                       # 6 saved Matplotlib PNG charts
│   └── models/
│       └── netflix_classifier.pkl     # Trained Random Forest model
├── netflix_titles.csv                 # Raw dataset (8,807 × 12)
├── streamscope.ipynb                  # EDA & visualizations notebook
├── netflix_ml_model.ipynb             # ML training & evaluation notebook
└── README.md
