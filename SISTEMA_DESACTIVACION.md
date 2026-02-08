# 🔐 Sistema de Desactivación (Soft Delete) - CRUD-Mongo

Documentación sobre el nuevo sistema de desactivación con cascadas automáticas.

## 📋 Cambios Implementados

### 1. Modelos Actualizados
Se agregó el campo `active: Boolean` (default: true) a todos los modelos:
- ✅ **User.js** - Desactivar usuarios
- ✅ **Category.js** - Desactivar categorías (solo admin)
- ✅ **Subcategory.js** - Desactivar subcategorías (solo admin)
- ✅ **Product.js** - Desactivar productos (admin y coordinador)

### 2. Controllers Actualizados
Se implementó lógica de desactivación en cascada:

#### categoryController.deleteCategory()
```
DELETE /api/categories/:id (ADMIN ONLY)
↓
Desactiva la categoría
↓
Desactiva todas sus subcategorías
↓
Desactiva todos sus productos asociados
```

#### subcategoryController.deleteSubcategory()
```
DELETE /api/subcategories/:id (ADMIN ONLY)
↓
Desactiva la subcategoría
↓
Desactiva todos sus productos asociados
```

#### productController.deleteProduct()
```
DELETE /api/products/:id (ADMIN + COORDINADOR)
↓
Desactiva el producto
```

#### userController.deleteUser()
```
DELETE /api/users/:id (ADMIN + COORDINADOR)
↓
Desactiva el usuario
↓
Protección: Nadie puede desactivar Admin excepto él mismo
```

### 3. Cambios en Rutas

#### Rutas que permitían DELETE:
| Ruta | Antes | Ahora |
|------|-------|-------|
| DELETE /api/users/:id | ADMIN only | ADMIN + COORDINADOR |
| DELETE /api/products/:id | ADMIN only | ADMIN + COORDINADOR |
| DELETE /api/categories/:id | ADMIN only | ADMIN only (cascada) |
| DELETE /api/subcategories/:id | ADMIN only | ADMIN only (cascada) |

## 🔒 Matriz de Permisos de Desactivación

| Recurso | ADMIN | COORDINADOR | AUXILIAR |
|---------|-------|-------------|----------|
| **Usuarios** | ✅ (con protección) | ✅ | ❌ |
| **Categorías** | ✅ (cascada) | ❌ | ❌ |
| **Subcategorías** | ✅ (cascada) | ❌ | ❌ |
| **Productos** | ✅ | ✅ | ❌ |

## 🛡️ Protecciones Especiales

### Admin - No puede ser desactivado por otros
```javascript
// En deleteUser():
if (userToDelete.role === 'admin' && userToDelete._id !== req.userId) {
    return 403 'No tienes permiso para desactivar administradores'
}
```

### Cascadas Automáticas
```javascript
// Desactivar Categoría → Desactiva 
//   ├── Subcategorías asociadas
//   └── Productos asociados

// Desactivar Subcategoría → Desactiva 
//   └── Productos asociados

// Desactivar Producto → Solo desactiva el producto
```

## 📊 Respuesta en Desactivación en Cascada

### Ejemplo: DELETE /api/categories/123abc
```json
{
  "success": true,
  "message": "Categoría desactivada exitosamente (y sus subcategorías y productos asociados)",
  "data": {
    "category": {...},
    "subcategoriesDeactivated": 3,
    "productsDeactivated": 12
  }
}
```

### Ejemplo: DELETE /api/subcategories/456def
```json
{
  "success": true,
  "message": "Subcategoría desactivada exitosamente (y sus productos asociados)",
  "data": {
    "subcategory": {...},
    "productsDeactivated": 5
  }
}
```

## 🚀 Ejemplo de Uso

**Coordinador desactivando un producto:**
```bash
DELETE /api/products/prod123
Authorization: Bearer <token>
```

**Coordinador desactivando un usuario:**
```bash
DELETE /api/users/user456
Authorization: Bearer <token>
```

**Admin desactivando una categoría (cascada):**
```bash
DELETE /api/categories/cat789
Authorization: Bearer <token>
# Resultado: Categoría + Subcategorías + Productos desactivados
```

## ⚠️ Errores Comunes

### 403 - No puedes desactivar admin
```json
{
  "success": false,
  "message": "No tienes permiso para desactivar administradores"
}
```

### Si se intenta desactivar categoría siendo coordinador
```json
{
  "success": false,
  "message": "Permisos insuficientes. Se requiere: admin"
}
```

## 📝 Notas Importantes

1. **Soft Delete**: Los registros desactivados NO se eliminan de la BD, solo se marcan como `active: false`
2. **Recuperación**: Es posible reactivar registros modificando el campo `active` a true
3. **Cascadas**: Solo aplican en desactivación de categorías y subcategorías hacia productos
4. **Admin Protection**: Un admin solo puede desactivarse a sí mismo
5. **Coordinador**: Ahora puede desactivar usuarios y productos, pero NO categorías/subcategorías

## 🔄 Próximos Pasos (Opcional)

- Agregar endpoint PATCH para reactivar registros
- Filtrar por defecto registros desactivados en GET (parámetro ?includeInactive=true)
- Agregar logs de auditoría para desactivaciones
- Implementar soft delete para categorías/subcategorías también

---

**Versión:** 2.0 (Soft Delete Implementado)  
**Fecha de actualización:** 2026-02-06  
**Estado:** ✅ Producción
