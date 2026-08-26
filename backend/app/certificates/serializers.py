"""
Certificate serializers.
"""

from rest_framework import serializers
from app.certificates.models import Certificate, CertificateVersion
from app.users.serializers import UserDetailSerializer


class CertificateVersionSerializer(serializers.ModelSerializer):
    signed_by_name = serializers.CharField(source='signed_by.get_full_name', read_only=True)

    class Meta:
        model = CertificateVersion
        fields = [
            'id', 'version_number', 'content_hash', 'signed_by_name',
            'signed_at', 'is_current'
        ]
        read_only_fields = ['id', 'content_hash', 'signed_at']


class CertificateDetailSerializer(serializers.ModelSerializer):
    created_by_detail = UserDetailSerializer(source='created_by', read_only=True)
    signed_by_detail = UserDetailSerializer(source='signed_by', read_only=True)
    versions = CertificateVersionSerializer(many=True, read_only=True)
    superseded_by_ref = serializers.StringRelatedField(source='superseded_by', read_only=True)
    supersedes_ref = serializers.StringRelatedField(source='supersedes', read_only=True)
    is_editable = serializers.SerializerMethodField()

    class Meta:
        model = Certificate
        fields = [
            'id', 'reference', 'status', 'created_by_detail', 'signed_by_detail',
            'created_at', 'signed_at', 'description', 'document',
            'versions', 'superseded_by_ref', 'supersedes_ref',
            'content_hash', 'is_editable'
        ]
        read_only_fields = [
            'id', 'status', 'created_by_detail', 'signed_by_detail',
            'created_at', 'signed_at', 'content_hash', 'versions',
            'superseded_by_ref', 'supersedes_ref'
        ]

    def get_is_editable(self, obj):
        return obj.is_editable()


class CertificateListSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    signed_by_name = serializers.CharField(source='signed_by.get_full_name', read_only=True, allow_null=True)

    class Meta:
        model = Certificate
        fields = [
            'id', 'reference', 'status', 'created_by_name',
            'signed_by_name', 'created_at', 'signed_at'
        ]
        read_only_fields = fields


class CertificateCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = ['reference', 'description', 'document']

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class CertificateSignSerializer(serializers.Serializer):
    signature = serializers.CharField(required=True)

    def update(self, instance, validated_data):
        signer = self.context['request'].user
        instance.sign(signer, validated_data['signature'])
        return instance


class CertificateSupersessionsSerializer(serializers.Serializer):
    reference = serializers.CharField(required=True, max_length=50)
    description = serializers.CharField(required=True)
    document = serializers.FileField(required=True)

    def create(self, validated_data):
        old_cert = self.context.get('old_cert')
        request = self.context['request']

        new_cert = Certificate.objects.create(
            reference=validated_data['reference'],
            description=validated_data['description'],
            document=validated_data['document'],
            created_by=request.user
        )

        old_cert.supersede(new_cert)
        return new_cert
