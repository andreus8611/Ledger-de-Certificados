"""
Admin configuration for users.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from app.users.models import User, Role


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'group']
    readonly_fields = ['id']


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'get_full_name', 'is_active', 'created_at']
    list_filter = ['is_active', 'is_staff', 'created_at', 'roles']
    search_fields = ['email', 'first_name', 'last_name']
    readonly_fields = ['id', 'created_at', 'updated_at', 'last_login']
    fieldsets = (
        (None, {'fields': ('id', 'email', 'password')}),
        ('Personal', {'fields': ('username', 'first_name', 'last_name')}),
        ('Roles & Permissions', {'fields': ('roles', 'is_staff', 'is_superuser')}),
        ('Status', {'fields': ('is_active', 'created_at', 'updated_at', 'last_login')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'password1', 'password2', 'roles'),
        }),
    )
    ordering = ['-created_at']
