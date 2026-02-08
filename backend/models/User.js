/**
 * ========================================
 *  MODELO DE USUARIO (MongoDB Schema)
 * ========================================
 * 
 * Este modelo define la estructura de datos para usuarios en el sistema.
 * Los usuarios pueden tener diferentes roles con permisos específicos.
 * 
 * Características principales:
 *   - Autenticación con contraseña encriptada (bcrypt)
 *   - Sistema de roles basado en enum (admin, coordinador, auxiliar)
 *   - Soft delete con campo 'active'
 *   - Validación de email con patrón regex
 *   - Campos únicos (username, email) con índices
 *   - Timestamps automáticos (createdAt, updatedAt)
 * 
 * Middleware pre-save:
 *   - Encripta la contraseña automáticamente antes de guardar
 *   - No encripta si el campo password no cambió
 *   - Usa bcrypt con salt de 10 rondas (seguridad media-alta)
 * 
 * Roles y permisos:
 *   - admin: Acceso total a todas las funcionalidades
 *   - coordinador: Acceso a gestión de datos (usuarios, productos)
 *   - auxiliar: Acceso limitado (solo su propio perfil, lectura de datos)
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

/**
 * SCHEMA DE USUARIO
 * 
 * Campos:
 *   - username (String): Nombre de usuario único, requerido
 *   - email (String): Email único, lowercase, validado con regex
 *   - password (String): Contraseña encriptada, nunca se devuelve en queries
 *   - role (String): Rol del usuario (admin, coordinador, auxiliar)
 *   - active (Boolean): Indicador de soft delete (true = activo)
 *   - createdAt (Date): Timestamp de creación (automático)
 *   - updatedAt (Date): Timestamp de última actualización (automático)
 */
const userSchema = new mongoose.Schema({
    // Nombre de usuario - debe ser único y único en toda la BD
    username: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true      // Elimina espacios al inicio y final
    },

    // Email - debe ser único, válido, en minúsculas y limpio
    email: { 
        type: String, 
        required: true, 
        unique: true,
        lowercase: true,    // Convierte a minúsculas automáticamente
        trim: true,         // Elimina espacios
        match: [/\S+@\S+\.\S+/, 'El correo no es válido']  // Validación de patrón email
    },

    // Contraseña - requerida, mínimo 6 caracteres
    // select: false previene que se retorne por defecto en queries
    password: { 
        type: String, 
        required: true,
        minlength: 6,
        select: false       // No incluir en resultados por defecto
    },

    // Rol del usuario - enum restringe a valores específicos
    role: {
        type: String,
        enum: ['admin', 'coordinador', 'auxiliar'],  // Solo estos valores permitidos
        default: 'auxiliar'  // Por defecto, nuevo usuario es auxiliar
    },

    // Bandera de soft delete
    active: {
        type: Boolean,
        default: true   // Nuevos usuarios comienzan activos
    }
}, {
    timestamps: true,   // Agrega createdAt y updatedAt automáticamente
    versionKey: false   // No incluir __v (control de versión de Mongoose)
});

// ===== MIDDLEWARE PRE-SAVE =====
/**
 * PRE-SAVE MIDDLEWARE: Encriptar contraseña
 * 
 * Se ejecuta automáticamente ANTES de guardar un documento User en la BD.
 * 
 * Lógica:
 *   1. Si el campo password no fue modificado, continúa sin hacer nada
 *   2. Genera un "salt" (valor aleatorio) con 10 rondas de complejidad
 *   3. Encripta la contraseña usando bcrypt con el salt
 *   4. Reemplaza la contraseña con la versión encriptada
 *   5. Continúa con el guardado normal
 * 
 * Seguridad:
 *   - bcrypt es resistente a ataques de fuerza bruta
 *   - 10 rondas de salt proporciona seguridad media-alta
 *   - Solo se encripta si la contraseña realmente cambió
 * 
 * Casos de uso:
 *   - Creación de nuevo usuario: Encripta su contraseña inicial
 *   - Actualización con nuevo password: Re-encripta la nueva contraseña
 *   - Actualización sin cambio de password: Salta la encriptación
 */
userSchema.pre('save', async function(next) {
    // Si el password no fue modificado, no encriptar
    if (!this.isModified('password')) return next();

    try {
        // Generar salt con complejidad de 10 rondas
        // (mayor número = más seguro pero más lento)
        const salt = await bcrypt.genSalt(10);
        
        // Encriptar el password con el salt generado
        this.password = await bcrypt.hash(this.password, salt);
        
        // Continuar con el guardado normal
        next();

    } catch (error) {
        // Si hay error en encriptación, pasar error a siguiente middleware
        next(error);
    }
});

/**
 * Crear y exportar modelo User
 * 
 * Mongoose automáticamente:
 *   - Convierte el nombre 'User' a colección 'users' (plural, lowercase)
 *   - Crea índices para campos unique
 *   - Aplica validaciones del schema
 */
module.exports = mongoose.model('User', userSchema);