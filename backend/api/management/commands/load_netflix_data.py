"""
Custom Django management command to load netflix_cleaned.csv into SQLite.

Usage:
    python manage.py load_netflix_data
"""

import pandas as pd
from django.conf import settings
from django.core.management.base import BaseCommand

from api.models import NetflixTitle


def _clean_int(val):
    if pd.isna(val):
        return None
    try:
        return int(float(val))
    except (TypeError, ValueError):
        return None


def _clean_str(val, default=""):
    if pd.isna(val):
        return default
    return str(val).strip()


class Command(BaseCommand):
    help = "Load cleaned Netflix dataset from data/processed/netflix_cleaned.csv into SQLite."

    def handle(self, *args, **options):
        csv_path = settings.CLEANED_CSV_PATH
        if not csv_path.exists():
            self.stderr.write(self.style.ERROR(f"CSV file not found: {csv_path}"))
            return

        self.stdout.write(f"Reading {csv_path} ...")
        df = pd.read_csv(csv_path)

        records = []
        for row in df.to_dict(orient="records"):
            records.append(
                NetflixTitle(
                    show_id=_clean_str(row.get("show_id")),
                    type=_clean_str(row.get("type")),
                    title=_clean_str(row.get("title")),
                    director=_clean_str(row.get("director"), "Unknown"),
                    cast=_clean_str(row.get("cast"), "Unknown"),
                    country=_clean_str(row.get("country"), "Unknown"),
                    date_added=_clean_str(row.get("date_added"), ""),
                    release_year=_clean_int(row.get("release_year")) or 0,
                    rating=_clean_str(row.get("rating"), "Unknown"),
                    duration=_clean_str(row.get("duration"), "Unknown"),
                    listed_in=_clean_str(row.get("listed_in"), ""),
                    description=_clean_str(row.get("description"), ""),
                    year_added=_clean_int(row.get("year_added")),
                    month_added=_clean_str(row.get("month_added"), ""),
                    month_num=_clean_int(row.get("month_num")),
                    primary_country=_clean_str(row.get("primary_country"), "Unknown"),
                    primary_genre=_clean_str(row.get("primary_genre"), "Unknown"),
                )
            )

        NetflixTitle.objects.all().delete()
        NetflixTitle.objects.bulk_create(records, batch_size=500)

        self.stdout.write(
            self.style.SUCCESS(f"Successfully loaded {len(records)} Netflix titles into SQLite!")
        )
