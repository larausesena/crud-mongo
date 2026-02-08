/**
 * ========================================
 *  CONTROLADOR DE ESTADÍSTICAS
 * ========================================
 * 
 * Este módulo proporciona endpoints para obtener estadísticas generales
 * del sistema sobre la cantidad de registros en cada entidad.
 * 
 * Estadísticas disponibles:
 *   - Cantidad total de usuarios
 *   - Cantidad total de productos
 *   - Cantidad total de categorías
 *   - Cantidad total de subcategorías
 * 
 * Características:
 *   - Usa Promise.all() para hacer queries paralelas (mejor rendimiento)
 *   - Sirve datos para dashboards y reportes generales
 *   - Manejo de errores con código 500
 */

const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Subcategory = require('../models/Subcategory');

/**
 * GET: Obtener estadísticas generales del sistema
 * 
 * GET /api/statistics
 * Auth: Bearer token requerido
 * Roles: Todos los roles autenticados (admin, coordinador, auxiliar)
 * 
 * Descripción:
 *   Retorna conteo total de documentos en cada colección.
 *   Las consultas se ejecutan en paralelo para mejor rendimiento.
 *   No aplica filtro de activos (cuenta todos los registros).
 * 
 * Retorna:
 *   {
 *     "totalUsers": número de usuarios totales,
 *     "totalProducts": número de productos totales,
 *     "totalCategories": número de categorías totales,
 *     "totalSubcategories": número de subcategorías totales
 *   }
 * 
 * Códigos de respuesta:
 *   - 200: OK, estadísticas obtenidas
 *   - 500: Error de base de datos
 * 
 * Ejemplo de respuesta:
 *   {
 *     "totalUsers": 15,
 *     "totalProducts": 342,
 *     "totalCategories": 8,
 *     "totalSubcategories": 24
 *   }
 */
const getStatistics = async (req, res) => {
  try {
    // Ejecutar todas las queries en paralelo para mejor rendimiento
    const [totalUsers, totalProducts, totalCategories, totalSubcategories] = await Promise.all([
      User.countDocuments(),           // Contar usuarios
      Product.countDocuments(),        // Contar productos
      Category.countDocuments(),       // Contar categorías
      Subcategory.countDocuments()     // Contar subcategorías
    ]);

    // Retornar estadísticas
    res.json({
      totalUsers,
      totalProducts,
      totalCategories,
      totalSubcategories
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error al obtener estadísticas', 
      error: error.message 
    });
  }
};

module.exports = { getStatistics };