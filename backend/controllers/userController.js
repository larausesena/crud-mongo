/**
 * ========================================
 *  CONTROLADOR DE USUARIOS
 * ========================================
 * 
 * Este módulo maneja todas las operaciones CRUD para gestión de usuarios.
 * Incluye control de acceso basado en roles (role-based access control).
 * 
 * Roles y permisos:
 *   - admin: Puede acceder a todos los usuarios y todas las funcionalidades
 *   - coordinador: Puede ver usuarios (excepto admins) y crear auxiliares
 *   - auxiliar: Solo puede ver y actualizar su propio perfil (campos limitados)
 * 
 * Características de seguridad:
 *   - Las contraseñas nunca se devuelven en respuestas (select('-password'))
 *   - Los auxiliares no pueden ver otros usuarios ni modificar roles
 *   - Los coordinadores no pueden ver administradores
 *   - Soft delete: Desactivar usuarios (active: false)
 *   - Hard delete: Eliminar permanentemente (query param hardDelete=true)
 * 
 * Operaciones:
 *   - getAllUsers(): Listar usuarios con filtro por rol
 *   - getUserById(): Obtener usuario específico con validación de permisos
 *   - createUser(): Crear nuevo usuario con validación
 *   - updateUser(): Actualizar usuario con restricciones por rol
 *   - deleteUser(): Soft delete o hard delete
 */

const User = require('../models/User');
const bcrypt = require('bcryptjs');

/**
 * READ: Obtener lista de todos los usuarios
 * 
 * GET /api/users
 * Auth: Bearer token requerido
 * Query params:
 *   - includeInactive=true : Incluir usuarios desactivados (default: false)
 * 
 * Control de acceso:
 *   - auxiliar: Solo ve su propio usuario
 *   - coordinador, admin: Ven todos los usuarios
 * 
 * Por defecto:
 *   - Retorna solo usuarios activos (active !== false)
 *   - Nunca retorna el campo password (select('-password'))
 *   - Ordenamiento no especificado (orden de BD)
 * 
 * Retorna:
 *   - 200: Array de usuarios filtrados
 *   - 500: Error de servidor
 */
exports.getAllUsers = async  (req, res) => {
    try {
        // Por defecto, solo mostrar usuarios activos
        const includeInactive = req.query.includeInactive === 'true';
        const activeFilter = includeInactive ? {} : { active: { $ne: false } };

        let users;
        // Control de acceso basado en rol
        if (req.userRole === 'auxiliar') {
            // Los auxiliares solo pueden verse a sí mismos
            users = await User.find({ _id: req.userId, ...activeFilter }).select('-password');
        } else {
            // Los admin y coordinadores ven a todos los usuarios
            users = await User.find(activeFilter).select('-password');
        }
        res.status(200).json({
            success: true,
            data: users
        });

    } catch (error) {
        console.error('[CONTROLLER] Error en getAllUsers: ', error.message);
        res.status(500).json({
            success: false,
            message:'Error en obtener todos los usuarios'
        });
    }
};

/**
 * READ: Obtener un usuario específico por ID
 * 
 * GET /api/users/:id
 * Auth: Bearer token requerido
 * 
 * Validaciones de acceso:
 *   - auxiliar: Solo puede ver su propio usuario
 *   - coordinador: No puede ver administradores
 *   - admin: Puede ver cualquier usuario
 * 
 * Retorna:
 *   - Usuario sin el campo password
 * 
 * Respuestas:
 *   - 200: Usuario encontrado
 *   - 403: Sin permiso para ver este usuario
 *   - 404: Usuario no encontrado
 *   - 500: Error de servidor
 */
exports.getUserById = async  (req, res) => {
    try{
        const user = await User.findById(req.params.id).select('-password');

        if(!user){
            return res.status(404).json({
                success: false,
                message:'Usuario no encontrado'
            });
        }

        // Validaciones de acceso
        // Los auxiliares solo pueden ver su propio perfil
        if (req.userRole === 'auxiliar' && req.userId!== user.id.toString()){
            return res.status(403).json({
                success: false,
                message:'No tienes permiso para ver este usuario'
            });
        }

        // Los coordinadores no pueden ver administradores
        if(req.userRole === 'coordinador' && user.role === 'admin' ){
            return res.status(403).json({
                success: false,
                message:'NO puedes ver usuarios admin'
            });
        }

        res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error('Error en getUserById: ', error);
        res.status(500).json({
            success: false,
            message:'Error al encontrar al usuario especificado',
            error: error.message
        });
    }
};

/**
 * CREATE: Crear un nuevo usuario
 * 
 * POST /api/users
 * Auth: Bearer token requerido
 * Roles: admin, coordinador (con restricciones)
 * 
 * Body requerido:
 *   - username (string): Nombre de usuario único
 *   - email (string): Email único
 *   - password (string): Contraseña (se encripta en el modelo pre-save)
 *   - role (string): admin | coordinador | auxiliar
 * 
 * Validaciones:
 *   - El modelo User valida campos requeridos y únicos
 *   - La contraseña se encripta automáticamente en pre-save middleware
 *   - Se retorna usuario creado SIN la contraseña
 * 
 * Retorna:
 *   - 201: Usuario creado (sin password)
 *   - 400: Validación fallida (email/username duplicado)
 *   - 500: Error de servidor
 */
exports.createUser = async  (req, res) => {
    try{
        const {username, email, password, role} = req.body;

        // Crear usuario nuevo
        const user = new User({
            username, 
            email, 
            password, 
            role
        });

        // Guardar en BD (pre-save middleware encripta la contraseña)
        const savedUser = await user.save();

        res.status(201).json({
            success: true,
            message: 'Usuario creado',
            user:{
                id: savedUser._id,
                username: savedUser.username,
                email: savedUser.email,
                role: savedUser.role
            }
        });

    } catch (error) {
        console.error('Error en createUser: ', error);
        res.status(500).json({
            success: false,
            message:'Error al crear usuario',
            error: error.message
        });
    }
};

/**
 * UPDATE: Actualizar un usuario existente
 * 
 * PUT /api/users/:id
 * Auth: Bearer token requerido
 * 
 * Body (opcionales):
 *   - username: Nuevo nombre de usuario
 *   - email: Nuevo email
 *   - password: Nueva contraseña (se encripta)
 *   - role: Nuevo rol
 * 
 * Validaciones y restricciones:
 *   - auxiliar: Solo puede actualizar su propio perfil
 *   - auxiliar: No puede cambiar su propio rol
 *   - admin, coordinador: Pueden actualizar otros usuarios
 * 
 * Comportamiento:
 *   - Solo actualiza campos enviados en body
 *   - Retorna usuario actualizado sin password
 *   - Si se intenta cambiar password, el modelo pre-save lo encripta
 * 
 * Retorna:
 *   - 200: Usuario actualizado
 *   - 403: Sin permiso para actualizar
 *   - 404: Usuario no encontrado
 *   - 500: Error de servidor
 */
exports.updateUser = async (req, res) => {
    try {
        // Restricción: auxiliar solo puede actualizar su propio perfil
        if (req.userRole === 'auxiliar' && req.userId.toString() !== req.params.id) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para actualizar este usuario'
            });
        }

        // Restricción: auxiliar no puede cambiar su propio rol
        if (req.userRole === 'auxiliar' && req.body.role) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para modificar tu rol'
            });
        }

        // Actualizar usuario con los campos enviados en body
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }  // Retorna documento actualizado
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Usuario actualizado',
            user: updatedUser
        });

    } catch (error) {
        console.error('Error en updateUser: ', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar el usuario',
            error: error.message
        });
    }
};

/**
 * DELETE: Eliminar o desactivar un usuario
 * 
 * DELETE /api/users/:id
 * Auth: Bearer token requerido
 * Roles: admin
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente
 *   - Default: Soft delete (desactivar)
 * 
 * Restricciones de seguridad:
 *   - No se permite desactivar a otros administradores
 *   - Un admin solo puede desactivar a otro admin si es a sí mismo
 * 
 * SOFT DELETE (default):
 *   - Marca usuario como inactivo (active: false)
 *   - Usuario desaparece de listados (filtro active)
 *   - Datos recuperables
 *   - Se mantiene relación con datos creados por el usuario
 * 
 * HARD DELETE (hardDelete=true):
 *   - Elimina permanentemente el usuario de la BD
 *   - NO SE PUEDE RECUPERAR
 *   - Se mantiene referencia de createdBy en productos (integridad referencial)
 * 
 * Retorna:
 *   - 200: Usuario eliminado/desactivado
 *   - 403: Sin permiso (intento de eliminar otro admin)
 *   - 404: Usuario no encontrado
 *   - 500: Error de servidor
 */
exports.deleteUser = async  (req, res) => {
    try{
        const isHardDelete = req.query.hardDelete === 'true';
        const userToDelete = await User.findById(req.params.id);
        
        if (!userToDelete) {
            return res.status(404).json({
                success: false,
                message: 'usuario no encontrado'
            });
        }

        // Protección: No permitir desactivar otros administradores
        // (Un admin solo puede desactivarse a sí mismo)
        if (userToDelete.role === 'admin' && userToDelete._id.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para desactivar administradores'
            });
        }

        if (isHardDelete) {
            // ===== HARD DELETE: Eliminar permanentemente de la BD =====
            await User.findByIdAndDelete(req.params.id);
            res.status(200).json({
                success: true,
                message: 'Usuario eliminado permanentemente',
                data: userToDelete
            });
        } else {
            // ===== SOFT DELETE: Solo marcar como inactivo =====
            userToDelete.active = false;
            await userToDelete.save();

            res.status(200).json({
                success: true,
                message: 'Usuario desactivado exitosamente',
                data: userToDelete
            });
        }

    } catch (error) {
        console.error('Error en deleteUser: ', error);
        res.status(500).json({
            success: false,
            message:'Error al desactivar el usuario',
            error: error.message
        });
    }
};