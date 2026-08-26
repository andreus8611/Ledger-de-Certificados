# Decisiones de Arquitectura

## Solicitud de Eliminación de Certificado Firmado

En cierto momento se solicitó eliminar un certificado que ya había sido firmado. Después de analizar el impacto, se decidió:

**No se elimina. Se crea una versión corregida.**

### Justificación

Un certificado firmado es un registro que no debe destruirse porque:

1. **Requisitos regulatorios**: ISO 10012:2026 especifica que los registros de medición deben ser inmutables
2. **Trazabilidad**: Si algo se elimina, no hay forma de auditar qué pasó
3. **Responsabilidad**: Un certificado es evidencia de que algo ocurrió en una fecha específica

### Proceso a seguir

Si se detecta un error en un certificado ya firmado:

1. Se crea un nuevo certificado con los datos correctos (referencia: `CERT-0002-v2`)
2. El certificado original permanece en el sistema pero marcado como reemplazado
3. Queda registro de quién hizo la corrección y cuándo
4. El histórico completo es visible para auditoría

Esto es compatible con ALCOA+ (principios de integridad de datos en sistemas computarizados).
   - **Nunca eliminar**: marcar como `revoked` o `void`
   - Mantener el original como evidencia del problema
   - Documentar en audit trail por qué fue revocado

4. **Notificar** a todas las partes que usaban el certificado:
   - Email de alerta
   - Histórico claro en UI
   - Recomendación de usar la versión correcta

#### Implementación en el código:

```python
# En Certificate model:
STATUS_CHOICES = (
    ('draft', 'Draft'),
    ('signed', 'Signed'),
    ('superseded', 'Superseded'),
    ('revoked', 'Revoked'),  # ← Nuevo estado para anulaciones
)

# En API:
@action(detail=True, methods=['post'], permission_classes=[IsAdmin])
def revoke(self, request, pk=None):
    """Revoke a certificate (irreversible, audit-logged)."""
    cert = self.get_object()
    reason = request.data.get('reason', '')
    
    if not cert.is_signed():
        raise ValidationError('Only signed certificates can be revoked')
    
    cert.status = 'revoked'
    cert.save()
    
    # Log en audit trail
    AuditEvent.objects.create(
        event_type='revoked',
        entity_type='Certificate',
        entity_id=cert.id,
        user=request.user,
        details={'reason': reason, 'original_reference': cert.reference}
    )
    
    return Response({'detail': 'Certificate revoked'})
```

### Beneficio:

**Trazabilidad completa**: Cualquiera que mire el sistema sabe:
- El certificado original, su contenido y firma
- Cuándo fue anulado/supersedido
- Quién lo hizo y por qué
- Cuál es el certificado válido actual

Esto es **regulatorio correcto** y **defensible legalmente**.
