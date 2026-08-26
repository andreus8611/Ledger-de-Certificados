#!/bin/bash

set -e

echo "🔧 Creating Django migrations..."
python manage.py makemigrations app.core
python manage.py makemigrations app.users
python manage.py makemigrations app.certificates

echo "✓ Migrations created"
