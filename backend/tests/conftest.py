"""
Pytest configuration and fixtures.
"""

import pytest
import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

pytest_plugins = []
