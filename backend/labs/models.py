
import uuid

from django.db import models
from django.conf import settings

from catalog.models import LabTemplate


class Lab(models.Model):

    class Status(models.TextChoices):
        CREATING = "CREATING", "Creating"
        RUNNING = "RUNNING", "Running"
        STOPPED = "STOPPED", "Stopped"
        ERROR = "ERROR", "Error"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="labs"
    )

    template = models.ForeignKey(
        LabTemplate,
        on_delete=models.PROTECT,
        related_name="labs"
    )

    name = models.CharField(max_length=150)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.CREATING
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class LabStorage(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    lab = models.OneToOneField(
        Lab,
        on_delete=models.CASCADE,
        related_name="storage"
    )

    storage_limit = models.PositiveIntegerField(default=5)
    storage_used = models.PositiveIntegerField(default=0)

    mount_path = models.CharField(
        max_length=255,
        default="/workspace"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Storage - {self.lab.name}"


class LabEvent(models.Model):

    class EventType(models.TextChoices):
        CREATE = "CREATE", "Create"
        START = "START", "Start"
        STOP = "STOP", "Stop"
        DELETE = "DELETE", "Delete"
        ERROR = "ERROR", "Error"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    lab = models.ForeignKey(
        Lab,
        on_delete=models.CASCADE,
        related_name="events"
    )

    event_type = models.CharField(
        max_length=20,
        choices=EventType.choices
    )

    description = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.event_type} - {self.lab.name}"


class LabResource(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    lab = models.OneToOneField(
        Lab,
        on_delete=models.CASCADE,
        related_name="resources"
    )

    cpu_limit = models.PositiveIntegerField(default=1)
    ram_limit = models.PositiveIntegerField(default=1024)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Resources - {self.lab.name}"


class LabCredential(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    lab = models.OneToOneField(
        Lab,
        on_delete=models.CASCADE,
        related_name="credentials"
    )

    username = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    access_url = models.URLField(
        max_length=500,
        blank=True,
        null=True
    )

    password_hash = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Credentials - {self.lab.name}"
