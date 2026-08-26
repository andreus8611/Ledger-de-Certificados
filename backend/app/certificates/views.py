"""
API views for certificates.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from app.certificates.models import Certificate
from app.certificates.serializers import (
    CertificateListSerializer, CertificateDetailSerializer,
    CertificateCreateSerializer, CertificateSignSerializer,
    CertificateSupersessionsSerializer
)
from app.core.permissions import (
    IsElaboradorOrAdmin, IsFirmanteOrAdmin, IsAuditorReadOnly
)


class CertificateViewSet(viewsets.ModelViewSet):
    """
    Certificate management with strict immutability rules.
    - Elaborador: create (draft)
    - Firmante: sign
    - Auditor: read-only
    """
    queryset = Certificate.objects.select_related('created_by', 'signed_by')
    permission_classes = [IsAuthenticated, IsElaboradorOrAdmin, IsAuditorReadOnly]

    def get_serializer_class(self):
        if self.action == 'list':
            return CertificateListSerializer
        elif self.action == 'create':
            return CertificateCreateSerializer
        elif self.action == 'sign':
            return CertificateSignSerializer
        elif self.action == 'supersede':
            return CertificateSupersessionsSerializer
        return CertificateDetailSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.user.is_auditor():
            return qs
        return qs

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsFirmanteOrAdmin])
    def sign(self, request, pk=None):
        """Sign a certificate (immutable operation)."""
        certificate = self.get_object()
        serializer = self.get_serializer(certificate, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response(
            CertificateDetailSerializer(certificate).data,
            status=status.HTTP_200_OK
        )

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsElaboradorOrAdmin])
    def supersede(self, request, pk=None):
        """Create a corrected version (supersession) of a signed certificate."""
        old_cert = self.get_object()
        # Pass old_cert through context, not as instance
        serializer = self.get_serializer(data=request.data, context={**self.get_serializer_context(), 'old_cert': old_cert})
        serializer.is_valid(raise_exception=True)
        new_cert = serializer.save()

        return Response(
            CertificateDetailSerializer(new_cert).data,
            status=status.HTTP_201_CREATED
        )
