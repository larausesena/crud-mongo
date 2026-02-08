/**
 * ========================================
 *  RUTAS DE PRODUCTOS
 * ========================================
 * 
 * Define todos los endpoints CRUD para gestión de productos.
 * Todas las rutas requieren autenticación JWT y varían en permisos por rol.
 * 
 * Endpoints:
 *   - POST   /api/products           : Crear nuevo producto
 *   - GET    /api/products           : Listar todos (con filtros opcionales)
 *   - GET    /api/products/:id       : Obtener producto específico
 *   - PUT    /api/products/:id       : Actualizar un producto
 *   - DELETE /api/products/:id       : Desactivar/eliminar producto
 * 
 * Validación:
 *   - Usa express-validator para validar datos en POST y PUT
 *   - Valida tipos, rangos mínimos y campos obligatorios
 * 
 * Control de acceso:
 *   - CREATE: admin, coordinador
 *   - READ:   Todos los usuarios autenticados
 *   - UPDATE: admin, coordinador
 *   - DELETE: admin, coordinador
 *   - auxiliar: Solo lectura de productos
 * 
 * Query params:
 *   - GET /api/products?category=<id> : Filtrar por categoría
 *   - GET /api/products?subcategory=<id> : Filtrar por subcategoría
 *   - GET /api/products?includeInactive=true : Incluir productos desactivados
 * 
 * Soft/Hard delete:
 *   - DELETE /api/products/:id : Soft delete (marca como inactivo)
 *   - DELETE /api/products/:id?hardDelete=true : Hard delete (elimina permanentemente)
 */

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { check } = require('express-validator');
const { verifyToken } = require('../middlewares/authJwt');
const { checkRole } = require('../middlewares/role');

// ===== VALIDACIÓN DE DATOS =====
/**
 * Reglas de validación para productos
 * 
 * Usado en: POST (crear) y PUT (actualizar)
 * Librería: express-validator
 * 
 * Validaciones:
 *   - name: No vacío, obligatorio
 *   - description: No vacío, obligatorio
 *   - price: Número flotante, mínimo 0
 *   - stock: Número entero, mínimo 0
 *   - category: Obligatorio (ObjectId válido verificado en controlador)
 *   - subcategory: Obligatorio (ObjectId válido verificado en controlador)
 */
const validateProduct = [
    check('name')
        .not().isEmpty()
        .withMessage('El nombre es obligatorio'),
    
    check('description')
        .not().isEmpty()
        .withMessage('la description es obligatoria'),
    
    check('price')
        .isFloat({ min: 0 })
        .withMessage('precio invalido'),
    
    check('stock')
        .isInt({ min: 0 })
        .withMessage('stock invalido'),
    
    check('category')
        .not().isEmpty()
        .withMessage('La categoria es obligatoria'),
    
    check('subcategory')
        .not().isEmpty()
        .withMessage('La subcategoria es obligatoria')
];

// ===== RUTAS CRUD =====

/**
 * POST /api/products
 * Crear nuevo producto
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Middlewares aplicados en orden:
 *   1. verifyToken - Verificar JWT válido
 *   2. checkRole('admin', 'coordinador') - Solo admin/coordinador
 *   3. validateProduct - Validar datos de entrada
 *   4. productController.createProduct - Crear el producto
 * 
 * Body requerido:
 *   - name (string): Nombre único del producto
 *   - description (string): Descripción detallada
 *   - price (number): Precio (≥ 0)
 *   - stock (number): Cantidad en stock (≥ 0)
 *   - category (ObjectId): ID de categoría
 *   - subcategory (ObjectId): ID de subcategoría
 * 
 * Retorna:
 *   - 201: Producto creado
 *   - 400: Validación fallida
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 */
router.post('/', 
    verifyToken,
    checkRole('admin', 'coordinador'),
    validateProduct,
    productController.createProduct
);

/**
 * GET /api/products
 * Obtener listado de productos
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: Todos
 * 
 * Query params opcionales:
 *   - category=<id> : Filtrar por categoría específica
 *   - subcategory=<id> : Filtrar por subcategoría específica
 *   - includeInactive=true : Incluir productos desactivados (default: false)
 * 
 * Comportamiento por rol:
 *   - auxiliar: No retorna campo 'createdBy'
 *   - admin, coordinador: Ve todos los campos
 * 
 * Respuesta:
 *   - 200: Array de productos (poblados con categoría y subcategoría)
 *   - 401: Token inválido
 */
router.get('/', 
    verifyToken,
    productController.getProducts
);

/**
 * GET /api/products/:id
 * Obtener un producto específico por ID
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: Todos
 * 
 * Parámetros:
 *   - id (URL): ObjectId válido del producto
 * 
 * Respuesta:
 *   - 200: Producto encontrado (poblado con categoría y subcategoría)
 *   - 401: Token inválido
 *   - 404: Producto no encontrado
 */
router.get('/:id', 
    verifyToken,
    productController.getProductById
);

/**
 * PUT /api/products/:id
 * Actualizar un producto existente
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body (todos opcionales):
 *   - name: Actualizar nombre
 *   - description: Actualizar descripción
 *   - price: Actualizar precio
 *   - stock: Actualizar stock
 *   - category: Cambiar categoría
 *   - subcategory: Cambiar subcategoría
 * 
 * Validación:
 *   - Se aplican las mismas reglas de validateProduct
 *   - El controlador valida relaciones con categoría/subcategoría
 * 
 * Respuesta:
 *   - 200: Producto actualizado
 *   - 400: Validación fallida
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 *   - 404: Producto no encontrado
 */
router.put('/:id', 
    verifyToken,
    checkRole('admin', 'coordinador'),
    validateProduct,
    productController.updateProduct
);

/**
 * DELETE /api/products/:id
 * Eliminar o desactivar un producto
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Parámetros:
 *   - id (URL): ObjectId del producto a eliminar
 *   - hardDelete=true (query): Eliminar permanentemente (default: soft delete)
 * 
 * Comportamiento:
 *   - Sin hardDelete: Soft delete (marca active: false)
 *   - Con hardDelete=true: Hard delete (elimina de la BD)
 * 
 * Respuesta:
 *   - 200: Producto eliminado/desactivado
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 *   - 404: Producto no encontrado
 */
router.delete('/:id',
    verifyToken,
    checkRole('admin', 'coordinador'),
    productController.deleteProduct
);

module.exports = router;