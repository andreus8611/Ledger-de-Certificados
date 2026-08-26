"""
Admin configuration for certificates.
"""

from django.contrib import admin
from simple_history.admin import SimpleHistoryAdmin
from app.certificates.models import Certificate, CertificateVersion


@admin.register(Certificate)
class CertificateAdmin(SimpleHistoryAdmin):
    list_display = ['reference', 'status', 'created_by', 'signed_by', 'created_at']
    list_filter = ['status', 'created_at', 'signed_at']
    search_fields = ['reference', 'description']
    readonly_fields = ['id', 'created_at', 'signed_at', 'content_hash', 'signature']
    fieldsets = (
        ('Identificación', {'fields': ('id', 'reference')}),
        ('Contenido', {'fields': ('description', 'document')}),
        ('Estado', {'fields': ('status', 'created_by', 'signed_by', 'signed_at')}),
        ('Firmas & Hash', {'fields': ('content_hash', 'signature')}),
        ('Supersesión', {'fields': ('superseded_by',)}),
        ('Timestamps', {'fields': ('created_at',)}),
    )
    ordering = ['-created_at']


@admin.register(CertificateVersion)
class CertificateVersionAdmin(admin.ModelAdmin):
    list_display = ['certificate', 'version_number', 'signed_by', 'signed_at', 'is_current']
    list_filter = ['is_current', 'signed_at', 'certificate']
    search_fields = ['certificate__reference', 'content_hash']
    readonly_fields = ['id', 'content_hash', 'signed_at', 'content_snapshot']
    ordering = ['-signed_at']
