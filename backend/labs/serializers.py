
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Sum

from rest_framework import serializers

from accounts.models import Quota
from catalog.models import LabTemplate

from .models import Lab, LabResource, LabStorage, LabEvent


User = get_user_model()


# ==========================================
# Resource serializer
# ==========================================

class LabResourceSerializer(serializers.ModelSerializer):

    class Meta:
        model = LabResource
        fields = ["cpu_limit", "ram_limit"]
        read_only_fields = fields


# ==========================================
# Storage serializer
# ==========================================

class LabStorageSerializer(serializers.ModelSerializer):

    class Meta:
        model = LabStorage
        fields = [
            "storage_limit",
            "storage_used",
            "mount_path",
        ]
        read_only_fields = fields


# ==========================================
# Event serializer
# ==========================================

class LabEventSerializer(serializers.ModelSerializer):

    class Meta:
        model = LabEvent
        fields = [
            "id",
            "lab_name",
            "event_type",
            "description",
            "created_at",
        ]
        read_only_fields = fields


# ==========================================
# Lab read serializer
# ==========================================

class LabSerializer(serializers.ModelSerializer):

    template_name = serializers.CharField(
        source="template.name",
        read_only=True
    )

    resources = LabResourceSerializer(read_only=True)
    storage = LabStorageSerializer(read_only=True)
    events = LabEventSerializer(many=True, read_only=True)

    class Meta:
        model = Lab
        fields = [
            "id",
            "name",
            "owner",
            "template",
            "template_name",
            "status",
            "resources",
            "storage",
            "events",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


# ==========================================
# Shared quota validation
# ==========================================

def validate_resource_quota(user, cpu, ram, exclude_lab=None):

    quota, _ = Quota.objects.get_or_create(user=user)

    resources = LabResource.objects.filter(
        lab__owner=user
    )

    if exclude_lab:
        resources = resources.exclude(lab=exclude_lab)

    usage = resources.aggregate(
        total_cpu=Sum("cpu_limit"),
        total_ram=Sum("ram_limit"),
    )

    current_cpu = usage["total_cpu"] or 0
    current_ram = usage["total_ram"] or 0

    if current_cpu + cpu > quota.max_cpu:
        raise serializers.ValidationError({
            "cpu_limit": (
                f"Not enough CPU quota. "
                f"Available: {quota.max_cpu - current_cpu} cores."
            )
        })

    if current_ram + ram > quota.max_ram:
        raise serializers.ValidationError({
            "ram_limit": (
                f"Not enough RAM quota. "
                f"Available: {quota.max_ram - current_ram} MB."
            )
        })


# ==========================================
# Lab creation serializer
# ==========================================

class LabCreateSerializer(serializers.Serializer):

    template = serializers.PrimaryKeyRelatedField(
        queryset=LabTemplate.objects.filter(is_active=True)
    )

    cpu_limit = serializers.IntegerField(min_value=1)
    ram_limit = serializers.IntegerField(min_value=1)

    def create(self, validated_data):

        owner = self.context["request"].user

        template = validated_data["template"]
        cpu = validated_data["cpu_limit"]
        ram = validated_data["ram_limit"]

        with transaction.atomic():

            owner = User.objects.select_for_update().get(pk=owner.pk)

            quota, _ = Quota.objects.get_or_create(user=owner)

            current_labs = Lab.objects.filter(owner=owner).count()

            if current_labs + 1 > quota.max_labs:
                raise serializers.ValidationError({
                    "quota": (
                        f"Lab limit reached. "
                        f"Maximum allowed: {quota.max_labs}."
                    )
                })

            validate_resource_quota(owner, cpu, ram)

            lab_number = current_labs + 1

            while True:
                lab_name = f"{template.name} {lab_number:03d}"

                if not Lab.objects.filter(
                    owner=owner,
                    template=template,
                    name=lab_name
                ).exists():
                    break

                lab_number += 1

            lab = Lab.objects.create(
                owner=owner,
                template=template,
                name=lab_name,
                status=Lab.Status.CREATING,
            )

            LabResource.objects.create(
                lab=lab,
                cpu_limit=cpu,
                ram_limit=ram,
            )

            LabStorage.objects.create(lab=lab)

            LabEvent.objects.create(
                lab=lab,
                event_type=LabEvent.EventType.CREATE,
                description="Lab creation requested.",
            )

        return lab


# ==========================================
# Lab update serializer
# ==========================================

class LabUpdateSerializer(serializers.Serializer):

    cpu_limit = serializers.IntegerField(
        min_value=1,
        required=False
    )

    ram_limit = serializers.IntegerField(
        min_value=1,
        required=False
    )

    storage_limit = serializers.IntegerField(
        min_value=1,
        required=False
    )

    mount_path = serializers.CharField(
        max_length=255,
        required=False
    )

    def validate(self, attrs):

        if not attrs:
            raise serializers.ValidationError(
                "At least one field must be provided."
            )

        lab = self.instance
        owner = lab.owner

        current_resources = LabResource.objects.get(lab=lab)

        cpu = attrs.get("cpu_limit", current_resources.cpu_limit)
        ram = attrs.get("ram_limit", current_resources.ram_limit)

        if "cpu_limit" in attrs or "ram_limit" in attrs:
            validate_resource_quota(
                owner,
                cpu,
                ram,
                exclude_lab=lab
            )

        return attrs

    def update(self, instance, validated_data):

        with transaction.atomic():

            resources = LabResource.objects.select_for_update().get(
                lab=instance
            )

            storage = LabStorage.objects.select_for_update().get(
                lab=instance
            )

            if "cpu_limit" in validated_data:
                resources.cpu_limit = validated_data["cpu_limit"]

            if "ram_limit" in validated_data:
                resources.ram_limit = validated_data["ram_limit"]

            if "storage_limit" in validated_data:
                storage.storage_limit = validated_data["storage_limit"]

            if "mount_path" in validated_data:
                storage.mount_path = validated_data["mount_path"]

            resources.save()
            storage.save()

            LabEvent.objects.create(
                lab=instance,
                event_type=LabEvent.EventType.UPDATE,
                description="Lab configuration updated.",
            )

        return instance
