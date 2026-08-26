"""
Initialize roles and admin user.
"""

from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from app.users.models import Role, User
from app.certificates.models import Certificate
from decouple import config


class Command(BaseCommand):
    help = 'Initialize roles and create admin user'

    def add_arguments(self, parser):
        parser.add_argument('--admin-email', type=str, default='admin@ledger.local')
        parser.add_argument('--admin-password', type=str, default=config('ADMIN_PASSWORD', 'changeme-admin'))

    def handle(self, *args, **options):
        admin_email = options['admin_email']
        admin_password = options['admin_password']

        self.stdout.write('Creating roles and groups...')

        roles_config = [
            ('admin', 'Admin', 'Full access to the system'),
            ('elaborador', 'Elaborador', 'Create and edit draft certificates'),
            ('firmante', 'Firmante', 'Sign certificates'),
            ('auditor', 'Auditor', 'Read-only access'),
        ]

        for role_id, role_name, role_desc in roles_config:
            group, _ = Group.objects.get_or_create(name=role_name)
            role, created = Role.objects.get_or_create(
                id=role_id,
                defaults={'name': role_name, 'description': role_desc, 'group': group}
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'✓ Created role: {role_name}'))

        cert_ct = ContentType.objects.get_for_model(Certificate)

        admin_group = Group.objects.get(name='Admin')
        admin_group.permissions.add(
            Permission.objects.get(content_type=cert_ct, codename='add_certificate'),
            Permission.objects.get(content_type=cert_ct, codename='change_certificate'),
            Permission.objects.get(content_type=cert_ct, codename='delete_certificate'),
            Permission.objects.get(content_type=cert_ct, codename='view_certificate'),
        )

        elaborador_group = Group.objects.get(name='Elaborador')
        elaborador_group.permissions.add(
            Permission.objects.get(content_type=cert_ct, codename='add_certificate'),
            Permission.objects.get(content_type=cert_ct, codename='change_certificate'),
            Permission.objects.get(content_type=cert_ct, codename='view_certificate'),
        )

        firmante_group = Group.objects.get(name='Firmante')
        firmante_group.permissions.add(
            Permission.objects.get(content_type=cert_ct, codename='change_certificate'),
            Permission.objects.get(content_type=cert_ct, codename='view_certificate'),
        )

        auditor_group = Group.objects.get(name='Auditor')
        auditor_group.permissions.add(
            Permission.objects.get(content_type=cert_ct, codename='view_certificate'),
        )

        self.stdout.write('Creating admin user...')
        admin_user, created = User.objects.get_or_create(
            email=admin_email,
            defaults={
                'username': 'admin',
                'first_name': 'System',
                'last_name': 'Administrator',
                'is_staff': True,
                'is_superuser': True,
            }
        )

        if created:
            admin_user.set_password(admin_password)
            admin_user.save()
            admin_role = Role.objects.get(id='admin')
            admin_user.roles.add(admin_role)
            self.stdout.write(self.style.SUCCESS(f'✓ Created admin user: {admin_email}'))
        else:
            self.stdout.write(self.style.WARNING(f'Admin user already exists: {admin_email}'))
