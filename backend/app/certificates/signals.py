"""
Signals for audit trail logging.
"""

from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.utils import timezone
from app.certificates.models import Certificate, CertificateVersion
from app.core.models import AuditEvent


@receiver(post_save, sender=Certificate)
def log_certificate_event(sender, instance, created, **kwargs):
    """Log certificate creation or state change."""
    if created:
        AuditEvent.objects.create(
            event_type='created',
            entity_type='Certificate',
            entity_id=instance.id,
            user=instance.created_by,
            details={
                'reference': instance.reference,
                'status': instance.status,
            }
        )
    elif instance.status == 'signed':
        AuditEvent.objects.create(
            event_type='signed',
            entity_type='Certificate',
            entity_id=instance.id,
            user=instance.signed_by,
            details={
                'reference': instance.reference,
                'signature': instance.signature[:50] if instance.signature else None,
            }
        )
    elif instance.status == 'superseded':
        AuditEvent.objects.create(
            event_type='superseded',
            entity_type='Certificate',
            entity_id=instance.id,
            details={
                'reference': instance.reference,
                'superseded_by': str(instance.superseded_by_id),
            }
        )


@receiver(post_save, sender=CertificateVersion)
def log_certificate_version(sender, instance, created, **kwargs):
    """Log certificate version creation."""
    if created:
        AuditEvent.objects.create(
            event_type='created',
            entity_type='CertificateVersion',
            entity_id=instance.id,
            user=instance.signed_by,
            details={
                'certificate_id': str(instance.certificate_id),
                'version_number': instance.version_number,
                'content_hash': instance.content_hash,
            }
        )
