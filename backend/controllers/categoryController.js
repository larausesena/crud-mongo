/**
 * ========================================
 *  CONTROLADOR DE CATEGORÍAS
 * ========================================
 * 
 * Este módulo maneja todas las operaciones CRUD (Crear, Leer, Actualizar, Eliminar)
 * relacionadas con las categorías de productos.
 * 
 * Las categorías son entidades padre que pueden contener subcategorías,
 * y los productos se relacionan con ambas. Cuando se elimina una categoría,
 * existe lógica en cascada para desactivar subcategorías y productos asociados.
 * 
 * Operaciones:
 *   - createCategory(): Crear nueva categoría con validación de duplicados
 *   - getCategories(): Listar todas las categorías (solo activas por defecto)
 *   - getCategoryById(): Obtener una categoría específica por ID
 *   - updateCategory(): Actualizar nombre/descripción de una categoría
 *   - deleteCategory(): Soft delete (desactivar) o hard delete (eliminar permanentemente)
 * 
 * Características:
 *   - Validación de campos (nombre no vacío, descripción obligatoria)
 *   - Prevención de duplicados (nombres únicos)
 *   - Filtrado de categorías activas/inactivas con query parameter
 *   - Soft delete con cascada a subcategorías y productos
 *   - Hard delete con eliminación permanente de datos relacionados
 *   - Respuestas en formato JSON estándar (success, message, data)
 */

const Category = require('../models/Category');

/**
 * CREATE: Crear una nueva categoría
 * 
 * POST /api/categories
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body requerido:
 *   - name (string): Nombre de la categoría (único, no vacío)
 *   - description (string): Descripción de la categoría
 * 
 * Validaciones:
 *   - Nombre no puede ser vacío tras trim()
 *   - Descripción obligatoria
 *   - No pueden existir dos categorías con el mismo nombre (índice único)
 *   - Retorna error 400 si nombre duplicado
 * 
 * Retorna:
 *   - 201: Categoría creada con _id generado por MongoDB
 *   - 400: Validación fallida o nombre duplicado
 *   - 500: Error de base de datos
 */
exports.createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        // Validación de los campos de entrada
        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'El nombre es obligatorio y debe ser texto válido'
            });
        }

        if (!description || typeof description !== 'string' || !description.trim()) {
            return res.status(400).json({
                success: false,
                message: 'La descripción es obligatoria y debe ser texto válido'
            });
        }

        // Limpiar espacios en blanco al inicio y final
        const trimmedName = name.trim();
        const trimmedDesc = description.trim();

        // Verificar si ya existe una categoría con el mismo nombre (evitar duplicados)
        const existingCategory = await Category.findOne({ name: trimmedName });
        if (existingCategory) {
            return res.status(400).json({
                success: false,
                message: 'Ya hay una categoría con ese nombre'
            });
        }

        // Crear nueva categoría en la BD
        const newCategory = new Category({
            name: trimmedName,
            description: trimmedDesc
        });

        await newCategory.save();

        res.status(201).json({
            success: true,
            message: 'Categoría creada exitosamente',
            data: newCategory
        });

    } catch (error) {
        console.error('Error en createCategory:', error);
        // Manejo de error de índice único (MongoDB código 11000)
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Ya existe una categoría con ese nombre'
            });
        }

        // Error genérico de servidor
        res.status(500).json({
            success: false,
            message: 'Error al crear la categoría',
            error: error.message
        });
    }
};

/**
 * READ: Obtener listado de categorías
 * 
 * GET /api/categories
 * Query params (opcionales):
 *   - includeInactive=true : Incluir categorías desactivadas (default: false)
 * 
 * Por defecto retorna solo categorías activas (active !== false).
 * Con includeInactive=true retorna todas las categorías incluyendo desactivadas.
 * 
 * Ordenamiento: Descendente por fecha de creación (más nuevas primero)
 * 
 * Retorna:
 *   - 200: Array de categorías
 *   - 500: Error de base de datos
 */
exports.getCategories = async (req, res) => {
    try {
        // Por defecto, solo mostrar categorías activas
        // includeInactive=true permite ver desactivadas (soft delete)
        const includeInactive = req.query.includeInactive === 'true';
        const activeFilter = includeInactive ? {} : { active: { $ne: false } };

        const categories = await Category.find(activeFilter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Error en getCategories:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener categorías',
            error: error.message
        });
    }
};

/**
 * READ: Obtener una categoría específica por ID
 * 
 * GET /api/categories/:id
 * 
 * Retorna los datos completos de una categoría incluyendo metadata
 * (fechas de creación/actualización, estado activo, etc)
 * 
 * Retorna:
 *   - 200: Objeto de categoría
 *   - 404: Categoría no encontrada
 *   - 500: Error de base de datos
 */
exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        res.status(200).json({
            success: true,
            data: category
        });

    } catch (error) {
        console.error('Error en getCategoryById:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener la categoría',
            error: error.message
        });
    }
};

/**
 * UPDATE: Actualizar una categoría existente
 * 
 * PUT /api/categories/:id
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body:
 *   - name (opcional): Nuevo nombre de la categoría
 *   - description (opcional): Nueva descripción
 * 
 * Solo actualiza los campos que se envían en el request.
 * 
 * Validaciones:
 *   - Si se actualiza nombre, verifica que no exista otro con ese nombre
 *   - Evita que dos categorías tengan el mismo nombre (excepto la misma)
 *   - Usa $ne en query para asegurar que no choque consigo mismo
 * 
 * Retorna:
 *   - 200: Categoría actualizada
 *   - 400: Nombre duplicado
 *   - 404: Categoría no encontrada
 *   - 500: Error de base de datos
 */
exports.updateCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        const updateData = {};

        // Solo actualizar campos que fueron enviados
        if (name) {
            updateData.name = name.trim();

            // Verificar si el nuevo nombre ya existe en otra categoría
            const existing = await Category.findOne({
                name: updateData.name,
                _id: { $ne: req.params.id } // Asegurar que no sea el mismo ID
            });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: 'Este nombre ya existe'
                });
            }
        }

        if (description) {
            updateData.description = description.trim();
        }

        // Actualizar la categoría en la base de datos
        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Categoría actualizada exitosamente',
            data: updatedCategory
        });

    } catch (error) {
        console.error('Error en updateCategory:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar la categoría',
            error: error.message
        });
    }
};

/**
 * DELETE: Eliminar o desactivar una categoría
 * 
 * DELETE /api/categories/:id
 * Auth: Bearer token requerido
 * Roles: admin
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente de la BD
 *   - Default: Soft delete (solo desactivar)
 * 
 * SOFT DELETE (default):
 *   - Marca la categoría como inactiva (active: false)
 *   - Desactiva en cascada todas sus subcategorías
 *   - Desactiva en cascada todos los productos relacionados
 *   - Retorna cantidad de registros afectados
 * 
 * HARD DELETE (hardDelete=true):
 *   - Elimina permanentemente la categoría de la BD
 *   - Elimina permanentemente todos los productos de esa categoría
 *   - Elimina permanentemente todas las subcategorías
 *   - Elimina permanentemente todos los productos de esas subcategorías
 *   - NO SE PUEDE RECUPERAR
 * 
 * Retorna:
 *   - 200: Categoría eliminada/desactivada
 *   - 404: Categoría no encontrada
 *   - 500: Error de base de datos
 */
exports.deleteCategory = async (req, res) => {
    try {
        const Subcategory = require('../models/Subcategory');
        const Product = require('../models/Product');
        const isHardDelete = req.query.hardDelete === 'true';

        // Buscar la categoría a eliminar
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        if (isHardDelete) {
            // ===== HARD DELETE: Eliminar permanentemente de la BD =====
            // Paso 1: Obtener IDs de todas las subcategorías de esta categoría
            const subIds = (await Subcategory.find({ category: req.params.id })).map(s => s._id);
            
            // Paso 2: Eliminar todos los productos de esta categoría
            await Product.deleteMany({ category: req.params.id });
            
            // Paso 3: Eliminar todos los productos de las subcategorías de esta categoría
            await Product.deleteMany({ subcategory: { $in: subIds } });
            
            // Paso 4: Eliminar todas las subcategorías de esta categoría
            await Subcategory.deleteMany({ category: req.params.id });
            
            // Paso 5: Eliminar la categoría misma
            await Category.findByIdAndDelete(req.params.id);

            res.status(200).json({
                success: true,
                message: 'Categoría eliminada permanentemente (y sus subcategorías y productos)',
                data: {
                    category: category
                }
            });
        } else {
            // ===== SOFT DELETE: Solo marcar como inactivo (con cascada) =====
            category.active = false;
            await category.save();

            // Desactivar todas las subcategorías asociadas a esta categoría
            const subcategories = await Subcategory.updateMany(
                { category: req.params.id },
                { active: false }
            );

            // Desactivar todos los productos relacionados (por categoría o subcategoría)
            const products = await Product.updateMany(
                { category: req.params.id },
                { active: false }
            );

            res.status(200).json({
                success: true,
                message: 'Categoría desactivada exitosamente (y sus subcategorías y productos asociados)',
                data: {
                    category: category,
                    subcategoriesDeactivated: subcategories.modifiedCount,
                    productsDeactivated: products.modifiedCount
                }
            });
        }

    } catch (error) {
        console.error('Error en deleteCategory:', error);
        res.status(500).json({
            success: false,
            message: 'Error al desactivar la categoría',
            error: error.message
        });
    }
};
