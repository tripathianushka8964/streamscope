/* =========================================================
   StreamScope React Frontend
   Connects to the Django JSON API via window.StreamScopeAPI
   ========================================================= */

const { useState, useEffect, useMemo } = React;
const API = window.StreamScopeAPI;
const ChartCanvas = window.ChartCanvas;
const C = window.CHART_DEFAULTS;

function baseChartOptions(horizontal = false) {
  const axisX = {
    ticks: { color: C.textColor, font: { size: 11 } },
    grid: { color: horizontal ? C.gridColor : "transparent" },
  };
  const axisY = {
    ticks: { color: C.textColor, font: { size: 11 } },
    grid: { color: horizontal ? "transparent" : C.gridColor },
    beginAtZero: true,
  };
  return {
    plugins: {
      legend: {
        labels: { color: "#d1d5db", font: { size: 12 }, boxWidth: 12 },
      },
      tooltip: {
        backgroundColor: C.tooltipBg,
        borderColor: C.tooltipBorder,
        borderWidth: 1,
        padding: 10,
        titleColor: "#f4f4f6",
        bodyColor: "#d1d5db",
      },
    },
    scales: {
      x: axisX,
      y: axisY,
    },
  };
}

/* -------------------- Navbar -------------------- */
function Navbar({ activeTab, setActiveTab, totalTitles }) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "catalog", label: "Explore Catalog" },
    { id: "predictor", label: "ML Predictor" },
    { id: "figures", label: "Notebook Charts" },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => setActiveTab("overview")}>
          <div className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M5 4L19 12L5 20V4Z" fill="white" />
            </svg>
          </div>
          <div className="brand-text">
            Stream<span>Scope</span>
          </div>
        </div>

        <nav className="nav-links" aria-label="Main navigation">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="nav-badge">
          {totalTitles ? `${totalTitles.toLocaleString()} titles` : "Netflix Dataset"}
        </div>
      </div>
    </header>
  );
}

/* -------------------- Overview Page -------------------- */
function OverviewPage({ data, loading, error, onNavigate }) {
  const [yearlyMode, setYearlyMode] = useState("total");

  const typeChartData = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.charts.type_distribution.map((d) => d.label),
      datasets: [
        {
          data: data.charts.type_distribution.map((d) => d.count),
          backgroundColor: ["#e50914", "#38bdf8"],
          borderColor: "#14141a",
          borderWidth: 3,
          hoverOffset: 8,
        },
      ],
    };
  }, [data]);

  const typeChartOptions = useMemo(
    () => ({
      cutout: "62%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#d1d5db", padding: 16, font: { size: 12 } },
        },
        tooltip: {
          backgroundColor: C.tooltipBg,
          borderColor: C.tooltipBorder,
          borderWidth: 1,
        },
      },
    }),
    []
  );

  const yearlyData = useMemo(() => {
    if (!data) return null;
    if (yearlyMode === "split") {
      return {
        labels: data.charts.yearly_by_type.map((d) => String(d.year)),
        datasets: [
          {
            label: "Movies",
            data: data.charts.yearly_by_type.map((d) => d.Movie),
            borderColor: "#e50914",
            backgroundColor: "rgba(229, 9, 20, 0.16)",
            fill: true,
            tension: 0.35,
            pointRadius: 4,
          },
          {
            label: "TV Shows",
            data: data.charts.yearly_by_type.map((d) => d["TV Show"]),
            borderColor: "#38bdf8",
            backgroundColor: "rgba(56, 189, 248, 0.12)",
            fill: true,
            tension: 0.35,
            pointRadius: 4,
          },
        ],
      };
    }
    return {
      labels: data.charts.yearly_additions.map((d) => d.label),
      datasets: [
        {
          label: "Titles Added",
          data: data.charts.yearly_additions.map((d) => d.count),
          borderColor: "#e50914",
          backgroundColor: "rgba(229, 9, 20, 0.18)",
          fill: true,
          tension: 0.3,
          pointRadius: 3.5,
          pointHoverRadius: 6,
        },
      ],
    };
  }, [data, yearlyMode]);

  const countriesData = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.charts.top_countries.map((d) => d.label),
      datasets: [
        {
          label: "Titles",
          data: data.charts.top_countries.map((d) => d.count),
          backgroundColor: "rgba(229, 9, 20, 0.85)",
          borderRadius: 6,
        },
      ],
    };
  }, [data]);

  const monthlyData = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.charts.monthly_additions.map((d) => d.month.slice(0, 3)),
      datasets: [
        {
          label: "Titles Added",
          data: data.charts.monthly_additions.map((d) => d.count),
          backgroundColor: "rgba(178, 7, 16, 0.88)",
          hoverBackgroundColor: "#e50914",
          borderRadius: 6,
        },
      ],
    };
  }, [data]);

  const ratingsData = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.charts.top_ratings.map((d) => d.label),
      datasets: [
        {
          label: "Titles",
          data: data.charts.top_ratings.map((d) => d.count),
          backgroundColor: "rgba(56, 189, 248, 0.82)",
          hoverBackgroundColor: "#38bdf8",
          borderRadius: 6,
        },
      ],
    };
  }, [data]);

  const genresData = useMemo(() => {
    if (!data) return null;
    return {
      labels: data.charts.top_genres.map((d) => d.label),
      datasets: [
        {
          label: "Titles",
          data: data.charts.top_genres.map((d) => d.count),
          backgroundColor: "rgba(244, 63, 94, 0.82)",
          hoverBackgroundColor: "#fb7185",
          borderRadius: 6,
        },
      ],
    };
  }, [data]);

  if (loading) {
    return <div className="state-box">Loading dashboard analytics from Django...</div>;
  }
  if (error) {
    return <div className="error-banner">{error}</div>;
  }
  if (!data) return null;

  const { kpis } = data;

  return (
    <div>
      <section className="hero">
        <div>
          <span className="hero-tag">Django + React + Scikit-Learn</span>
          <h1>Explore Netflix Content Insights & ML Predictions</h1>
          <p>
            Interactive dashboard built on the cleaned StreamScope dataset (
            {kpis.total_titles.toLocaleString()} titles from {kpis.min_release_year} to{" "}
            {kpis.max_release_year}) with a live Random Forest classifier.
          </p>
        </div>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => onNavigate("catalog")}>
            Browse Catalog
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate("predictor")}>
            Try ML Predictor
          </button>
        </div>
      </section>

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Titles</div>
          <div className="kpi-value">{kpis.total_titles.toLocaleString()}</div>
          <div className="kpi-sub">
            Released {kpis.min_release_year}–{kpis.max_release_year} (avg {kpis.avg_release_year})
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Movies</div>
          <div className="kpi-value accent">{kpis.movies.toLocaleString()}</div>
          <div className="kpi-sub">{kpis.movies_pct}% of the catalog</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">TV Shows</div>
          <div className="kpi-value tv">{kpis.tv_shows.toLocaleString()}</div>
          <div className="kpi-sub">{kpis.tv_pct}% of the catalog</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Countries & Top Rating</div>
          <div className="kpi-value">{kpis.unique_countries}</div>
          <div className="kpi-sub">
            Top rating: <strong>{kpis.top_rating}</strong> ({kpis.top_rating_count.toLocaleString()})
          </div>
        </div>
      </section>

      <section className="charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Movies vs. TV Shows</h3>
              <p className="card-subtitle">Share of content types across the cleaned dataset</p>
            </div>
          </div>
          <ChartCanvas type="doughnut" data={typeChartData} options={typeChartOptions} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Titles Added by Year</h3>
              <p className="card-subtitle">
                {yearlyMode === "total" ? "All years available (2008–2021)" : "Movies vs TV Shows (2015–2021)"}
              </p>
            </div>
            <div className="toggle-group">
              <button
                className={`toggle-btn ${yearlyMode === "total" ? "active" : ""}`}
                onClick={() => setYearlyMode("total")}
              >
                Total
              </button>
              <button
                className={`toggle-btn ${yearlyMode === "split" ? "active" : ""}`}
                onClick={() => setYearlyMode("split")}
              >
                Split
              </button>
            </div>
          </div>
          <ChartCanvas type="line" data={yearlyData} options={baseChartOptions(false)} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Top 10 Producing Countries</h3>
              <p className="card-subtitle">Based on primary_country (excluding Unknown)</p>
            </div>
          </div>
          <ChartCanvas
            type="bar"
            data={countriesData}
            options={{
              ...baseChartOptions(true),
              indexAxis: "y",
              plugins: { ...baseChartOptions(true).plugins, legend: { display: false } },
            }}
            className="tall"
          />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Content Additions by Month</h3>
              <p className="card-subtitle">Seasonal trend ordered January through December</p>
            </div>
          </div>
          <ChartCanvas
            type="bar"
            data={monthlyData}
            options={{
              ...baseChartOptions(false),
              plugins: { ...baseChartOptions(false).plugins, legend: { display: false } },
            }}
            className="tall"
          />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Top 10 Content Ratings</h3>
              <p className="card-subtitle">Distribution across maturity ratings</p>
            </div>
          </div>
          <ChartCanvas
            type="bar"
            data={ratingsData}
            options={{
              ...baseChartOptions(false),
              plugins: { ...baseChartOptions(false).plugins, legend: { display: false } },
            }}
          />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Top 10 Primary Genres</h3>
              <p className="card-subtitle">First listed category per title</p>
            </div>
          </div>
          <ChartCanvas
            type="bar"
            data={genresData}
            options={{
              ...baseChartOptions(true),
              indexAxis: "y",
              plugins: { ...baseChartOptions(true).plugins, legend: { display: false } },
            }}
          />
        </div>
      </section>
    </div>
  );
}

/* -------------------- Title Detail Modal -------------------- */
function TitleModal({ title, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!title) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose} aria-label="Close">
          &times;
        </button>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span className={`badge ${title.type === "Movie" ? "badge-movie" : "badge-tv"}`}>
            {title.type}
          </span>
          <span className="badge badge-neutral">{title.rating}</span>
          <span className="badge badge-neutral">{title.show_id.toUpperCase()}</span>
        </div>

        <h2 className="modal-title">{title.title}</h2>
        <div className="title-meta">
          <span>Released: {title.release_year}</span>
          <span>Duration: {title.duration}</span>
          <span>Added: {title.date_added}</span>
        </div>

        <p className="modal-desc">{title.description}</p>

        <div className="detail-grid">
          <div className="detail-item">
            <div className="k">Director</div>
            <div className="v">{title.director}</div>
          </div>
          <div className="detail-item">
            <div className="k">Country</div>
            <div className="v">{title.country}</div>
          </div>
          <div className="detail-item" style={{ gridColumn: "1 / -1" }}>
            <div className="k">Cast</div>
            <div className="v">{title.cast}</div>
          </div>
        </div>

        <div className="tags-row">
          {title.genres.map((g) => (
            <span key={g} className="tag">
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------- Catalog Page -------------------- */
function CatalogPage() {
  const [filters, setFilters] = useState({ types: [], countries: [], ratings: [], genres: [] });
  const [query, setQuery] = useState({
    q: "",
    type: "",
    country: "",
    rating: "",
    genre: "",
    sort: "newest",
    page: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTitle, setSelectedTitle] = useState(null);

  useEffect(() => {
    API.getFilters()
      .then(setFilters)
      .catch((err) => setError(err.message));
  }, []);

  // Debounce typing in search box
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery((prev) => (prev.q === searchInput ? prev : { ...prev, q: searchInput, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setLoading(true);
    setError("");
    API.getTitles({ ...query, page_size: 12 })
      .then(setResult)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [query]);

  const updateFilter = (field, value) => {
    setQuery((prev) => ({ ...prev, [field]: value, page: 1 }));
  };

  const resetFilters = () => {
    setSearchInput("");
    setQuery({ q: "", type: "", country: "", rating: "", genre: "", sort: "newest", page: 1 });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Explore Netflix Catalog</h2>
          <p>Search and filter titles stored in the Django SQLite database.</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={resetFilters}>
          Reset Filters
        </button>
      </div>

      <section className="filters-bar">
        <div className="field">
          <label htmlFor="search-q">Search</label>
          <input
            id="search-q"
            className="input"
            type="text"
            placeholder="Title, director, cast, keyword..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="filter-type">Type</label>
          <select
            id="filter-type"
            className="select"
            value={query.type}
            onChange={(e) => updateFilter("type", e.target.value)}
          >
            <option value="">All Types</option>
            {filters.types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-country">Country</label>
          <select
            id="filter-country"
            className="select"
            value={query.country}
            onChange={(e) => updateFilter("country", e.target.value)}
          >
            <option value="">All Countries</option>
            {filters.countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-rating">Rating</label>
          <select
            id="filter-rating"
            className="select"
            value={query.rating}
            onChange={(e) => updateFilter("rating", e.target.value)}
          >
            <option value="">All Ratings</option>
            {filters.ratings.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-genre">Genre</label>
          <select
            id="filter-genre"
            className="select"
            value={query.genre}
            onChange={(e) => updateFilter("genre", e.target.value)}
          >
            <option value="">All Genres</option>
            {filters.genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="filter-sort">Sort</label>
          <select
            id="filter-sort"
            className="select"
            value={query.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
          >
            <option value="newest">Release: Newest</option>
            <option value="oldest">Release: Oldest</option>
            <option value="added_newest">Added: Recent</option>
            <option value="title_asc">Title: A–Z</option>
            <option value="title_desc">Title: Z–A</option>
          </select>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      {result && (
        <div className="catalog-meta">
          <span>
            Showing <strong>{result.results.length}</strong> of{" "}
            <strong>{result.total_results.toLocaleString()}</strong> matching titles
          </span>
          <span>
            Page {result.page} of {result.total_pages}
          </span>
        </div>
      )}

      {loading ? (
        <div className="state-box">Fetching titles from Django API...</div>
      ) : result && result.results.length === 0 ? (
        <div className="state-box">No titles match your current search/filters.</div>
      ) : result ? (
        <section className="titles-grid">
          {result.results.map((item) => (
            <article key={item.show_id} className="title-card" onClick={() => setSelectedTitle(item)}>
              <div className="title-card-top">
                <span className={`badge ${item.type === "Movie" ? "badge-movie" : "badge-tv"}`}>
                  {item.type}
                </span>
                <span className="badge badge-neutral">{item.rating}</span>
              </div>

              <h3 className="title-name">{item.title}</h3>

              <div className="title-meta">
                <span>{item.release_year}</span>
                <span>{item.duration}</span>
                <span>{item.primary_country}</span>
              </div>

              <p className="title-desc">{item.description}</p>

              <div className="tags-row">
                {item.genres.slice(0, 2).map((g) => (
                  <span key={g} className="tag">
                    {g}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {result && result.total_pages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary btn-sm"
            disabled={!result.has_previous}
            onClick={() => setQuery((p) => ({ ...p, page: p.page - 1 }))}
          >
            &larr; Previous
          </button>
          <span className="page-info">
            Page <strong>{result.page}</strong> of <strong>{result.total_pages}</strong>
          </span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={!result.has_next}
            onClick={() => setQuery((p) => ({ ...p, page: p.page + 1 }))}
          >
            Next &rarr;
          </button>
        </div>
      )}

      <TitleModal title={selectedTitle} onClose={() => setSelectedTitle(null)} />
    </div>
  );
}

/* -------------------- ML Predictor Page -------------------- */
function PredictorPage() {
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState({
    release_year: 2020,
    year_added: 2021,
    primary_country: "United States",
    rating: "PG-13",
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    API.getMLInfo()
      .then((data) => {
        setInfo(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const runPrediction = (payload) => {
    setPredicting(true);
    setError("");
    API.predictType(payload)
      .then(setPrediction)
      .catch((err) => setError(err.message))
      .finally(() => setPredicting(false));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runPrediction(form);
  };

  const applyPreset = (preset) => {
    setForm(preset);
    runPrediction(preset);
  };

  const importanceData = useMemo(() => {
    if (!info) return null;
    return {
      labels: info.feature_importances.map((f) => f.label),
      datasets: [
        {
          label: "Importance (%)",
          data: info.feature_importances.map((f) => f.importance),
          backgroundColor: ["#e50914", "#f97316", "#38bdf8", "#a855f7"],
          borderRadius: 6,
        },
      ],
    };
  }, [info]);

  if (loading) {
    return <div className="state-box">Loading trained Random Forest model metadata...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Movie vs. TV Show ML Predictor</h2>
          <p>
            Powered by the saved <code>outputs/models/netflix_classifier.pkl</code> trained in{" "}
            <code>netflix_ml_model.ipynb</code>.
          </p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <section className="predictor-layout">
        <form className="card" onSubmit={handleSubmit}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Enter Title Features</h3>
              <p className="card-subtitle">Same 4 features used during model training</p>
            </div>
          </div>

          <div className="presets-row">
            <span className="presets-label">Quick Try:</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                applyPreset({
                  release_year: 2020,
                  year_added: 2021,
                  primary_country: "United States",
                  rating: "PG-13",
                })
              }
            >
              US · 2020 · PG-13
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                applyPreset({
                  release_year: 2021,
                  year_added: 2021,
                  primary_country: "South Korea",
                  rating: "TV-MA",
                })
              }
            >
              South Korea · 2021 · TV-MA
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                applyPreset({
                  release_year: 2019,
                  year_added: 2020,
                  primary_country: "Japan",
                  rating: "TV-14",
                })
              }
            >
              Japan · 2019 · TV-14
            </button>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="pred-release">Release Year</label>
              <input
                id="pred-release"
                className="input"
                type="number"
                min={info?.release_year_min || 1925}
                max={2030}
                value={form.release_year}
                onChange={(e) => setForm((p) => ({ ...p, release_year: Number(e.target.value) }))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="pred-added">Year Added to Netflix</label>
              <input
                id="pred-added"
                className="input"
                type="number"
                min={info?.year_added_min || 2008}
                max={2030}
                value={form.year_added}
                onChange={(e) => setForm((p) => ({ ...p, year_added: Number(e.target.value) }))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="pred-country">Primary Country</label>
              <select
                id="pred-country"
                className="select"
                value={form.primary_country}
                onChange={(e) => setForm((p) => ({ ...p, primary_country: e.target.value }))}
              >
                {(info?.countries || []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="pred-rating">Content Rating</label>
              <select
                id="pred-rating"
                className="select"
                value={form.rating}
                onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))}
              >
                {(info?.ratings || []).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={predicting}>
            {predicting ? "Running Model..." : "Predict Content Type"}
          </button>
        </form>

        <div className="card prediction-result">
          {!prediction ? (
            <>
              <div className="kpi-label">Prediction Result</div>
              <p style={{ color: "var(--text-muted)", maxWidth: 320, margin: "8px auto 0" }}>
                Adjust the features on the left or click a preset button to run live inference via Django.
              </p>
            </>
          ) : (
            <>
              <div className="kpi-label">Predicted Content Type</div>
              <div
                className={`prediction-verdict ${
                  prediction.prediction === "Movie" ? "movie" : "tv"
                }`}
              >
                {prediction.prediction}
              </div>
              <div className="kpi-sub">
                Model confidence: <strong>{prediction.confidence}%</strong>
              </div>

              <div className="prob-bars">
                <div>
                  <div className="prob-row-top">
                    <span>Movie</span>
                    <span>{prediction.probabilities["Movie"]}%</span>
                  </div>
                  <div className="prob-track">
                    <div
                      className="prob-fill movie"
                      style={{ width: `${prediction.probabilities["Movie"]}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="prob-row-top">
                    <span>TV Show</span>
                    <span>{prediction.probabilities["TV Show"]}%</span>
                  </div>
                  <div className="prob-track">
                    <div
                      className="prob-fill tv"
                      style={{ width: `${prediction.probabilities["TV Show"]}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="kpi-sub" style={{ marginTop: 18 }}>
                Input: {prediction.input.primary_country} · {prediction.input.rating} · Released{" "}
                {prediction.input.release_year} · Added {prediction.input.year_added}
              </p>
            </>
          )}
        </div>
      </section>

      {info && (
        <>
          <section className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Algorithm</div>
              <div className="kpi-value" style={{ fontSize: "1.25rem" }}>
                Random Forest
              </div>
              <div className="kpi-sub">{info.n_estimators} decision trees</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Test Accuracy</div>
              <div className="kpi-value accent">{info.accuracy}%</div>
              <div className="kpi-sub">On {info.test_size.toLocaleString()} held-out titles</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Rows Used</div>
              <div className="kpi-value">{info.dataset_rows_used.toLocaleString()}</div>
              <div className="kpi-sub">80/20 train-test split</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Input Features</div>
              <div className="kpi-value tv">{info.features.length}</div>
              <div className="kpi-sub">Label-encoded categories + years</div>
            </div>
          </section>

          <section className="charts-grid">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Feature Importance</h3>
                  <p className="card-subtitle">How strongly each feature influences predictions</p>
                </div>
              </div>
              <ChartCanvas
                type="bar"
                data={importanceData}
                options={{
                  ...baseChartOptions(false),
                  plugins: { ...baseChartOptions(false).plugins, legend: { display: false } },
                }}
              />
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Evaluation Metrics</h3>
                  <p className="card-subtitle">Confusion matrix & classification report</p>
                </div>
              </div>

              <div className="cm-grid">
                <div />
                <div className="cm-head">Pred: Movie</div>
                <div className="cm-head">Pred: TV Show</div>

                <div className="cm-row-label">Actual: Movie</div>
                <div className="cm-cell cm-hit">
                  <strong>{info.confusion_matrix[0][0]}</strong>
                  <span>True Movie</span>
                </div>
                <div className="cm-cell cm-miss">
                  <strong>{info.confusion_matrix[0][1]}</strong>
                  <span>False TV Show</span>
                </div>

                <div className="cm-row-label">Actual: TV Show</div>
                <div className="cm-cell cm-miss">
                  <strong>{info.confusion_matrix[1][0]}</strong>
                  <span>False Movie</span>
                </div>
                <div className="cm-cell cm-hit">
                  <strong>{info.confusion_matrix[1][1]}</strong>
                  <span>True TV Show</span>
                </div>
              </div>

              <table className="metrics-table" style={{ marginTop: 18 }}>
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Precision</th>
                    <th>Recall</th>
                    <th>F1-Score</th>
                    <th>Support</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(info.classification_report).map(([cls, m]) => (
                    <tr key={cls}>
                      <td>
                        <strong>{cls}</strong>
                      </td>
                      <td>{m.precision}%</td>
                      <td>{m.recall}%</td>
                      <td>{m.f1_score}%</td>
                      <td>{m.support}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

/* -------------------- Notebook Figures Page -------------------- */
function FiguresPage() {
  const [figures, setFigures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    API.getFigures()
      .then((res) => setFigures(res.figures || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Saved Notebook Charts</h2>
          <p>
            Original matplotlib figures from <code>outputs/figures/</code> generated by{" "}
            <code>streamscope.ipynb</code> and <code>netflix_ml_model.ipynb</code>.
          </p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="state-box">Loading notebook figures...</div>
      ) : figures.length === 0 ? (
        <div className="state-box">No figures found in outputs/figures/.</div>
      ) : (
        <section className="figures-grid">
          {figures.map((fig) => (
            <article key={fig.filename} className="figure-card" onClick={() => setLightbox(fig)}>
              <div className="figure-img-wrap">
                <img src={fig.url} alt={fig.title} loading="lazy" />
              </div>
              <div className="figure-body">
                <span className="badge badge-neutral">{fig.source}</span>
                <h3>{fig.title}</h3>
                <p>{fig.description}</p>
              </div>
            </article>
          ))}
        </section>
      )}

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div className="modal-panel wide" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setLightbox(null)} aria-label="Close">
              &times;
            </button>
            <span className="badge badge-neutral">{lightbox.source}</span>
            <h2 className="modal-title">{lightbox.title}</h2>
            <p className="card-subtitle" style={{ marginBottom: 14 }}>
              {lightbox.description}
            </p>
            <div style={{ background: "#fff", borderRadius: 12, padding: 12, textAlign: "center" }}>
              <img
                src={lightbox.url}
                alt={lightbox.title}
                style={{ maxWidth: "100%", maxHeight: "65vh", objectFit: "contain" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------- Root App -------------------- */
function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.getOverview()
      .then(setOverview)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalTitles={overview?.kpis?.total_titles}
      />

      <main className="main-content">
        <div className="container">
          {activeTab === "overview" && (
            <OverviewPage
              data={overview}
              loading={loading}
              error={error}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === "catalog" && <CatalogPage />}
          {activeTab === "predictor" && <PredictorPage />}
          {activeTab === "figures" && <FiguresPage />}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          StreamScope — Beginner Full-Stack Netflix Data &amp; ML Project (HTML · CSS · JS · React · Django)
        </div>
      </footer>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
