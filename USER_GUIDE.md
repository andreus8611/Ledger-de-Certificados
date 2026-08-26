# Guía de Uso - Ledger de Certificados

## Descripción General

El Ledger de Certificados es un sistema de registros digitales firmados e inmutables. Una vez que un certificado es firmado, no puede ser modificado ni eliminado. Si se encuentra un error, se crea una versión corregida que mantiene el histórico del original.

---

## 🔐 Acceso al Sistema

1. Abra su navegador en: `http://localhost:8080`
2. Ingrese sus credenciales:
   - **Email**: `admin@ledger.local` (o el que le asignó el administrador)
   - **Contraseña**: Proporcionada por su administrador

3. Presione **Ingresar**

La sesión permanece activa mientras no cierre sesión. Si su sesión expira, ingrese nuevamente.

---

## 👥 Roles y Permisos

### Admin
- Acceso a todas las funciones
- Gestiona usuarios y asigna roles
- Crea, firma y corrige certificados
- Accede al panel de administración

### Elaborador
- Crea certificados en estado "Borrador"
- Edita certificados mientras están en borrador
- Puede solicitar correcciones después de firmar (mediante supersesión)
- No puede firmar certificados

### Firmante
- Revisa y firma certificados
- Accede al documento para verificar contenido antes de firmar
- La firma requiere re-autenticación (ingresar contraseña nuevamente)

### Auditor
- Solo lectura en el sistema
- Accede al histórico completo de certificados
- Ve quién creó, firmó y modificó cada certificado

---

## 📋 Gestión de Certificados

### Crear un Certificado (Elaborador)

1. En el dashboard, haga clic en **+ Nuevo Certificado**
2. Complete los campos:
   - **Identificador**: Referencia única (ej: `CERT-2026-001`)
   - **Descripción**: Resumen del certificado (ej: "Calibración de micrómetro digital")
   - **Contenido**: Texto completo del certificado con los datos técnicos

3. Haga clic en **Crear**
4. El certificado se guarda en estado **BORRADOR**

**Nota**: Los certificados en borrador pueden ser editados o eliminados.

---

### Editar un Certificado en Borrador

1. En el dashboard, haga clic en el certificado que desea editar
2. Haga clic en **✏️ Editar**
3. Modifique los campos necesarios
4. Guarde los cambios

---

### Firmar un Certificado (Firmante)

1. En el dashboard, haga clic en el certificado que desea firmar
2. Verifique que el contenido sea correcto
3. Haga clic en **✓ Firmar Certificado**
4. Se abrirá una ventana solicitando su contraseña (re-autenticación)
5. Ingrese su contraseña y haga clic en **Firmar**

**Importante**: Una vez firmado, el certificado es **inmutable**. No se puede editar ni eliminar.

---

### Corregir un Certificado Firmado (Supersesión)

Si encuentra un error en un certificado ya firmado:

1. En el dashboard, haga clic en el certificado
2. Haga clic en **🔄 Corregir (Superseder)**
3. Complete los campos de la versión corregida:
   - **Identificador**: Se sugiere automáticamente (ej: `CERT-2026-001-v2`)
   - **Descripción**: Descripción de la versión corregida
   - **Contenido**: Contenido corregido

4. Haga clic en **Crear Versión Corregida**

**Resultado**:
- El certificado original se marca como **REEMPLAZADO** (permanece en el histórico)
- Se crea un nuevo certificado en estado **BORRADOR** listo para firmar
- Ambas versiones son visibles en el sistema para auditoría

---

## 👤 Gestión de Usuarios (Admin)

### Crear un Usuario

1. En el navegador, haga clic en **Administración**
2. Haga clic en **+ Nuevo Usuario**
3. Complete los datos:
   - **Email**: Correo único del usuario
   - **Contraseña**: Temporal (el usuario debe cambiarla)
   - **Roles**: Seleccione uno o más roles

4. Haga clic en **Crear Usuario**

### Modificar Roles de un Usuario

1. En **Administración**, busque el usuario en la lista
2. Haga clic en el usuario
3. Modifique los roles (puede asignar varios)
4. Guarde los cambios

### Eliminar un Usuario

1. En **Administración**, busque el usuario
2. Haga clic en el botón de eliminar
3. Confirme la acción

---

## 📊 Ver Histórico y Auditoría

### Dashboard

En la pantalla principal verá una lista de todos los certificados con:
- **Identificador**: Referencia del certificado
- **Estado**: BORRADOR | FIRMADO | REEMPLAZADO
- **Fecha**: Fecha de creación

Haga clic en cualquier certificado para ver detalles.

### Detalle del Certificado

Muestra:
- **Identificador y estado** (con código de color)
- **Descripción**: Resumen del certificado
- **Creado por**: Nombre del usuario que lo creó
- **Fecha de creación**: Cuándo se creó
- **Firmado por**: Nombre de quien lo firmó (si aplica)
- **Fecha de firma**: Cuándo se firmó (si aplica)
- **Contenido**: Enlace al documento del certificado
- **Histórico de versiones** (si fue supersedido)

---

## 🔒 Seguridad

### Tokens de Sesión
- La sesión expira después de 15 minutos de inactividad
- Su contraseña se protege con encriptación Argon2id
- Los tokens se almacenan de forma segura en su navegador

### Re-autenticación
- Para firmar un certificado, debe ingresar su contraseña nuevamente
- Esto garantiza que es realmente usted quien autoriza la firma

### Intentos Fallidos
- Después de 5 intentos fallidos de login, su cuenta se bloquea por 30 minutos
- Por razones de seguridad

---

## 📞 Problemas Comunes

### "Mi sesión expiró"
→ Actualice la página e ingrese nuevamente. Su navegador debería recordar su email.

### "No tengo permiso para esta acción"
→ Verifique su rol con el administrador. Solo ciertos roles pueden realizar ciertas acciones.

### "El certificado está en estado REEMPLAZADO, ¿por qué?"
→ Significa que fue corregido. Use la versión más nueva (ej: v2) en su lugar. El original permanece como referencia histórica.

### "¿Puedo descargar/imprimir un certificado?"
→ Haga clic en el enlace del contenido en la pantalla de detalle. El navegador le permitirá guardar o imprimir.

### "¿Qué hago si cometo un error?"
→ Si está en borrador, edítelo directamente. Si ya está firmado, use la función de supersesión (Corregir) para crear una versión v2.

---

## 🔄 Flujo Típico de Trabajo

1. **Elaborador** crea un certificado en borrador
2. **Elaborador** completa y guarda el contenido
3. **Elaborador** notifica al **Firmante** que está listo
4. **Firmante** revisa el certificado
5. **Firmante** lo firma (con re-autenticación)
6. El certificado está ahora **FIRMADO** e inmutable
7. Si hay error:
   - **Elaborador** crea versión corregida (v2)
   - **Firmante** firma la versión corregida
   - Original queda como REEMPLAZADO en el histórico

---

## 📝 Notas Importantes

- ✅ **Los certificados firmados son legalmente válidos** — No se pueden cambiar después de la firma
- ✅ **El histórico es completo** — Todas las versiones y cambios quedan registrados
- ✅ **Segregación de funciones** — Cada rol tiene permisos específicos
- ✅ **Auditoría total** — Se registra quién hizo qué y cuándo

---

**¿Preguntas?** Contacte a su administrador del sistema.
