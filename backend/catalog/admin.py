from django.contrib import admin
from .models import LabCategory, LabTemplate


@admin.register(LabCategory)
class LabCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'id')
    search_fields = ('name',)


@admin.register(LabTemplate)
class LabTemplateAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'id')
    list_filter = ('category',)
    search_fields = ('name',)