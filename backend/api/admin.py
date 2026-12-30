from django.contrib import admin
from .models import NetflixTitle


@admin.register(NetflixTitle)
class NetflixTitleAdmin(admin.ModelAdmin):
    list_display = ("show_id", "title", "type", "release_year", "rating", "primary_country", "primary_genre")
    list_filter = ("type", "rating", "year_added")
    search_fields = ("title", "director", "cast", "country", "listed_in")
    ordering = ("-release_year", "title")
