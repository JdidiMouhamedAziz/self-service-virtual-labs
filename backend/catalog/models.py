import uuid
from django.db import models


class LabCategory(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    name = models.CharField(
        max_length=150,
        unique=True
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    def __str__(self):
        return self.name


class LabTemplate(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    name = models.CharField(
        max_length=150
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    configuration = models.JSONField(
        default=dict,
        blank=True
    )

    category = models.ForeignKey(
        LabCategory,
        on_delete=models.PROTECT,
        related_name='templates'
    )

    def __str__(self):
        return self.name