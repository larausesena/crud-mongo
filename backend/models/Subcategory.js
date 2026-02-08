/**
 * ========================================
 *  MODELO DE SUBCATEGORÍA (MongoDB Schema)
 * ========================================
 * 
 * Define la estructura de una subcategoría.
 * Las subcategorías son entidades hijo que pertenecen a una categoría padre.
 * Los productos pueden relacionarse tanto con categoría como con subcategoría.
 * 
 * Estructura jerárquica:
 *   Categoría
 *     └── Subcategoría
 *           └── Productos
 * 
 * Características:
 *   - Nombre único a nivel de BD
 *   - Obligatoriamente pertenece a una categoría padre (relación)
 *   - Descripción detallada
 *   - Soft delete con campo 'active'
 *   - Validación de duplicados en post-save
 *   - Timestamps automáticos
 * 
 * Validación de errores:
 *   - Middleware post-save captura errores de violación de índice único
 *   - Proporciona mensaje personalizado si nombre ya existe
 * 
 * Relaciones:
 *   - Muchas subcategorías pertenecen a una categoría
 *   - Muchos productos pueden relacionarse con una subcategoría
 *   - Al desactivar subcategoría, sus productos se desactivan en cascada
 */

const mongoose = require('mongoose');

/**
 * SCHEMA DE SUBCATEGORÍA
 * 
 * Campos:
 *   - name: Nombre único de la subcategoría
 *   - description: Descripción detallada
 *   - category: Referencia a la categoría padre (requerida)
 *   - active: Bandera de soft delete
 *   - createdAt, updatedAt: Timestamps automáticos
 */
const subcategorySchema = new mongoose.Schema({
    // Nombre de la subcategoría - único a nivel de BD
    name: {
        type: String,
        required: [true, 'El nombre es requerido'],
        trim: true,
        unique: true  // No puede haber dos subcategorías con el mismo nombre
    },

    // Descripción de la subcategoría
    description: {
        type: String,
        required: [true, 'La descripción es requerida'],
        trim: true
    },

    // Categoría padre - esta subcategoría pertenece a una categoría
    // Relación uno-a-muchos: Una categoría puede tener muchas subcategorías
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',  // Puede ser poblado con .populate('category')
        required: [true, 'La categoria es requerida']
    },

    // Bandera de soft delete
    // active: false significa subcategoría desactivada pero no eliminada
    active: {
        type: Boolean,
        default: true
    }
},{
    timestamps: true,   // Agrega createdAt y updatedAt automáticamente
    versionKey: false   // No incluir __v (control de versión)
});

// ===== MIDDLEWARE POST-SAVE =====
/**
 * POST-SAVE MIDDLEWARE: Manejo de errores de duplicado
 * 
 * Se ejecuta DESPUÉS de intentar guardar un documento.
 * Captura errores específicos de violación de índice único en MongoDB.
 * 
 * Errores manejados:
 *   - Código 11000 (MongoServerError): Violación de índice único
 *     Intento de guardar subcategoría con nombre que ya existe
 * 
 * Comportamiento:
 *   - Si error de duplicado: Retorna mensaje personalizado amigable
 *   - Otros errores: Se pasan sin cambios al siguiente middleware
 */
subcategorySchema.post('save', function(error, doc, next) {
    // Verificar si es error de MongoDB por violación de índice único
    if(error.name === 'MongoServerError' && error.code === 11000){
        next(new Error('Ya existe una subcategoria con ese nombre'));
    } else {
        // Pasar error tal como es
        next(error);
    }
});

/**
 * Exportar el modelo
 * 
 * Mongoose automáticamente:
 *   - Convierte 'Subcategory' a colección 'subcategories'
 *   - Crea índice único en el campo 'name'
 *   - Aplica todas las validaciones del schema
 *   - Ejecuta middlewares pre y post hooks
 */
module.exports = mongoose.model('Subcategory', subcategorySchema);