/**
 * ========================================
 *  MIDDLEWARE DE AUTENTICACIÓN JWT
 * ========================================
 * 
 * Verifica que el usuario tenga un token JWT válido
 * y carga los datos del usuario en req.user
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware: Autenticar usuario
 * 
 * Valida el token Bearer en el header Authorization
 * Si es válido, carga el usuario en req.user
 * Si no es válido o no existe, retorna 401 Unauthorized
 */
exports.authenticate = async (req, res, next) => {
    try {
        // Extraer token del header: "Bearer <token>"
        const token = req.header('Authorization')?.replace('Bearer ', '');

        // Si no hay token, rechazar solicitud
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token de autenticación requerido',
                details: 'Incluye: Authorization: Bearer <token>'
            });
        }

        // Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Buscar el usuario en la base de datos
        const user = await User.findById(decoded.id);

        // Si el usuario no existe (fue eliminado desde que se emitió el token)
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no encontrado o ha sido eliminado'
            });
        }

        // Cargar el usuario en el request objeto para usar en siguientes middlewares/controladores
        req.user = user;
        
        // Llamar al siguiente middleware/controller
        next();

    } catch (error) {
        // Token inválido, expirado, o error al decodificar
        let message = 'Token inválido o expirado';
        if (error.name === 'TokenExpiredError') {
            message = 'Token expirado. Por favor inicia sesión nuevamente.';
        } else if (error.name === 'JsonWebTokenError') {
            message = 'Token inválido o malformado.';
        }

        return res.status(401).json({
            success: false,
            message: message,
            error: error.message
        });
    }
};

/**
 * Middleware: Autorizar por rol
 * 
 * Verifica que el usuario tiene uno de los roles requeridos
 * Se usa después del middleware authenticate
 * 
 * @param {Array} roles - Array de roles permitidos ej: ['admin', 'coordinador']
 * @return {Function} Middleware function
 * 
 * Uso: app.delete('/api/products/:id', authenticate, authorize(['admin']))
 */
exports.authorize = (roles) => {
    return (req, res, next) => {
        // Verificar si el rol del usuario está en la lista de roles permitidos
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'No tienes autorización para esta acción',
                requiredRoles: roles,
                currentRole: req.user.role,
                details: `Tu rol es "${req.user.role}" pero se requiere uno de: ${roles.join(', ')}`
            });
        }
        
        // Si el usuario tiene permiso, continuar
        next();
    };
};