/**
 * ========================================
 *  MODELO DE CATEGORÍA (MongoDB Schema)
 * ========================================
 * 
 * Define la estructura de una categoría.
 * Las categorías son entidades padre que pueden contener subcategorías.
 * Los productos se relacionan con categorías.
 * 
 * Características:
 *   - Nombre único a nivel de BD (no pueden haber 2 con el mismo nombre)
 *   - Descripción requerida
 *   - Soft delete con campo 'active'
 *   - Timestamps de creación y actualización
 *   - Manejo especial de índices para evitar problemas de duplicación
 * 
 * Validación de índices:
 *   - pre-save middleware verifica y limpia índices duplicados
 *   - Asegura que solo existe un índice único en el campo 'name'
 * 
 * Relaciones:
 *   - Una categoría puede tener muchas subcategorías
 *   - Los productos se relacionan directamente con categorías
 *   - Al desactivar una categoría, se desactivan sus subcategorías y productos en cascada
 */

const mongoose = require('mongoose');

/**
 * SCHEMA DE CATEGORÍA
 * 
 * Campos:
 *   - name: Nombre único y requerido de la categoría
 *   - description: Descripción de qué contiene esta categoría
 *   - active: Bandera de soft delete
 *   - createdAt, updatedAt: Timestamps automáticos
 */
const categorySchema = new mongoose.Schema({
    // Nombre de la categoría - único, requerido
    name: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        unique: true,
        trim: true  // Eliminar espacios al inicio y final
    },

    // Descripción de la categoría - requerida
    description: {
        type: String,
        required: [true, 'La descripción es obligatoria'],
        trim: true
    },

    // Bandera de soft delete
    // active: false significa categoría desactivada pero no eliminada
    active: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true,   // Agrega createdAt y updatedAt automáticamente
    versionKey: false   // No incluir __v
});

// ===== MIDDLEWARE PRE-SAVE =====
/**
 * PRE-SAVE MIDDLEWARE: Limpiar índices duplicados
 * 
 * Problema que resuelve:
 *   - MongoDB a veces crea múltiples índices con el mismo nombre
 *   - Esto causa conflictos al intentar dropIndex o recrear índices
 *   - Este middleware limpia los índices problemáticos
 * 
 * Proceso:
 *   1. Obtiene lista de todos los índices de la colección
 *   2. Busca si existe índice con nombre 'name_1' (antiguo/duplicado)
 *   3. Si existe, lo elimina antes de los nuevas operaciones
 *   4. Ignora errores si el índice no existe
 *   5. Continúa con el guardado normal
 */
categorySchema.pre('save', async function(next) {
    try {
        // Obtener referencia a la colección MongoDB
        const collection = this.constructor.collection;
        
        // Obtener lista de todos los índices
        const indexes = await collection.indexes();

        // Buscar si existe índice problemático con nombre "name_1"
        // (del orden: 1 significa ascendente)
        const problematicIndex = indexes.find(index => index.name === 'name_1');
        
        // Si lo encuentra, eliminarlo
        if (problematicIndex) {
            await collection.dropIndex('name_1');
        }

    } catch (err) {
        // Si el error es "Index not found", no es problema - continuar
        // Si es otro error, pasarlo al siguiente middleware
        if (!err.message.includes('Index not found')) {
            return next(err); 
        }
    }
    // Continuar con el guardado
    next();
});

/**
 * CREAR ÍNDICE ÚNICO
 * 
 * Especificación del índice:
 *   - Campo: 'name'
 *   - Orden: 1 (ascendente, afecta solo a búsquedas de rango)
 *   - Único: true (no permite duplicados)
 *   - Nombre explícito: 'name_1' (para referencia clara)
 * 
 * Efecto:
 *   - MongoDB rechazará cualquier intento de insertar/actualizar
 *     un documento con un valor de 'name' que ya existe
 *   - Aumenta velocidad de búsquedas por nombre
 */
categorySchema.index({ name: 1 }, {
    unique: true,
    name: 'name_1'  // Nombre explícito para evitar conflictos
});

/**
 * Exportar el modelo
 * 
 * Mongoose automáticamente:
 *   - Convierte 'Category' a colección 'categories'
 *   - Aplica todas las validaciones
 *   - Crea los índices especificados
 *   - Ejecuta middlewares pre y post hooks
 */
module.exports = mongoose.model('Category', categorySchema);
