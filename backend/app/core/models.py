"""
Core models for compliance and audit.
ISO 10012:2026 + ALCOA+ compliance principles.
"""

from django.db import models
from django.utils.translation import gettext_lazy as _


class AuditEvent(models.Model):
    """
    Base model for audit trail events.
    Append-only; no updates or deletes.
    """
    EVENT_TYPES = (
        ('created', _('Created')),
        ('updated', _('Updated')),
        ('signed', _('Signed')),
        ('superseded', _('Superseded')),
        ('accessed', _('Accessed')),
    )

    event_type = models.CharField(max_length=20, choices=EVENT_TYPES)
    entity_type = models.CharField(max_length=50)
    entity_id = models.UUIDField()
    user = models.ForeignKey('users.User', on_delete=models.PROTECT, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    details = models.JSONField(default=dict)

    class Meta:
        ordering = ['-timestamp']
        verbose_name = _('Audit Event')
        verbose_name_plural = _('Audit Events')
        indexes = [
            models.Index(fields=['entity_type', 'entity_id', 'timestamp']),
            models.Index(fields=['user', 'timestamp']),
        ]

    def __str__(self):
        return f"{self.event_type} - {self.entity_type}:{self.entity_id}"
