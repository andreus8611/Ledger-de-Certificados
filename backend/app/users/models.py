"""
User and role models.
RBAC (Role-Based Access Control) with segregation of duties.
"""

import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser, Group, Permission
from django.utils.translation import gettext_lazy as _
from app.users.managers import UserManager


class Role(models.Model):
    """
    System roles: Admin, Elaborador, Firmante, Auditor.
    Linked to Django groups for permission management.
    """
    ROLE_CHOICES = (
        ('admin', _('Admin')),
        ('elaborador', _('Elaborador (Draft Creator)')),
        ('firmante', _('Firmante (Signer)')),
        ('auditor', _('Auditor (Read-Only)')),
    )

    id = models.CharField(
        max_length=20,
        primary_key=True,
        choices=ROLE_CHOICES,
        editable=False
    )
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    group = models.OneToOneField(Group, on_delete=models.CASCADE, related_name='role')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _('Role')
        verbose_name_plural = _('Roles')

    def __str__(self):
        return self.name


class User(AbstractUser):
    """
    Custom user model with UUID and role assignment.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    roles = models.ManyToManyField(Role, related_name='users', blank=True)
    
    # Override groups and user_permissions to avoid related_name conflicts with auth.User
    groups = models.ManyToManyField(
        Group,
        related_name='custom_users',
        blank=True,
        help_text='The groups this user belongs to. A user will get all permissions granted to each of their groups.'
    )
    user_permissions = models.ManyToManyField(
        Permission,
        related_name='custom_users',
        blank=True,
        help_text='Specific permissions for this user.'
    )
    
    is_active = models.BooleanField(default=True)
    last_login = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    class Meta:
        verbose_name = _('User')
        verbose_name_plural = _('Users')
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.get_full_name()} ({self.email})"

    def has_role(self, role_id: str) -> bool:
        """Check if user has a specific role."""
        return self.roles.filter(id=role_id).exists()

    def is_admin(self) -> bool:
        return self.has_role('admin') or self.is_superuser

    def is_elaborador(self) -> bool:
        return self.has_role('elaborador')

    def is_firmante(self) -> bool:
        return self.has_role('firmante')

    def is_auditor(self) -> bool:
        return self.has_role('auditor')
