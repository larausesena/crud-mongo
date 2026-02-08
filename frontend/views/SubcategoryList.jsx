import React, { useEffect, useState } from 'react';
import { getSubcategories, deleteSubcategory } from '../controllers/subcategoryController';
import Subcategory from '../models/Subcategory';
import { getCategories } from '../controllers/categoryController';

export default function SubcategoryList({ onEdit }) {
  const [subcategories, setSubcategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [subcatData, catData] = await Promise.all([
        getSubcategories(),
        getCategories()
      ]);
      setSubcategories(subcatData.map(s => new Subcategory(s)));
      setCategories(catData);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('¿Seguro que deseas eliminar esta subcategoría?')) {
      await deleteSubcategory(id);
      fetchAll();
    }
  };

  const getCategoryName = (id) => {
    const cat = categories.find(c => c._id === id);
    return cat ? cat.name : '';
  };

  if (loading) return <div>Cargando subcategorías...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container mt-4">
      <h2>Lista de Subcategorías</h2>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Categoría</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {subcategories.map(subcategory => (
            <tr key={subcategory._id}>
              <td>{subcategory.name}</td>
              <td>{subcategory.description}</td>
              <td>{getCategoryName(subcategory.category)}</td>
              <td>
                <button className="btn btn-primary btn-sm me-2" onClick={() => onEdit(subcategory)}>Editar</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(subcategory._id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
