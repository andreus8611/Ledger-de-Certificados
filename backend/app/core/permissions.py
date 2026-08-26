"""
Permission classes for RBAC.
"""

from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    """Only admin users."""
    def has_permission(self, request, view):
        return request.user and request.user.is_admin()


class IsAdminOrReadOnly(permissions.BasePermission):
    """Admin can do anything, others read-only."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        return request.user and request.user.is_admin()


class IsAuditor(permissions.BasePermission):
    """Only auditors (read-only)."""
    def has_permission(self, request, view):
        return request.user and (request.user.is_auditor() or request.user.is_admin())


class IsCertificateCreatorOrAdmin(permissions.BasePermission):
    """User created it or is admin."""
    def has_object_permission(self, request, view, obj):
        return obj.created_by == request.user or request.user.is_admin()


class IsElaboradorOrAdmin(permissions.BasePermission):
    """Only elaborador or admin can create certificates."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        return request.user and (request.user.is_elaborador() or request.user.is_admin())


class IsFirmanteOrAdmin(permissions.BasePermission):
    """Only firmante or admin can sign."""
    def has_permission(self, request, view):
        return request.user and (request.user.is_firmante() or request.user.is_admin())


class IsAuditorReadOnly(permissions.BasePermission):
    """Auditors get read-only access."""
    def has_permission(self, request, view):
        if request.user.is_auditor():
            return request.method in permissions.SAFE_METHODS
        return True
