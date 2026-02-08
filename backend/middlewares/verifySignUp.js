/**
 * ========================================
 *  MIDDLEWARE DE VALIDACIÓN DE SIGNUP
 * ========================================
 * 
 * Middlewares para validar datos durante el proceso de registro de nuevos usuarios.
 * Se ejecutan en la ruta POST /api/auth/signup DESPUÉS de verificar el token.
 * 
 * Validaciones realizadas:
 *   1. checkDuplicateUsernameOrEmail: Verifica unicidad de username y email
 *   2. checkRolesExisted: Valida que el rol solicitado sea válido
 * 
 * Flujo de signup:
 *   1. Cliente envía POST /api/auth/signup con datos
 *   2. verifyToken confirma que usuario autenticado es admin
 *   3. checkRole('admin') verifica que es admin
 *   4. checkDuplicateUsernameOrEmail valida unicidad
 *   5. checkRolesExisted valida rol
 *   6. authController.signup crea el usuario si todo es válido
 * 
 * Errores retornados:
 *   - 400: Username/email duplicado o rol inválido
 *   - 500: Error de base de datos
 */

const User = require('../models/User');

/**
 * MIDDLEWARE: Verificar que username y email sean únicos
 * 
 * Validaciones:
 *   - Username no debe existir en la BD
 *   - Email no debe existir en la BD (case-insensitive)
 *   - Ambos campos deben estar presentes en el request
 * 
 * Búsqueda:
 *   - Usa operador MongoDB $or para verificar ambas condiciones en una sola query
 *   - Más eficiente que dos búsquedas separadas
 * 
 * @param {Object} req - Request object con req.body{username, email}
 * @param {Object} res - Response object
 * @param {Function} next - Callback al siguiente middleware
 * 
 * Respuestas:
 *   - 400: Si username/email falta o ya existe
 *   - 500: Error al consultar la BD
 *   - next(): Si validación es correcta
 */
const checkDuplicateUsernameOrEmail = async (req, res, next) => {
    try {
        // Validar que ambos campos están presentes
        if (!req.body.username || !req.body.email) {
            return res.status(400).json({
                success: false,
                message: 'Username y email son requeridos'
            });
        }

        // Buscar usuario existente con IGUAL username O email
        const user = await User.findOne({
            $or: [
                { username: req.body.username },
                { email: req.body.email }
            ]
        }).exec();

        // Si encuentra un usuario, retornar error
        if (user) {
            return res.status(400).json({
                success: false,
                message: 'Error, usuario o email ya existentes'
            });
        }

        // No hay duplicados, continuar
        next();

    } catch (err) {
        console.error('[verifySignUp] Error en checkDuplicateUsernameOrEmail:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al verificar credenciales',
            error: err.message
        });
    }
};

/**
 * MIDDLEWARE: Verificar que el rol solicitado sea válido
 * 
 * Roles válidos en el sistema:
 *   - 'admin': Administrador total
 *   - 'coordinador': Gestor de datos
 *   - 'auxiliar': Usuario básico (solo lectura)
 * 
 * Características:
 *   - Permite pasar un solo rol (string) o array de roles
 *   - Filtra y rechaza roles inválidos
 *   - Si algún rol es inválido, rechaza TODO el request
 *   - Si campo role no está presente, permite continuar (default será 'auxiliar')
 * 
 * @param {Object} req - Request object con req.body{role, ...}
 * @param {Object} res - Response object
 * @param {Function} next - Callback al siguiente middleware
 * 
 * Respuestas:
 *   - 400: Si algún rol es inválido
 *   - next(): Si todos los roles son válidos o role no está especificado
 */
const checkRolesExisted = (req, res, next) => {
    // Lista blanca de roles válidos en el sistema
    const validRoles = ['admin', 'coordinador', 'auxiliar'];

    // Si role está presente en el request
    if (req.body.role) {
        // Convertir a array si es string (soporta ambos formatos)
        const roles = Array.isArray(req.body.role) ? req.body.role : [req.body.role];

        // Filtrar roles que AREN'T en la lista válida
        const invalidRoles = roles.filter(role => !validRoles.includes(role));
        
        // Si hay roles inválidos, rechazar
        if (invalidRoles.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Rol(es) no válidos: ${invalidRoles.join(', ')}`
            });
        }
    }

    // Todos los roles son válidos (o no se especificó), continuar
    next();
};

/**
 * Exportar middlewares
 * 
 * Uso en rutas:
 *   router.post('/signup',
 *       verifyToken,
 *       checkRole('admin'),
 *       checkDuplicateUsernameOrEmail,
 *       checkRolesExisted,
 *       authController.signup
 *   );
 */
module.exports = {
    checkDuplicateUsernameOrEmail,
    checkRolesExisted
};