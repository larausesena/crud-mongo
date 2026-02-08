/**
 * ========================================
 *  SERVIDOR PRINCIPAL - CRUD MONGODB
 * ========================================
 * 
 * Punto de entrada de la aplicación backend
 * Configura Express, conecta MongoDB y define rutas
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config');

// ========== VALIDACIONES INICIALES ==========
// Verificar que las variables de entorno requeridas estén definidas
if (!process.env.MONGODB_URI) {
    console.error('❌ ERROR: MONGODB_URI no está definida en .env');
    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    console.error('❌ ERROR: JWT_SECRET no está definida en .env');
    process.exit(1);
}

// ========== IMPORTAR RUTAS ==========
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subcategoryRoutes = require('./routes/subcategoryRoutes');
const statisticsRoutes = require('./routes/statisticsRoutes');

// ========== INICIALIZAR EXPRESS ==========
const app = express();

// ========== MIDDLEWARES GLOBALES ==========
// CORS: Permite solicitudes desde frontend en localhost:3001
app.use(cors({
    origin: 'http://localhost:3001',
    credentials: true
}));

// Morgan: Registra todas las solicitudes HTTP en consola
app.use(morgan('dev'));

// Express JSON: Parsea bodies en formato JSON
app.use(express.json());

// Express URL Encoded: Soporta datos form-encoded
app.use(express.urlencoded({extended: true}));

// ========== CONEXIÓN A MONGODB ==========
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB conectado correctamente'))
    .catch(err => {
        console.error('❌ Error de conexión a MongoDB:', err.message);
        process.exit(1);
    });

// ========== REGISTRAR RUTAS ==========
// Rutas de autenticación (login, register)
app.use('/api/auth', authRoutes);

// Rutas de usuarios (CRUD)
app.use('/api/users', userRoutes);

// Rutas de productos (CRUD)
app.use('/api/products', productRoutes);

// Rutas de categorías (CRUD)
app.use('/api/categories', categoryRoutes);

// Rutas de subcategorías (CRUD)
app.use('/api/subcategories', subcategoryRoutes);

// Rutas de estadísticas
app.use('/api/statistics', statisticsRoutes);

// ========== MANEJO DE ERRORES GENERAL ==========
// Middleware para rutas no encontradas (404)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

// ========== INICIAR SERVIDOR ==========
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});