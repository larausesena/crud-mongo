/**
 * ========================================
 *  ARCHIVO ÍNDICE DE MODELOS
 * ========================================
 * 
 * Este archivo centraliza la importación de todos los modelos de mongoose.
 * Permite importar múltiples modelos de forma concisa en otros archivos.
 * 
 * Ejemplo de uso:
 *   // En lugar de:
 *   const User = require('./models/User');
 *   const Product = require('./models/Product');
 * 
 *   // Se puede hacer:
 *   const { User, Product } = require('./models');
 * 
 * Modelos disponibles:
 *   - User: Gestión de usuarios (admin, coordinador, auxiliar)
 *   - Product: Gestión de productos (con referencias a categoría y subcategoría)
 *   - Category: Categorías de productos (padre)
 *   - Subcategory: Subcategorías de productos (hija)
 */

const User = require('./User');
const Product = require('./Product');
const Category = require('./Category');
const Subcategory = require('./Subcategory');

/**
 * Exportar todos los modelos como un objeto
 * 
 * Esto permite:
 *   - Importación selectiva: const { User, Product } = require('./models');
 *   - Importación completa: const models = require('./models');
 *     Luego acceder: models.User, models.Product, etc.
 */
module.exports = {
    User,
    Product,
    Category,
    Subcategory
};