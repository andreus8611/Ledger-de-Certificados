"""
Tests for certificates app.
"""

import pytest
from django.contrib.auth.models import Group
from django.core.exceptions import ValidationError
from app.users.models import User, Role
from app.certificates.models import Certificate


@pytest.mark.django_db
class TestCertificateModel:
    @pytest.fixture
    def elaborador_user(self):
        group = Group.objects.create(name='Elaborador')
        role = Role.objects.create(id='elaborador', name='Elaborador', group=group)
        user = User.objects.create_user(
            email='elaborador@example.com',
            password='pass123',
            username='elaborador'
        )
        user.roles.add(role)
        return user

    @pytest.fixture
    def firmante_user(self):
        group = Group.objects.create(name='Firmante')
        role = Role.objects.create(id='firmante', name='Firmante', group=group)
        user = User.objects.create_user(
            email='firmante@example.com',
            password='pass123',
            username='firmante'
        )
        user.roles.add(role)
        return user

    def test_create_certificate_draft(self, elaborador_user):
        cert = Certificate.objects.create(
            reference='CERT-0001',
            description='Test certificate',
            created_by=elaborador_user
        )
        assert cert.status == 'draft'
        assert cert.is_editable()

    def test_sign_certificate(self, elaborador_user, firmante_user):
        cert = Certificate.objects.create(
            reference='CERT-0001',
            description='Test certificate',
            created_by=elaborador_user
        )
        cert.sign(firmante_user, 'test_signature_hash')
        assert cert.status == 'signed'
        assert cert.signed_by == firmante_user
        assert not cert.is_editable()

    def test_cannot_sign_non_draft(self, elaborador_user, firmante_user):
        cert = Certificate.objects.create(
            reference='CERT-0001',
            description='Test certificate',
            created_by=elaborador_user,
            status='signed',
            signed_by=firmante_user
        )
        with pytest.raises(ValidationError):
            cert.sign(firmante_user, 'new_signature')

    def test_supersession(self, elaborador_user, firmante_user):
        old_cert = Certificate.objects.create(
            reference='CERT-0001',
            description='Old certificate',
            created_by=elaborador_user,
            status='signed',
            signed_by=firmante_user
        )
        
        new_cert = Certificate.objects.create(
            reference='CERT-0001-v2',
            description='Corrected certificate',
            created_by=elaborador_user
        )
        
        old_cert.supersede(new_cert)
        old_cert.refresh_from_db()
        
        assert old_cert.status == 'superseded'
        assert old_cert.superseded_by == new_cert
