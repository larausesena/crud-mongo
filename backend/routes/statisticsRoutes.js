/**
 * ========================================
 *  RUTAS DE ESTADÍSTICAS
 * ========================================
 * 
 * Define endpoint para obtener estadísticas generales del sistema.
 * Proporciona conteos de entidades para dashboards y reportes.
 * 
 * Endpoints:
 *   - GET /api/statistics : Obtener estadísticas del sistema
 * 
 * Información retornada:
 *   - Cantidad total de usuarios
 *   - Cantidad total de productos
 *   - Cantidad total de categorías
 *   - Cantidad total de subcategorías
 */

const express = require('express');
const router = express.Router();
const { getStatistics } = require('../controllers/statisticsController');

/**
 * GET /api/statistics
 * Obtener estadísticas generales del sistema
 * 
 * Autenticación: Requerida (Bearer token)
 * Roles permitidos: Todos (admin, coordinador, auxiliar)
 * 
 * Description:
 *   Retorna conteo total de documentos en cada colección.
 *   Usado para dashboards y reportes generales.
 *   Las queries se ejecutan en paralelo para mejor rendimiento.
 * 
 * Respuesta (200 OK):
 *   {
 *     "totalUsers": número,
 *     "totalProducts": número,
 *     "totalCategories": número,
 *     "totalSubcategories": número
 *   }
 * 
 * Códigos de respuesta:
 *   - 200: OK, estadísticas obtenidas
 *   - 500: Error de base de datos
 * 
 * Ejemplo:
 *   GET /api/statistics
 *   
 *   Response:
 *   {
 *     "totalUsers": 12,
 *     "totalProducts": 245,
 *     "totalCategories": 5,
 *     "totalSubcategories": 18
 *   }
 */
router.get('/', getStatistics);

module.exports = router;
