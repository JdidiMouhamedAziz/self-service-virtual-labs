
from rest_framework import serializers
from .models import LabCategory, LabTemplate


class LabCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = LabCategory
        fields = '__all__'


class LabTemplateSerializer(serializers.ModelSerializer):

    class Meta:
        model = LabTemplate
        fields = '__all__'
