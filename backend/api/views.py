"""
Django views for StreamScope.
Serves:
1. The HTML/CSS/JS/React frontend at `/`
2. JSON API endpoints under `/api/...`
3. Notebook-generated matplotlib PNG charts under `/figures/<filename>`
"""

import json
from pathlib import Path

from django.conf import settings
from django.core.paginator import Paginator
from django.db.models import Avg, Count, Max, Min, Q
from django.http import FileResponse, Http404, JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .ml_service import get_model_info, predict_content_type
from .models import NetflixTitle

MONTH_ORDER = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]

FIGURE_METADATA = [
    {
        "filename": "01_movies_vs_tv_bar.png",
        "title": "Movies vs. TV Shows (Bar Chart)",
        "source": "streamscope.ipynb",
        "description": "Comparison of total Movie titles (6,131) versus TV Shows (2,676) in the cleaned dataset.",
    },
    {
        "filename": "02_movies_vs_tv_pie.png",
        "title": "Movies vs. TV Shows (Percentage Split)",
        "source": "streamscope.ipynb",
        "description": "Percentage breakdown showing Movies make up ~69.6% and TV Shows ~30.4% of the catalog.",
    },
    {
        "filename": "03_top_10_countries.png",
        "title": "Top 10 Content-Producing Countries",
        "source": "streamscope.ipynb",
        "description": "Horizontal bar chart ranking the leading primary countries producing titles on Netflix.",
    },
    {
        "filename": "04_yearly_additions_line.png",
        "title": "Titles Added Each Year",
        "source": "streamscope.ipynb",
        "description": "Line chart tracking the rapid growth of Netflix catalog additions over time.",
    },
    {
        "filename": "05_monthly_additions.png",
        "title": "Content Additions by Month",
        "source": "streamscope.ipynb",
        "description": "Seasonal distribution of when titles are added to Netflix across the 12 months.",
    },
    {
        "filename": "06_confusion_matrix.png",
        "title": "ML Confusion Matrix",
        "source": "netflix_ml_model.ipynb",
        "description": "Evaluation matrix for the Random Forest classifier predicting Movie vs. TV Show (77.20% accuracy).",
    },
]


def index(request):
    """Render the main React single-page frontend."""
    return render(request, "index.html")


@require_GET
def overview_api(request):
    """Return KPI summary cards and chart series data for the dashboard."""
    qs = NetflixTitle.objects.all()
    total = qs.count()
    movies = qs.filter(type="Movie").count()
    tv_shows = qs.filter(type="TV Show").count()

    year_stats = qs.aggregate(
        min_release=Min("release_year"),
        max_release=Max("release_year"),
        avg_release=Avg("release_year"),
    )

    unique_countries = (
        qs.exclude(primary_country="Unknown")
        .values("primary_country")
        .distinct()
        .count()
    )

    top_rating_row = (
        qs.exclude(rating="Unknown")
        .values("rating")
        .annotate(count=Count("id"))
        .order_by("-count")
        .first()
    )

    top_genre_row = (
        qs.exclude(primary_genre="Unknown")
        .values("primary_genre")
        .annotate(count=Count("id"))
        .order_by("-count")
        .first()
    )

    # Top 10 countries
    top_countries = list(
        qs.exclude(primary_country="Unknown")
        .values("primary_country")
        .annotate(count=Count("id"))
        .order_by("-count")[:10]
    )

    # Yearly additions
    yearly_additions = list(
        qs.exclude(year_added__isnull=True)
        .values("year_added")
        .annotate(count=Count("id"))
        .order_by("year_added")
    )

    # Monthly additions ordered Jan -> Dec
    monthly_raw = {
        row["month_added"]: row["count"]
        for row in qs.exclude(month_added="").values("month_added").annotate(count=Count("id"))
    }
    monthly_additions = [
        {"month": m, "count": monthly_raw.get(m, 0)} for m in MONTH_ORDER
    ]

    # Top 10 ratings
    top_ratings = list(
        qs.exclude(rating="Unknown")
        .values("rating")
        .annotate(count=Count("id"))
        .order_by("-count")[:10]
    )

    # Top 10 primary genres
    top_genres = list(
        qs.exclude(primary_genre="Unknown")
        .values("primary_genre")
        .annotate(count=Count("id"))
        .order_by("-count")[:10]
    )

    # Titles added split by type per year (from 2015 onward for clean visual)
    yearly_by_type_raw = (
        qs.filter(year_added__gte=2015)
        .values("year_added", "type")
        .annotate(count=Count("id"))
        .order_by("year_added")
    )
    years_map = {}
    for row in yearly_by_type_raw:
        yr = row["year_added"]
        years_map.setdefault(yr, {"year": yr, "Movie": 0, "TV Show": 0})
        years_map[yr][row["type"]] = row["count"]
    yearly_by_type = [years_map[y] for y in sorted(years_map)]

    return JsonResponse(
        {
            "kpis": {
                "total_titles": total,
                "movies": movies,
                "tv_shows": tv_shows,
                "movies_pct": round((movies / total) * 100, 1) if total else 0,
                "tv_pct": round((tv_shows / total) * 100, 1) if total else 0,
                "unique_countries": unique_countries,
                "top_rating": top_rating_row["rating"] if top_rating_row else "N/A",
                "top_rating_count": top_rating_row["count"] if top_rating_row else 0,
                "top_genre": top_genre_row["primary_genre"] if top_genre_row else "N/A",
                "min_release_year": year_stats["min_release"],
                "max_release_year": year_stats["max_release"],
                "avg_release_year": round(year_stats["avg_release"], 1) if year_stats["avg_release"] else None,
            },
            "charts": {
                "type_distribution": [
                    {"label": "Movie", "count": movies},
                    {"label": "TV Show", "count": tv_shows},
                ],
                "top_countries": [
                    {"label": row["primary_country"], "count": row["count"]}
                    for row in top_countries
                ],
                "yearly_additions": [
                    {"label": str(row["year_added"]), "count": row["count"]}
                    for row in yearly_additions
                ],
                "monthly_additions": monthly_additions,
                "top_ratings": [
                    {"label": row["rating"], "count": row["count"]}
                    for row in top_ratings
                ],
                "top_genres": [
                    {"label": row["primary_genre"], "count": row["count"]}
                    for row in top_genres
                ],
                "yearly_by_type": yearly_by_type,
            },
        }
    )


@require_GET
def filters_api(request):
    """Return unique dropdown options for exploring the catalog."""
    qs = NetflixTitle.objects.all()
    countries = list(
        qs.exclude(primary_country="Unknown")
        .order_by("primary_country")
        .values_list("primary_country", flat=True)
        .distinct()
    )
    ratings = list(
        qs.exclude(rating="Unknown")
        .order_by("rating")
        .values_list("rating", flat=True)
        .distinct()
    )
    genres = list(
        qs.exclude(primary_genre="Unknown")
        .order_by("primary_genre")
        .values_list("primary_genre", flat=True)
        .distinct()
    )
    return JsonResponse(
        {
            "types": ["Movie", "TV Show"],
            "countries": countries,
            "ratings": ratings,
            "genres": genres,
        }
    )


@require_GET
def titles_api(request):
    """Search, filter, sort, and paginate Netflix titles."""
    qs = NetflixTitle.objects.all()

    q = request.GET.get("q", "").strip()
    content_type = request.GET.get("type", "").strip()
    country = request.GET.get("country", "").strip()
    rating = request.GET.get("rating", "").strip()
    genre = request.GET.get("genre", "").strip()
    sort = request.GET.get("sort", "newest").strip()

    if q:
        qs = qs.filter(
            Q(title__icontains=q)
            | Q(director__icontains=q)
            | Q(cast__icontains=q)
            | Q(description__icontains=q)
        )
    if content_type in ("Movie", "TV Show"):
        qs = qs.filter(type=content_type)
    if country:
        qs = qs.filter(primary_country=country)
    if rating:
        qs = qs.filter(rating=rating)
    if genre:
        qs = qs.filter(primary_genre=genre)

    sort_map = {
        "newest": ("-release_year", "title"),
        "oldest": ("release_year", "title"),
        "title_asc": ("title",),
        "title_desc": ("-title",),
        "added_newest": ("-year_added", "-month_num", "title"),
    }
    qs = qs.order_by(*sort_map.get(sort, ("-release_year", "title")))

    try:
        page_num = max(1, int(request.GET.get("page", 1)))
    except ValueError:
        page_num = 1
    try:
        page_size = min(48, max(6, int(request.GET.get("page_size", 12))))
    except ValueError:
        page_size = 12

    paginator = Paginator(qs, page_size)
    page_obj = paginator.get_page(page_num)

    return JsonResponse(
        {
            "results": [item.to_dict() for item in page_obj.object_list],
            "page": page_obj.number,
            "page_size": page_size,
            "total_pages": paginator.num_pages,
            "total_results": paginator.count,
            "has_next": page_obj.has_next(),
            "has_previous": page_obj.has_previous(),
        }
    )


@require_GET
def title_detail_api(request, show_id):
    """Return full details for a single title by show_id."""
    try:
        item = NetflixTitle.objects.get(show_id=show_id)
    except NetflixTitle.DoesNotExist:
        raise Http404("Title not found")
    return JsonResponse(item.to_dict())


@require_GET
def ml_info_api(request):
    """Return ML model metrics, feature importances, and valid input options."""
    try:
        return JsonResponse(get_model_info())
    except Exception as exc:
        return JsonResponse({"error": str(exc)}, status=500)


@csrf_exempt
@require_POST
def ml_predict_api(request):
    """Predict Movie vs TV Show from JSON input using the saved RandomForest model."""
    try:
        payload = json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON body."}, status=400)

    try:
        release_year = int(payload.get("release_year"))
        year_added = int(payload.get("year_added"))
        primary_country = str(payload.get("primary_country", "")).strip()
        rating = str(payload.get("rating", "")).strip()
    except (TypeError, ValueError):
        return JsonResponse(
            {"error": "Please provide valid integers for release_year and year_added."},
            status=400,
        )

    if not primary_country or not rating:
        return JsonResponse(
            {"error": "primary_country and rating are required."},
            status=400,
        )

    try:
        result = predict_content_type(release_year, year_added, primary_country, rating)
        return JsonResponse(result)
    except ValueError as exc:
        return JsonResponse({"error": str(exc)}, status=400)
    except Exception as exc:
        return JsonResponse({"error": f"Prediction failed: {exc}"}, status=500)


@require_GET
def figures_api(request):
    """List the saved notebook matplotlib figures available in outputs/figures/."""
    figures_dir = Path(settings.FIGURES_DIR)
    items = []
    for meta in FIGURE_METADATA:
        file_path = figures_dir / meta["filename"]
        if file_path.exists():
            items.append({**meta, "url": f"/figures/{meta['filename']}"})
    return JsonResponse({"figures": items})


@require_GET
def serve_figure(request, filename):
    """Safely serve a PNG chart generated by the Jupyter notebooks."""
    allowed_names = {m["filename"] for m in FIGURE_METADATA}
    if filename not in allowed_names:
        raise Http404("Figure not found")

    file_path = Path(settings.FIGURES_DIR) / filename
    if not file_path.exists():
        raise Http404("Figure file missing")

    return FileResponse(open(file_path, "rb"), content_type="image/png")
