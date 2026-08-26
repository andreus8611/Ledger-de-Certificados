"""
Certificate and immutability models.
Core domain: signed, immutable certificates with supersession.
"""

import uuid
import hashlib
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.exceptions import ValidationError
from django.utils import timezone
from simple_history.models import HistoricalRecords


class Certificate(models.Model):
    """
    A certificate is the root entity.
    Once signed, it's immutable; corrections via supersession (new version).
    """
    STATUS_CHOICES = (
        ('draft', _('Draft')),
        ('signed', _('Signed')),
        ('superseded', _('Superseded')),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reference = models.CharField(max_length=50, unique=True, db_index=True)
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft'
    )
    
    created_by = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT,
        related_name='certificates_created'
    )
    signed_by = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT,
        related_name='certificates_signed',
        null=True,
        blank=True
    )
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    signed_at = models.DateTimeField(null=True, blank=True)
    
    superseded_by = models.OneToOneField(
        'self',
        on_delete=models.PROTECT,
        related_name='supersedes',
        null=True,
        blank=True,
        editable=False
    )
    
    content_hash = models.CharField(
        max_length=64,
        blank=True,
        editable=False,
        help_text='SHA-256 hash of canonical content'
    )
    signature = models.TextField(blank=True, editable=False)
    
    description = models.TextField()
    document = models.FileField(upload_to='certificates/%Y/%m/%d/')
    
    history = HistoricalRecords()

    class Meta:
        verbose_name = _('Certificate')
        verbose_name_plural = _('Certificates')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['reference']),
            models.Index(fields=['status', 'created_at']),
            models.Index(fields=['created_by']),
            models.Index(fields=['signed_by']),
        ]

    def __str__(self):
        return f"{self.reference} ({self.get_status_display()})"

    def is_editable(self) -> bool:
        """Only drafts can be edited."""
        return self.status == 'draft'

    def is_signed(self) -> bool:
        return self.status == 'signed'

    def is_superseded(self) -> bool:
        return self.status == 'superseded'

    def compute_hash(self) -> str:
        """Compute SHA-256 hash of canonical content."""
        canonical = f"{self.reference}:{self.description}:{self.created_by.id}".encode()
        return hashlib.sha256(canonical).hexdigest()

    def sign(self, signer, signature: str):
        """
        Sign the certificate (immutable operation).
        """
        if not self.is_editable():
            raise ValidationError(_('Only draft certificates can be signed.'))
        
        if not signer.is_firmante() and not signer.is_admin():
            raise ValidationError(_('User does not have permission to sign.'))
        
        self.status = 'signed'
        self.signed_by = signer
        self.signature = signature
        self.content_hash = self.compute_hash()
        self.signed_at = timezone.now()
        self.save()

    def supersede(self, new_cert):
        """
        Mark this certificate as superseded by a new one.
        """
        if not self.is_signed():
            raise ValidationError(_('Only signed certificates can be superseded.'))
        
        self.status = 'superseded'
        self.superseded_by = new_cert
        self.save()

    def clean(self):
        if self.status == 'signed' and not self.signature:
            raise ValidationError({'signature': _('A signed certificate must have a signature.')})


class CertificateVersion(models.Model):
    """
    Immutable record of each version of a certificate.
    Created automatically when certificate is signed.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    certificate = models.ForeignKey(
        Certificate,
        on_delete=models.CASCADE,
        related_name='versions'
    )
    version_number = models.PositiveIntegerField()
    
    content_snapshot = models.JSONField()
    content_hash = models.CharField(max_length=64, db_index=True)
    signature = models.TextField()
    signed_by = models.ForeignKey(
        'users.User',
        on_delete=models.PROTECT
    )
    signed_at = models.DateTimeField(auto_now_add=True)
    
    is_current = models.BooleanField(default=True)

    class Meta:
        verbose_name = _('Certificate Version')
        verbose_name_plural = _('Certificate Versions')
        unique_together = ['certificate', 'version_number']
        ordering = ['-version_number']
        indexes = [
            models.Index(fields=['certificate', 'version_number']),
            models.Index(fields=['content_hash']),
        ]

    def __str__(self):
        return f"v{self.version_number} of {self.certificate.reference}"
