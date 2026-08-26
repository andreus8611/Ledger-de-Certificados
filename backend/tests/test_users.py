"""
Tests for users app.
"""

import pytest
from django.contrib.auth.models import Group
from app.users.models import User, Role


@pytest.mark.django_db
class TestUserModel:
    def test_create_user(self):
        user = User.objects.create_user(
            email='test@example.com',
            password='testpass123',
            username='testuser',
            first_name='Test',
            last_name='User'
        )
        assert user.email == 'test@example.com'
        assert user.check_password('testpass123')

    def test_user_has_role(self):
        group = Group.objects.create(name='Admin')
        role = Role.objects.create(id='admin', name='Admin', group=group)
        user = User.objects.create_user(
            email='admin@example.com',
            password='pass123',
            username='admin'
        )
        user.roles.add(role)
        assert user.has_role('admin')

    def test_user_is_admin(self):
        group = Group.objects.create(name='Admin')
        role = Role.objects.create(id='admin', name='Admin', group=group)
        user = User.objects.create_user(
            email='admin@example.com',
            password='pass123',
            username='admin'
        )
        user.roles.add(role)
        assert user.is_admin()
