/**
 * ========================================
 *  CONTROLADOR DE AUTENTICACIÓN
 * ========================================
 * 
 * Maneja registro, login y generación de tokens JWT
 */

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/auth.config');

/**
 * SIGNUP: Crear nuevo usuario (solo admin)
 * 
 * POST /api/auth/signup
 * Body: { username, email, password, role }
 * 
 * - Crea usuario en la BD
 * - Encriptación de contraseña antes de guardar (automático en modelo)
 * - Genera token JWT
 * - Retorna usuario sin mostrar la contraseña
 */
exports.signup = async (req, res) => {
    try {
        // Crear nuevo usuario con datos del request
        const user = new User({
            username: req.body.username,
            email: req.body.email,
            password: req.body.password,
            role: req.body.role || 'auxiliar'  // Por defecto rol auxiliar
        });

        // Guardar en base de datos
        // (La contraseña se encripta automáticamente en el middleware del modelo)
        const savedUser = await user.save();

        // Generar token JWT que expira en 24 horas
        const token = jwt.sign(
            { 
                id: savedUser._id, 
                role: savedUser.role, 
                email: savedUser.email 
            },
            config.secret, 
            { expiresIn: config.jwtExpiration }
        );

        // Preparar respuesta sin mostrar la contraseña
        const userResponse = {
            id: savedUser._id,
            username: savedUser.username,
            email: savedUser.email,
            role: savedUser.role
        };

        res.status(200).json({
            success: true, 
            message: 'Usuario registrado correctamente', 
            token: token,
            user: userResponse
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error al registrar usuario',
            error: error.message
        });
    }
};

/**
 * SIGNIN: Login de usuario
 * 
 * POST /api/auth/signin
 * Body: { email o username, password }
 * 
 * - Busca usuario por email o username
 * - Valida contraseña con bcryptjs (comparación hash)
 * - Si es correcto, genera token JWT
 * - Token se usa para autenticar futuras solicitudes
 */
exports.signin = async (req, res) => {
    try {
        // Validar que se envíe email o username
        if (!req.body.email && !req.body.username) {
            return res.status(400).json({
                success: false,
                message: 'Email o username requerido'
            });
        }
        
        // Validar que se envíe contraseña
        if (!req.body.password) {
            return res.status(400).json({
                success: false,
                message: 'Contraseña requerida'
            });
        }

        // Buscar usuario por email O username
        const user = await User.findOne({
            $or: [
                { username: req.body.username },
                { email: req.body.email }
            ]
        }).select('+password');  // Include password field (normally hidden)

        // Si no existe usuario con ese email/username
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        // Verificar que el usuario tenga contraseña (por si acaso)
        if (!user.password) {
            return res.status(500).json({
                success: false,
                message: 'Error interno: usuario sin contraseña'
            });
        }

        // Comparar contraseña enviada con hash almacenado
        const isPasswordValid = await bcrypt.compare(req.body.password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Contraseña incorrecta'
            });
        }

        // Generar token JWT con expiración de 24 horas
        const token = jwt.sign(
            { 
                id: user._id, 
                role: user.role, 
                email: user.email 
            },
            config.secret,
            { expiresIn: config.jwtExpiration }
        );

        // Preparar respuesta sin mostrar contraseña
        const userResponse = {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role
        };

        res.status(200).json({
            success: true,
            message: 'Login exitoso',
            token: token,
            user: userResponse
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            error: error.message
        });
    }
};