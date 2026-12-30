
import uuid

from django.db import models
from django.conf import settings

from catalog.models import LabTemplate


# =====================================================
# LAB MODEL
# =====================================================

class Lab(models.Model):

    class Status(models.TextChoices):
        CREATING = "CREATING", "Creating"
        RUNNING = "RUNNING", "Running"
        STOPPED = "STOPPED", "Stopped"
        ERROR = "ERROR", "Error"

    # Unique identifier for each lab.
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    # User who owns this lab.
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="labs"
    )

    # Catalog template used to create this lab.
    template = models.ForeignKey(
        LabTemplate,
        on_delete=models.PROTECT,
        related_name="labs"
    )

    # Automatically generated name based on the template.
    # The application will generate this during lab creation.
    name = models.CharField(
        max_length=150,
        editable=False
    )

    # Current lifecycle status of the lab.
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.CREATING
    )

    # Automatically recorded timestamps.
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


# =====================================================
# LAB STORAGE MODEL
# =====================================================

class LabStorage(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    # Each lab has one storage configuration.
    lab = models.OneToOneField(
        Lab,
        on_delete=models.CASCADE,
        related_name="storage"
    )

    # Storage values are expressed in GB.
    storage_limit = models.PositiveIntegerField(default=5)
    storage_used = models.PositiveIntegerField(default=0)

    # Directory mounted inside the lab environment.
    mount_path = models.CharField(
        max_length=255,
        default="/workspace"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Storage - {self.lab.name}"


# =====================================================
# LAB EVENT MODEL
# =====================================================

class LabEvent(models.Model):

    class EventType(models.TextChoices):
        CREATE = "CREATE", "Create"
        UPDATE = "UPDATE", "Update"
        START = "START", "Start"
        STOP = "STOP", "Stop"
        DELETE = "DELETE", "Delete"
        ERROR = "ERROR", "Error"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    # Keep historical events even after their lab is deleted.
    lab = models.ForeignKey(
        Lab,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="events"
    )

    # Preserve the lab name for historical records.
    lab_name = models.CharField(
        max_length=150,
        blank=True,
        default=""
    )

    event_type = models.CharField(
        max_length=20,
        choices=EventType.choices
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if self.lab and not self.lab_name:
            self.lab_name = self.lab.name

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.event_type} - {self.lab_name}"

# =====================================================
# LAB RESOURCE MODEL
# =====================================================

class LabResource(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    # Each lab has one resource configuration.
    lab = models.OneToOneField(
        Lab,
        on_delete=models.CASCADE,
        related_name="resources"
    )

    # CPU cores and RAM in MB.
    cpu_limit = models.PositiveIntegerField(default=1)
    ram_limit = models.PositiveIntegerField(default=1024)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Resources - {self.lab.name}"


# =====================================================
# LAB CREDENTIAL MODEL
# =====================================================

class LabCredential(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    # Each lab has one credential record.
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

    # URL used to access the lab.
    access_url = models.URLField(
        max_length=500,
        blank=True,
        null=True
    )

    # Stores a password hash, never a plain-text password.
    password_hash = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Credentials - {self.lab.name}"
