from django.urls import path
from . import views

urlpatterns = [
    # Frontend single-page app
    path("", views.index, name="index"),

    # JSON API endpoints
    path("api/overview/", views.overview_api, name="overview_api"),
    path("api/filters/", views.filters_api, name="filters_api"),
    path("api/titles/", views.titles_api, name="titles_api"),
    path("api/titles/<str:show_id>/", views.title_detail_api, name="title_detail_api"),
    path("api/ml/info/", views.ml_info_api, name="ml_info_api"),
    path("api/ml/predict/", views.ml_predict_api, name="ml_predict_api"),
    path("api/figures/", views.figures_api, name="figures_api"),

    # Notebook matplotlib figures
    path("figures/<str:filename>", views.serve_figure, name="serve_figure"),
]
