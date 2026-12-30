from django.db import models


class NetflixTitle(models.Model):
    """Stores a single cleaned Netflix title row from netflix_cleaned.csv."""

    show_id = models.CharField(max_length=20, unique=True)
    type = models.CharField(max_length=20, db_index=True)  # "Movie" or "TV Show"
    title = models.CharField(max_length=300, db_index=True)
    director = models.TextField(default="Unknown")
    cast = models.TextField(default="Unknown")
    country = models.TextField(default="Unknown")
    date_added = models.CharField(max_length=30, blank=True, default="")
    release_year = models.IntegerField(db_index=True)
    rating = models.CharField(max_length=30, default="Unknown", db_index=True)
    duration = models.CharField(max_length=50, default="Unknown")
    listed_in = models.TextField(default="")
    description = models.TextField(default="")

    # Engineered columns from streamscope.ipynb
    year_added = models.IntegerField(null=True, blank=True, db_index=True)
    month_added = models.CharField(max_length=20, blank=True, default="")
    month_num = models.IntegerField(null=True, blank=True)
    primary_country = models.CharField(max_length=120, default="Unknown", db_index=True)
    primary_genre = models.CharField(max_length=120, default="Unknown", db_index=True)

    class Meta:
        ordering = ["-release_year", "title"]
        verbose_name = "Netflix Title"
        verbose_name_plural = "Netflix Titles"

    def __str__(self):
        return f"{self.title} ({self.type}, {self.release_year})"

    def to_dict(self):
        """Serialize model instance to a JSON-friendly dictionary."""
        return {
            "show_id": self.show_id,
            "type": self.type,
            "title": self.title,
            "director": self.director,
            "cast": self.cast,
            "country": self.country,
            "date_added": self.date_added or "Unknown",
            "release_year": self.release_year,
            "rating": self.rating,
            "duration": self.duration,
            "listed_in": self.listed_in,
            "genres": [g.strip() for g in self.listed_in.split(",") if g.strip()],
            "description": self.description,
            "year_added": self.year_added,
            "month_added": self.month_added or "Unknown",
            "month_num": self.month_num,
            "primary_country": self.primary_country,
            "primary_genre": self.primary_genre,
        }
