import React, { useEffect, useState } from 'react';
import { getCategories, deleteCategory } from '../controllers/categoryController';
import Category from '../models/Category';

export default function CategoryList({ onEdit }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await getCategories();
      setCategories(data.map(c => new Category(c)));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('¿Seguro que deseas eliminar esta categoría?')) {
      await deleteCategory(id);
      fetchCategories();
    }
  };

  if (loading) return <div>Cargando categorías...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container mt-4">
      <h2>Lista de Categorías</h2>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(category => (
            <tr key={category._id}>
              <td>{category.name}</td>
              <td>{category.description}</td>
              <td>
                <button className="btn btn-primary btn-sm me-2" onClick={() => onEdit(category)}>Editar</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(category._id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
