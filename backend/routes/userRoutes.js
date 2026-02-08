/**
 * ========================================
 *  RUTAS DE USUARIOS
 * ========================================
 * 
 * Define endpoints CRUD para gestión de usuarios en el sistema.
 * Incluye control de acceso basado en roles.
 * 
 * Endpoints:
 *   - POST   /api/users        : Crear nuevo usuario (admin/coordinador)
 *   - GET    /api/users        : Listar usuarios (con restricciones por rol)
 *   - GET    /api/users/:id    : Obtener usuario específico (con restricciones)
 *   - PUT    /api/users/:id    : Actualizar usuario (con restricciones)
 *   - DELETE /api/users/:id    : Desactivar usuario (admin/coordinador)
 * 
 * Control de acceso:
 *   - CREATE: admin, coordinador
 *   - READ:   admin, coordinador (ven todos); auxiliar (se ve a sí mismo)
 *   - UPDATE: admin, coordinador (otros); auxiliar (su propio perfil)
 *   - DELETE: admin, coordinador
 * 
 * Soft/Hard delete:
 *   - DELETE : Soft delete (marca active: false)
 *   - DELETE?hardDelete=true : Hard delete (elimina permanentemente)
 * 
 * Middlewares diagnóstico:
 *   - Incluye logging de requests para debugging
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken } = require('../middlewares/authJwt');
const { checkRole } = require('../middlewares/role');

// ===== MIDDLEWARE DE DIAGNÓSTICO =====
/**
 * Middleware que registra información de cada request en user routes
 * 
 * Información registrada:
 *   - Timestamp ISO del request
 *   - Método HTTP y URL original
 *   - Headers de autenticación (parcialmente enmascarados)
 *   - User-Agent del cliente
 * 
 * Útil para debugging de problemas de autenticación
 */
router.use((req, res, next) => {
    console.log('\n=== DIAGNOSTICO FR RUTA ===');
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    console.log('Headers: ', {
        'Autorización: ': req.headers.authorization ? '***' + req.headers.authorization.slice(8) : null, 
        'x-access-token': req.headers['x-access-token'] ? '***' + req.headers['x-access-token'].slice(8) : null,
        'user-agent': req.headers['user-agent']
    });
    next();
});

/**
 * POST /api/users
 * Crear nuevo usuario
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body requerido:
 *   - username: Nombre de usuario único
 *   - email: Email único
 *   - password: Contraseña (mínimo 6 caracteres)
 *   - role: admin | coordinador | auxiliar
 * 
 * Respuesta:
 *   - 201: Usuario creado (sin contraseña)
 *   - 400: Validación fallida
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 */
router.post('/', 
    verifyToken,
    checkRole('admin', 'coordinador'), 
    userController.createUser
);

/**
 * GET /api/users
 * Obtener listado de usuarios
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador, auxiliar
 * 
 * Comportamiento por rol:
 *   - admin: Ve todos los usuarios
 *   - coordinador: Ve todos excepto admins
 *   - auxiliar: Solo se ve a sí mismo
 * 
 * Query params:
 *   - includeInactive=true : Incluir usuarios desactivados
 * 
 * Respuesta:
 *   - 200: Array de usuarios (sin contraseña)
 */
router.get('/', 
    verifyToken,
    checkRole('admin', 'coordinador', 'auxiliar'),
    userController.getAllUsers
);

/**
 * GET /api/users/:id
 * Obtener usuario específico
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador, auxiliar
 * 
 * Validaciones de acceso:
 *   - auxiliar: Solo puede ver su propio perfil
 *   - coordinador: No puede ver administradores
 *   - admin: Puede ver cualquier usuario
 * 
 * Respuesta:
 *   - 200: Usuario encontrado (sin contraseña)
 *   - 403: Sin permiso para ver este usuario
 *   - 404: Usuario no encontrado
 */
router.get('/:id', 
    verifyToken,
    checkRole('admin', 'coordinador', 'auxiliar'), 
    userController.getUserById
);

/**
 * PUT /api/users/:id
 * Actualizar usuario
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador, auxiliar
 * 
 * Body (opcionales):
 *   - username, email, password, role
 * 
 * Restricciones:
 *   - auxiliar: Solo puede actualizar su propio perfil (sin cambiar rol)
 *   - admin/coordinador: Pueden actualizar otros usuarios
 * 
 * Respuesta:
 *   - 200: Usuario actualizado
 *   - 401: Token inválido
 *   - 403: Sin permiso para actualizar
 *   - 404: Usuario no encontrado
 */
router.put('/:id', 
    verifyToken,
    checkRole('admin', 'coordinador', 'auxiliar'), 
    userController.updateUser
);

/**
 * DELETE /api/users/:id
 * Eliminar o desactivar usuario
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente (default: soft delete)
 * 
 * Restricciones de seguridad:
 *   - No se puede desactivar a otros admins
 *   - Un admin solo puede desactivarse a sí mismo
 * 
 * Respuesta:
 *   - 200: Usuario eliminado/desactivado
 *   - 401: Token inválido
 *   - 403: Sin permiso
 *   - 404: Usuario no encontrado
 */
router.delete('/:id', 
    verifyToken,
    checkRole('admin', 'coordinador'),
    userController.deleteUser
);

module.exports = router;

module.exports = router;