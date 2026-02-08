/**
 * ========================================
 *  MIDDLEWARE DE VERIFICACIÓN JWT
 * ========================================
 * 
 * Middleware para verificar y validar tokens JWT en las solicitudes.
 * Se usa en todas las rutas protegidas para autenticar usuarios.
 * 
 * Características:
 *   - Soporta dos formatos de token:
 *     1. Authorization: Bearer <token> (estándar REST)
 *     2. x-access-token (header personalizado)
 *   - Extrae información del token (id, role, email)
 *   - La adjunta a req.userId, req.userRole, req.userEmail para uso posterior
 *   - Manejo de errores con códigos 403/401 apropiados
 * 
 * Flujo:
 *   1. Lee el header Authorization o x-access-token
 *   2. Extrae el token (quita "Bearer " si es necesario)
 *   3. Verifica el token con JWT_SECRET
 *   4. Si es válido: Continúa al siguiente middleware
 *   5. Si es inválido: Retorna 401 Unauthorized
 *   6. Si falta: Retorna 403 Forbidden
 * 
 * Validación de token:
 *   - Verifica firma criptográfica
 *   - Comprueba que no haya expirado
 *   - Extrae payload: { id, role, email }
 */

const jwt = require('jsonwebtoken');
const config = require('../config/auth.config');

/**
 * MIDDLEWARE: Verificar Token JWT
 * 
 * Funciónalidad:
 *   - Busca token en dois ubicaciones posibles (orden de precedencia):
 *     1. Header Authorization con formato "Bearer <token>"
 *     2. Header x-access-token
 *   - Si encuentra token: Verifica su validez
 *   - Si no encuentra: Retorna 403 Forbidden
 *   - Si token es inválido/expirado: Retorna 401 Unauthorized
 *   - Si válido: Adjunta datos del usuario a req y continúa
 * 
 * Headers soportados:
 *   - Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *   - x-access-token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * 
 * Propiedades del request después del middleware:
 *   - req.userId (string): ID del usuario MongoDB
 *   - req.userRole (string): Rol del usuario (admin, coordinador, auxiliar)
 *   - req.userEmail (string): Email del usuario
 * 
 * Errores manejados:
 *   - 403 Forbidden: Token no proporcionado
 *   - 401 Unauthorized: Token inválido, expirado, o con firma incorrecta
 */
const verifyTokenFn = (req, res, next) => {
    try {
        // Soportar dos formatos: Authorization: Bearer <token> o x-access-token
        let token = null;
        
        // Formato 1: Authorization: Bearer <token>
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
            // Extraer token quitando "Bearer " (7 caracteres)
            token = req.headers.authorization.substring(7);
        } 
        // Formato 2: x-access-token: <token>
        else if (req.headers['x-access-token']) {
            token = req.headers['x-access-token'];
        }
        
        // Si no se encontró token, rechazar solicitud
        if (!token) {
            return res.status(403).json({
                success: false,
                message: 'Token no proporcionado'
            });
        }

        // Verificar el token con la clave secreta
        const decoded = jwt.verify(token, config.secret);
        
        // Adjuntar información del usuario al request object
        // para que otros middlewares y rutas puedan acceder a ella
        req.userId = decoded.id;      // ID de MongoDB
        req.userRole = decoded.role;  // Rol: admin, coordinador, auxiliar
        req.userEmail = decoded.email; // Email del usuario
        
        // Token válido, continuar al siguiente middleware/ruta
        next();
        
    } catch (error) {
        // Token inválido, expirado, o con firma incorrecta
        return res.status(401).json({
            success: false,
            message: 'Token inválido o expirado',
            error: error.name  // JsonWebTokenError, TokenExpiredError, etc.
        });
    }
};

// ===== VALIDACIÓN DE FUNCIÓN =====
/**
 * Verificar que verifyTokenFn sea una función válida
 * 
 * Esto es una validación de seguridad para asegurar que el middleware
 * se export correctamente. Si algo sale mal en su definición,
 * lanzará un error en tiempo de carga del módulo.
 */
if (typeof verifyTokenFn !== 'function') {
    console.error('[AuthJWT] ERROR: verifyTokenFn no es una función');
    throw new Error('verifyTokenFn debe ser una función');
}

/**
 * Exportar el middleware
 * 
 * Uso en rutas:
 *   router.get('/protected-route', verifyToken, controller.method);
 */
module.exports = {
    verifyToken: verifyTokenFn
};
