/**
 * ========================================
 *  MODELO DE PRODUCTO (MongoDB Schema)
 * ========================================
 * 
 * Define la estructura de un producto en el inventario.
 * Un producto siempre pertenece a una categoría y una subcategoría.
 * 
 * Características:
 *   - Validación de datos con mensajes personalizados
 *   - Relaciones con Category y Subcategory (poblables)
 *   - Relación con User (quién creó el producto)
 *   - Soporte para imágenes (array de URLs)
 *   - Soft delete con campo 'active'
 *   - Validación de valores numéricos (no negativos)
 *   - Manejo de errores de índice único (duplicado de nombre)
 * 
 * Middleware post-save:
 *   - Captura errores de violación de índice único
 *   - Retorna mensaje personalizado si el nombre ya existe
 * 
 * Relaciones:
 *   - Muchos productos pueden pertenecer a una categoría
 *   - Muchos productos pueden pertenecer a una subcategoría
 *   - Un solo usuario puede crear múltiples productos
 */

const mongoose = require('mongoose');

/**
 * SCHEMA DE PRODUCTO
 * 
 * Campos:
 *   - name: Nombre único y requerido del producto
 *   - description: Descripción detallada del producto
 *   - price: Precio (no puede ser negativo)
 *   - stock: Cantidad disponible en inventario (no negativa)
 *   - category: Referencia a Category (relación padre)
 *   - subcategory: Referencia a Subcategory (relación padre)
 *   - createdBy: Usuario que creó el producto (auditoría)
 *   - images: Array de URLs de imágenes del producto
 *   - active: Bandera de soft delete
 *   - createdAt, updatedAt: Timestamps automáticos
 */
const productSchema = new mongoose.Schema({
    // Nombre del producto - único a nivel de BD, requerido
    name: {
        type: String, 
        required: [true, 'el nombre es obligatorio'],
        trim: true,
        unique: true  // Garantiza que no haya dos productos con el mismo nombre
    },

    // Descripción detallada
    description: {
        type: String, 
        required: [true, 'la descripcion es obligatoria'],
        trim: true
    },

    // Precio en unidades monetarias
    // No puede ser negativo
    price: {
        type: Number, 
        required: [true, 'el precio es obligatorio'],
        min: [0, 'el precio no puede ser negativo']
    },

    // Cantidad en stock
    // No puede ser negativa
    stock: {
        type: Number, 
        required: [true, 'el stock es obligatorio'],
        min: [0, 'el stock no puede ser negativo']
    },

    // Referencia a la categoría padre (relación uno-a-muchos)
    // Requerido - cada producto debe pertenecer a una categoría
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',  // Puede ser poblado con .populate('category')
        required: [true, 'la categoria es obligatoria']
    },

    // Referencia a la subcategoría padre (relación uno-a-muchos)
    // Requerido - cada producto debe pertenecer a una subcategoría
    subcategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subcategory',  // Puede ser poblado con .populate('subcategory')
        required: [true, 'la subcategoria es obligatoria']
    },

    // Quién creó el producto (auditoría)
    // Referencia a User, no requerido
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'  // Puede ser poblado para mostrar datos del usuario
    },

    // Array de URLs de imágenes del producto
    images: [{
        type: String,  // URL de la imagen
    }],

    // Bandera de soft delete
    // active: false significa que el producto fue desactivado pero no eliminado
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,   // Agrega createdAt y updatedAt automáticamente
    versionKey: false   // No incluir __v
});

// ===== MIDDLEWARE POST-SAVE =====
/**
 * POST-SAVE MIDDLEWARE: Manejo de errores
 * 
 * Se ejecuta DESPUÉS de intentar guardar un documento.
 * Captura errores específicos de MongoDB y proporciona mensajes amigables.
 * 
 * Errores manejados:
 *   - Código 11000: Violación de índice único
 *     (Intento de guardar un producto con nombre que ya existe)
 * 
 * Comportamiento:
 *   - Si error de duplicado, retorna mensaje personalizado
 *   - Otros errores se pasan sin cambios
 * 
 * Nota: Este middleware solo captura errores de validación de BD,
 * no errores de lógica (esos se validan en el controlador)
 */
productSchema.post('save', function(error, doc, next){
    // Verificar si es error de MongoDB por violación de índice único
    if(error.name === 'MongoServerError' && error.code === 11000){
        return next(new Error('Ya existe un producto con ese nombre'));
    }
    // Pasar error tal como es
    next(error);
});

/**
 * Exportar el modelo
 * 
 * Mongoose automáticamente:
 *   - Convierte 'Product' a colección 'products'
 *   - Crea índice único en el campo 'name'
 *   - Aplica todas las validaciones definidas
 */
module.exports = mongoose.model('Product', productSchema);