/**
 * ========================================
 *  RUTAS DE AUTENTICACIÓN
 * ========================================
 * 
 * Define los endpoints relativos a autenticación de usuarios.
 * Maneja login (signin) y registro de nuevos usuarios (signup).
 * 
 * Endpoints:
 *   - POST /api/auth/signin : Login de usuario (sin autenticación)
 *   - POST /api/auth/signup : Registrar nuevo usuario (requiere admin autenticado)
 * 
 * Middlewares utilizados:
 *   - verifyToken: Verifica JWT válido en header Authorization
 *   - checkRole(): Verifica que el usuario tenga el rol requerido
 *   - verifySignUp.checkDuplicateUsernameOrEmail: Evita usuarios duplicados
 *   - verifySignUp.checkRolesExisted: Valida que el rol solicitado existe
 * 
 * Flujo de autenticación:
 *   1. Usuario hace POST /signin con credenciales
 *   2. Controlador verifica contraseña con bcrypt
 *   3. Si es válido, genera JWT token con 24h de expiración
 *   4. Token se devuelve al frontend para futuras solicitudes
 *   5. Todas las demás rutas requieren este token
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifySignUp } = require('../middlewares');
const { verifyToken } = require('../middlewares/authJwt');
const { checkRole } = require('../middlewares/role');

// ===== RUTAS DE AUTENTICACIÓN =====

/**
 * POST login (signin)
 * /api/auth/signin
 * 
 * Autenticación: NO requerida (endpoint público)
 * 
 * Body requerido:
 *   - email (string): Email del usuario
 *   - password (string): Contraseña
 * 
 * Proceso:
 *   1. Busca usuario por email o username
 *   2. Compara contraseña con bcrypt.compare()
 *   3. Si es válido, genera JWT token
 *   4. Retorna token + datos del usuario (sin contraseña)
 * 
 * Respuestas:
 *   - 200: Login exitoso con token
 *   - 401: Email/contraseña no válidos
 *   - 500: Error de servidor
 * 
 * Token:
 *   - Contiene: id, email, role
 *   - Expira en: 24 horas
 *   - Formato: Bearer <token>
 */
router.post('/signin', authController.signin);

/**
 * POST registro (signup)
 * /api/auth/signup
 * 
 * Autenticación: REQUERIDA
 * Roles permitidos: admin SOLAMENTE
 * 
 * Middlewares aplicados en orden:
 *   1. verifyToken - Verifica JWT válido
 *   2. checkRole('admin') - Solo admin puede usar este endpoint
 *   3. verifySignUp.checkDuplicateUsernameOrEmail - Valida username/email únicos
 *   4. verifySignUp.checkRolesExisted - Valida que el rol solicitado es válido
 *   5. authController.signup - Crea el nuevo usuario
 * 
 * Body requerido:
 *   - username (string): Nombre de usuario único
 *   - email (string): Email único y válido
 *   - password (string): Contraseña (mínimo 6 caracteres)
 *   - role (string): admin | coordinador | auxiliar
 * 
 * Proceso:
 *   1. Middleware verifyToken extrae y valida JWT del header
 *   2. Middleware checkRole verifica que usuario tenga rol admin
 *   3. Middleware de validación duplicado previene usuarios duplicados
 *   4. Controlador encripta contraseña y crea usuario
 *   5. Genera JWT token para el nuevo usuario
 * 
 * Respuestas:
 *   - 201: Usuario creado exitosamente
 *   - 400: Validación fallida (username/email duplicado, rol inválido)
 *   - 401: Token inválido o expirado
 *   - 403: No tienes permiso (no eres admin)
 *   - 500: Error de servidor
 */
router.post('/signup', 
    verifyToken,                                                        // Verificar JWT token
    checkRole('admin'),                                                 // Solo admin
    verifySignUp.checkDuplicateUsernameOrEmail,                        // Validar unicidad
    verifySignUp.checkRolesExisted,                                    // Validar rol
    authController.signup                                               // Crear usuario
);

module.exports = router;