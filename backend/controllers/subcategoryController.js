/**
 * ========================================
 *  CONTROLADOR DE SUBCATEGORÍAS
 * ========================================
 * 
 * Este módulo maneja todas las operaciones CRUD para subcategorías.
 * Las subcategorías son entidades hijas que pertenecen a una categoría.
 * Un producto puede relacionarse tanto con categoría como con subcategoría.
 * 
 * Estructura:
 *   Categoría (padre)
 *     └── Subcategoría (hija)
 *           └── Productos
 * 
 * Cuando se elimina una subcategoría, los productos asociados se desactivan
 * en cascada (soft delete). Con hard delete se eliminan permanentemente.
 * 
 * Operaciones:
 *   - createSubcategory(): Crear subcategoría con validación de categoría padre
 *   - getSubcategories(): Listar todas (solo activas por defecto)
 *   - getSubcategoryById(): Obtener una específica con su categoría poblada
 *   - updateSubcategory(): Actualizar datos y/o categoría padre
 *   - deleteSubcategory(): Soft delete (desactivar) o hard delete (eliminar)
 */

const Subcategory = require('../models/Subcategory');
const Category = require('../models/Category');

/**
 * CREATE: Crear una nueva subcategoría
 * 
 * POST /api/subcategories
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body requerido:
 *   - name (string): Nombre de la subcategoría
 *   - description (string): Descripción de la subcategoría
 *   - category (ObjectId): ID de la categoría padre (debe existir)
 * 
 * Validaciones:
 *   - Categoría padre debe existir en la BD
 *   - Nombre y descripción se limpian con trim()
 *   - Retorna 404 si categoría no existe
 * 
 * Retorna:
 *   - 201: Subcategoría creada
 *   - 404: Categoría padre no existe
 *   - 400: Validación fallida
 *   - 500: Error de servidor
 */
exports.createSubcategory = async (req, res) =>{
    try{
        const {name, description, category} = req.body;

        // Validar que la categoría padre existe
        const parentCategory = await Category.findById(category);
        if(!parentCategory){
            return res.status(404).json({
                success: false,
                message: 'la categoria no existe',
            });
        }

        // Crear nueva subcategoría
        const newSubcategory = new Subcategory({
            name: name.trim(),
            description: description.trim(),
            category
        });

        await newSubcategory.save();

        res.status(201).json({
            success: true,
            message: 'Subcategoria creada exitosamente',
            data: newSubcategory
        });

    } catch (error) {
        console.error('Error al crear la subcategoria', error);
        if (error.message.includes('duplicate Key') || error.message.includes('Ya existe')){
            return res.status(400).json({
                success: false,
                message: 'ya existe una subcategoria con ese nombre'
            });
        }

        res.status(500).json({
            success: false,
            message: error.message || 'Error al crear subcategoria'
        });

    }
};

/**
 * READ: Obtener listado de subcategorías
 * 
 * GET /api/subcategories
 * Query params:
 *   - includeInactive=true : Incluir desactivadas (default: false)
 * 
 * Comportamiento:
 *   - Por defecto solo retorna subcategorías activas
 *   - Con includeInactive=true retorna todas
 *   - Popula información de la categoría padre (solo nombre)
 *   - Ordenamiento: Por creación, más nuevas primero
 * 
 * Retorna:
 *   - 200: Array de subcategorías con categoría poblada
 *   - 500: Error de base de datos
 */
exports.getSubcategories = async (req, res) => {
    try{
        // Por defecto, solo mostrar subcategorías activas
        const includeInactive = req.query.includeInactive === 'true';
        const activeFilter = includeInactive ? {} : { active: { $ne: false } };

        const subcategories = await Subcategory.find(activeFilter).populate('category', 'name');
        res.status(200).json({
            success: true,
            data: subcategories
        });

    } catch (error){
        console.error('Error al obtener subcategorias ', error);
        res.status(500).json({
            success: false,
            message:'Error al obtener subcategorias'
        });
    }
};

/**
 * READ: Obtener una subcategoría específica por ID
 * 
 * GET /api/subcategories/:id
 * 
 * Retorna:
 *   - Subcategoría con su categoría padre poblada
 *   - Todos los campos incluyendo metadata (fechas, estado activo)
 * 
 * Respuestas:
 *   - 200: Subcategoría encontrada
 *   - 404: No existe
 *   - 500: Error de servidor
 */
exports.getSubcategoryById = async (req, res) => {
    try{
        const subcategory = await Subcategory.findById(req.params.id).populate('category', 'name');
        
        if(!subcategory) {
            return res.status(404).json({
                success: false,
                message: 'Subcategoria no encontrada'
            });

        }
        res.status(200).json({
            success: true,
            data: subcategory
        });
    } catch (error) {
        console.error('Error al obtener subcategorias por id: ', error);
        res.status(500).json({
            success: false,
            message:'Error al obtener subcategorias por id'
        });
    }
};

/**
 * UPDATE: Actualizar una subcategoría
 * 
 * PUT /api/subcategories/:id
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body (todos opcionales):
 *   - name: Nuevo nombre
 *   - description: Nueva descripción
 *   - category: Nuevo ID de categoría padre
 * 
 * Validaciones:
 *   - Si se cambia categoría, verifica que exista
 *   - Solo actualiza campos enviados (no sobrescribe con undefined)
 *   - Retorna 404 si subcategoría no existe
 *   - Retorna 404 si nueva categoría no existe
 * 
 * Retorna:
 *   - 200: Subcategoría actualizada
 *   - 404: Subcategoría o categoría no encontrada
 *   - 500: Error de servidor
 */
exports.updateSubcategory = async (req, res) => {
    try{
        const {name, description, category} = req.body;

        // Verificar si cambia la categoría padre
        if(category){
            const parentCategory = await Category.findById(category);
            if(!parentCategory){
                return res.status(404).json({
                    success: false,
                    message: 'La categoria no existe'
                });
            }
        }

        // Construir objeto de actualización solo con campos enviados
        const updateSubcategory = await Subcategory.findByIdAndUpdate(req.params.id,
                {
                    name: name ? name.trim() : undefined,
                    description: description ? description.trim() : undefined,
                    category    
                },
                {new: true, runValidators: true}
            );

        if(!updateSubcategory){
            return res.status(404).json({
                success: false,
                message: 'Subcategoria no encontrada'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Subcategoria actualizada',
            data: updateSubcategory
        });

    } catch (error) {
        console.error('Error al actualizar la subcategoria', error);
        res.status(500).json({
            success: false,
            message:'Error al actualizar la subcategoria'
        });
    }
};

/**
 * DELETE: Eliminar o desactivar una subcategoría
 * 
 * DELETE /api/subcategories/:id
 * Auth: Bearer token requerido
 * Roles: admin
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente
 *   - Default: Soft delete (desactivar)
 * 
 * SOFT DELETE (default):
 *   - Marca subcategoría como inactiva (active: false)
 *   - Desactiva en cascada todos los productos asociados
 *   - Retorna cantidad de productos desactivados
 *   - DATOS RECUPERABLES
 * 
 * HARD DELETE (hardDelete=true):
 *   - Elimina permanentemente la subcategoría de la BD
 *   - Elimina permanentemente todos los productos asociados
 *   - NO SE PUEDE RECUPERAR
 * 
 * Retorna:
 *   - 200: Deletión/desactivación completada
 *   - 404: Subcategoría no encontrada
 *   - 500: Error de servidor
 */
exports.deleteSubcategory = async (req, res) => {
    try{
        const Product = require('../models/Product');
        const isHardDelete = req.query.hardDelete === 'true';

        // Verificar que la subcategoría existe
        const subcategory = await Subcategory.findById(req.params.id);
        if(!subcategory){
            return res.status(404).json({
                success: false,
                message: 'Subcategoria no encontrada'
            });
        }

        if (isHardDelete) {
            // ===== HARD DELETE: Eliminar permanentemente de la BD =====
            // Paso 1: Eliminar todos los productos de esta subcategoría
            await Product.deleteMany({ subcategory: req.params.id });
            
            // Paso 2: Eliminar la subcategoría
            await Subcategory.findByIdAndDelete(req.params.id);

            return res.status(200).json({
                success: true,
                message: 'Subcategoría eliminada permanentemente (y sus productos)',
                data: {
                    subcategory: subcategory
                }
            });
        } else {
            // ===== SOFT DELETE: Solo marcar como inactivo =====
            subcategory.active = false;
            await subcategory.save();

            // Desactivar todos los productos asociados en cascada
            const products = await Product.updateMany(
                { subcategory: req.params.id },
                { active: false }
            );

            return res.status(200).json({
                success: true,
                message: 'Subcategoría desactivada exitosamente (y sus productos asociados)',
                data: {
                    subcategory: subcategory,
                    productsDeactivated: products.modifiedCount
                }
            });
        }
    } catch (error) {
        console.error('Error al desactivar la subcategoria', error);
        res.status(500).json({
            success: false,
            message:'Error al desactivar la subcategoria',
            error: error.message
        });
    }
};