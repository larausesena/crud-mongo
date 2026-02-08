/**
 * ========================================
 *  MIDDLEWARE DE CONTROL DE ROLES
 * ========================================
 * 
 * Middleware para verificar que el usuario autenticado tiene los permisos
 * necesarios para acceder a una ruta específica.
 * 
 * Características:
 *   - Función factory checkRole() que permite especificar roles permitidos
 *   - Funciones Helper para roles específicos (isAdmin, isCoordinador, etc)
 *   - Requiere que verifyToken() se haya ejecutado primero
 *   - Mensajes de error descriptivos
 * 
 * Flujo:
 *   1. Verifica que req.userRole existe (establecido por verifyToken)
 *   2. Compara req.userRole contra lista de roles permitidos
 *   3. Si está en la lista: Continúa
 *   4. Si no está: Retorna 403 Forbidden con mensaje descriptivo
 *   5. Si no existe userRole: Retorna 401 (token corrupto)
 * 
 * Uso:
 *   - checkRole('admin') : Solo admin
 *   - checkRole('admin', 'coordinador') : Admin o coordinador
 *   - checkRole('admin', 'coordinador', 'auxiliar') : Todos
 * 
 * Roles en el sistema:
 *   - admin: Acceso total a todas las funcionalidades
 *   - coordinador: Acceso a gestión de datos (productos, usuarios, etc)
 *   - auxiliar: Acceso limitado (solo lectura y perfil personal)
 */

/**
 * FACTORY FUNCTION: checkRole
 * 
 * Retorna un middleware que verifica si el usuario tiene uno de los roles permitidos.
 * 
 * @param {...string} allowedRoles - Roles permitidos para acceder a la ruta
 * @returns {Function} Middleware de Express
 * 
 * Ejemplo:
 *   checkRole('admin', 'coordinador')
 *   → Retorna middleware que permite solo admin o coordinador
 * 
 * Error si usuario no tiene permisos:
 *   - 403 Forbidden: "Permisos insuficientes. Se requiere: admin o coordinador"
 */
const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        // Validar que el usuario fue autenticado y verifyToken ejecutado
        // (req.userRole es establecido por verifyToken middleware)
        if(!req.userRole) {
            return res.status(401).json({
                success: false,
                message:'Token inválido o expirado'
            });
        }

        // Verificar si el rol del usuario está en la lista de roles permitidos
        if(!allowedRoles.includes(req.userRole)){
            return res.status(403).json({
                success: false,
                // Mensaje descriptivo: "Se requiere: admin o coordinador"
                message:`Permisos insuficientes. Se requiere: ${allowedRoles.join(' o ')}`
            });
        }

        // Usuario tiene permiso, continuar
        next();
    };
};

// ===== FUNCIONES HELPER PARA ROLES ESPECÍFICOS =====
/**
 * Verificar que el usuario es administrador
 * 
 * Uso:
 *   router.delete('/admin-only', verifyToken, isAdmin, controller.method);
 */
const isAdmin = (req, res, next) => {
    return checkRole('admin')(req, res, next);
};

/**
 * Verificar que el usuario es coordinador
 * 
 * Uso:
 *   router.post('/coordinador-area', verifyToken, isCoordinador, controller.method);
 */
const isCoordinador = (req, res, next) => {
    return checkRole('coordinador')(req, res, next);
};

/**
 * Verificar que el usuario es auxiliar
 * 
 * Nota: Raramente usado porque auxiliar es el rol más restrictivo
 */
const isAuxiliar = (req, res, next) => {
    return checkRole('auxiliar')(req, res, next);
};

/**
 * Exportar funciones disponibles
 * 
 * Uso en rutas:
 *   - checkRole('admin', 'coordinador') : Forma flexible
 *   - isAdmin : Forma específica
 *   - isCoordinador
 *   - isAuxiliar
 */
module.exports = {
    checkRole,
    isAdmin,
    isCoordinador,
    isAuxiliar
};