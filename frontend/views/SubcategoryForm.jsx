import React, { useEffect, useState } from 'react';
import { createSubcategory, updateSubcategory } from '../controllers/subcategoryController';
import { getCategories } from '../controllers/categoryController';
import Subcategory from '../models/Subcategory';

export default function SubcategoryForm({ subcategory, onSuccess, onCancel }) {
  const [form, setForm] = useState(subcategory ? { ...subcategory } : new Subcategory());
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (form._id) {
        await updateSubcategory(form._id, form);
      } else {
        await createSubcategory(form);
      }
      setError(null);
      onSuccess();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="container mt-4">
      <h2>{form._id ? 'Editar Subcategoría' : 'Crear Subcategoría'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Nombre</label>
          <input type="text" className="form-control" name="name" value={form.name} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Descripción</label>
          <input type="text" className="form-control" name="description" value={form.description} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Categoría</label>
          <select className="form-select" name="category" value={form.category} onChange={handleChange} required>
            <option value="">Seleccione una categoría</option>
            {categories.map(cat => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-success me-2" disabled={loading}>{form._id ? 'Actualizar' : 'Crear'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
      </form>
    </div>
  );
}
