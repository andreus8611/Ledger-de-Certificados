"""
Authentication URLs using SimpleJWT.
"""

from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from app.users.views import UserViewSet

urlpatterns = [
    # JWT Authentication
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Current user endpoint
    path('auth/me/', UserViewSet.as_view({'get': 'me'}), name='current_user'),
]
