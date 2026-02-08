/**
 * ========================================
 *  RUTAS DE CATEGORÍAS
 * ========================================
 * 
 * Define endpoints CRUD para gestión de categorías.
 * Las categorías son contenedores padre para subcategorías y productos.
 * 
 * Endpoints:
 *   - POST   /api/categories      : Crear nueva categoría
 *   - GET    /api/categories      : Listar todas las categorías
 *   - GET    /api/categories/:id  : Obtener categoría específica
 *   - PUT    /api/categories/:id  : Actualizar categoría
 *   - DELETE /api/categories/:id  : Desactivar/eliminar categoría
 * 
 * Control de acceso:
 *   - CREATE: admin, coordinador (requiere autenticación)
 *   - READ:   Público (sin autenticación)
 *   - UPDATE: admin, coordinador (requiere autenticación)
 *   - DELETE: admin SOLO (requiere autenticación)
 * 
 * Soft/Hard delete:
 *   - DELETE /api/categories/:id : Soft delete (desactiva categoría y sus hijos)
 *   - DELETE /api/categories/:id?hardDelete=true : Hard delete (elimina permanentemente)
 * 
 * Cuando se desactiva una categoría:
 *   - Se desactivan todas sus subcategorías
 *   - Se desactivan todos los productos de esa categoría
 */

const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { verifyToken } = require('../middlewares/authJwt');
const { checkRole } = require('../middlewares/role');

// ===== RUTAS CRUD =====

/**
 * POST /api/categories
 * Crear nueva categoría
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body requerido:
 *   - name (string): Nombre único de la categoría
 *   - description (string): Descripción de la categoría
 * 
 * Respuesta:
 *   - 201: Categoría creada
 *   - 400: Validación fallida o nombre duplicado
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 */
router.post('/',
    verifyToken,
    checkRole('admin', 'coordinador'),
    categoryController.createCategory
);

/**
 * GET /api/categories
 * Obtener listado de categorías
 * 
 * Autenticación: NO requerida (endpoint público)
 * 
 * Query params opcionales:
 *   - includeInactive=true : Incluir categorías desactivadas (default: false)
 * 
 * Respuesta:
 *   - 200: Array de categorías
 */
router.get('/', categoryController.getCategories);

/**
 * GET /api/categories/:id
 * Obtener categoría específica por ID
 * 
 * Autenticación: NO requerida
 * 
 * Parámetros:
 *   - id (URL): ObjectId de la categoría
 * 
 * Respuesta:
 *   - 200: Categoría encontrada
 *   - 404: Categoría no encontrada
 */
router.get('/:id', categoryController.getCategoryById);

/**
 * PUT /api/categories/:id
 * Actualizar una categoría
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body (opcionales):
 *   - name: Nuevo nombre
 *   - description: Nueva descripción
 * 
 * Respuesta:
 *   - 200: Categoría actualizada
 *   - 400: Validación fallida (nombre duplicado)
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 *   - 404: Categoría no encontrada
 */
router.put('/:id',
    verifyToken,
    checkRole('admin', 'coordinador'),
    categoryController.updateCategory
);

/**
 * DELETE /api/categories/:id
 * Eliminar o desactivar una categoría
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin SOLO
 * 
 * Parámetros:
 *   - id (URL): ObjectId de la categoría
 *   - hardDelete=true (query): Eliminar permanentemente (default: soft delete)
 * 
 * Cascada en soft delete:
 *   - Desactiva la categoría
 *   - Desactiva todas sus subcategorías
 *   - Desactiva todos los productos de esa categoría
 *   - Retorna cantidad de registros desactivados
 * 
 * Cascada en hard delete:
 *   - Elimina la categoría
 *   - Elimina todas sus subcategorías
 *   - Elimina todos los productos relacionados
 *   - NO SE PUEDE RECUPERAR
 * 
 * Respuesta:
 *   - 200: Categoría eliminada/desactivada
 *   - 401: Token inválido
 *   - 403: No tienes permiso (no eres admin)
 *   - 404: Categoría no encontrada
 */
router.delete('/:id',
    verifyToken,
    checkRole('admin'),
    categoryController.deleteCategory
);

module.exports = router;