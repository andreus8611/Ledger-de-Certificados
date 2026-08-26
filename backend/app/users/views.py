"""
API views for users and roles.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from app.users.models import User, Role
from app.users.serializers import (
    UserListSerializer, UserDetailSerializer, UserCreateUpdateSerializer, RoleSerializer
)
from app.core.permissions import IsAdmin


class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    """List available roles."""
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None


class UserViewSet(viewsets.ModelViewSet):
    """User management. Only admin can create/update/delete."""
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_serializer_class(self):
        if self.action == 'list':
            return UserListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return UserCreateUpdateSerializer
        return UserDetailSerializer

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """Get current user info."""
        serializer = UserDetailSerializer(request.user)
        return Response(serializer.data)
