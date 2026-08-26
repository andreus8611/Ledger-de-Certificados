#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from app.users.models import User, Role

admin = User.objects.get(username='admin')
print(f"Admin user: {admin.username}")
print(f"Admin roles: {list(admin.roles.all())}")
print(f"Admin groups: {list(admin.groups.all())}")
print()
print("Available roles:")
for role in Role.objects.all():
    print(f"  - {role.id}: {role.name}")

print("\nAssigning admin role to admin user...")
admin_role = Role.objects.get(id='admin')
admin.roles.add(admin_role)
admin.save()
print(f"Done! Admin roles now: {list(admin.roles.all())}")
