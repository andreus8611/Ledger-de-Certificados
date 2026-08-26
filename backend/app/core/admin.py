"""
Admin configuration for core.
"""

from django.contrib import admin
from app.core.models import AuditEvent


@admin.register(AuditEvent)
class AuditEventAdmin(admin.ModelAdmin):
    list_display = ['event_type', 'entity_type', 'user', 'timestamp', 'ip_address']
    list_filter = ['event_type', 'entity_type', 'timestamp']
    search_fields = ['entity_id', 'user__email', 'ip_address']
    readonly_fields = ['id', 'timestamp', 'entity_id', 'details']
    date_hierarchy = 'timestamp'
    ordering = ['-timestamp']
