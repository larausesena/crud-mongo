/**
 * ========================================
 *  RUTAS DE SUBCATEGORÍAS
 * ========================================
 * 
 * Define endpoints CRUD para subcategorías.
 * Las subcategorías pertenecen a una categoría padre.
 * 
 * Estructura:
 *   Categoría (padre)
 *     └── Subcategoría (hija)
 *           └── Productos
 * 
 * Endpoints:
 *   - POST   /api/subcategories       : Crear subcategoría
 *   - GET    /api/subcategories       : Listar subcategorías
 *   - GET    /api/subcategories/:id   : Obtener una específica
 *   - PUT    /api/subcategories/:id   : Actualizar subcategoría
 *   - DELETE /api/subcategories/:id   : Desactivar/eliminar
 * 
 * Control de acceso:
 *   - CREATE/UPDATE: admin, coordinador (autenticados)
 *   - READ: Público (sin autenticación)
 *   - DELETE: admin SOLO
 * 
 * Soft/Hard delete:
 *   - DELETE : Soft delete (desactiva subcategoría y sus productos)
 *   - DELETE?hardDelete=true : Hard delete (elimina permanentemente)
 */

const express = require('express');
const router = express.Router();
const subcategoryController = require('../controllers/subcategoryController');
const { check } = require('express-validator');
const { verifyToken } = require('../middlewares/authJwt');
const { checkRole } = require('../middlewares/role');

// ===== VALIDACIÓN =====
/**
 * Reglas de validación para subcategorías
 * 
 * Campos requeridos:
 *   - name: No vacío
 *   - description: No vacío
 *   - category: Referencia a categoría padre, obligatoria
 */
const validateSubcategory = [
    check('name')
        .not().isEmpty()
        .withMessage('El nombre es obligatorio'),
    
    check('description')
        .not().isEmpty()
        .withMessage('la descripcion es obligatoria'),
    
    check('category')
        .not().isEmpty()
        .withMessage('la categoria es obligatoria')
];

/**
 * POST /api/subcategories
 * Crear nueva subcategoría
 * 
 * Autenticación: Requerida
 * Roles: admin, coordinador
 * 
 * Body requerido:
 *   - name: Nombre único
 *   - description: Descripción
 *   - category: ObjectId de categoría padre
 */
router.post('/', 
    verifyToken,
    checkRole('admin', 'coordinador'),
    validateSubcategory, 
    subcategoryController.createSubcategory
);

/**
 * GET /api/subcategories
 * Obtener listado de subcategorías
 * 
 * Autenticación: NO requerida
 * Query params:
 *   - includeInactive=true : Incluir desactivadas
 * 
 * Poblada con: categoría padre (nombre solamente)
 */
router.get('/', subcategoryController.getSubcategories);

/**
 * GET /api/subcategories/:id
 * Obtener subcategoría específica
 * 
 * Autenticación: NO requerida
 * Poblada con: categoría padre
 */
router.get('/:id', subcategoryController.getSubcategoryById);

/**
 * PUT /api/subcategories/:id
 * Actualizar subcategoría
 * 
 * Autenticación: Requerida
 * Roles: admin, coordinador
 * 
 * Body (opcionales):
 *   - name, description, category
 */
router.put('/:id', 
    verifyToken,
    checkRole('admin', 'coordinador'),
    validateSubcategory, 
    subcategoryController.updateSubcategory
);

/**
 * DELETE /api/subcategories/:id
 * Eliminar o desactivar subcategoría
 * 
 * Autenticación: Requerida
 * Roles: admin SOLO
 * 
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente
 * 
 * Cascada: Desactiva/elimina productos relacionados
 */
router.delete('/:id', 
    verifyToken,
    checkRole('admin'),
    subcategoryController.deleteSubcategory
);

module.exports = router;