#!/bin/bash
set -e

echo "🔷 Waiting for PostgreSQL..."
while ! nc -z db 5432; do
  sleep 1
done
echo "✓ PostgreSQL is ready"

echo "🔷 Creating migrations..."
python manage.py makemigrations

echo "🔷 Running migrations..."
python manage.py migrate

echo "🔷 Initializing roles and admin user..."
python manage.py init_roles

echo "🔷 Collecting static files..."
python manage.py collectstatic --noinput --clear

echo "✓ Backend is ready"
exec "$@"
