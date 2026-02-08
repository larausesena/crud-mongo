import React, { useState } from 'react';
import { createCategory, updateCategory } from '../controllers/categoryController';
import Category from '../models/Category';

export default function CategoryForm({ category, onSuccess, onCancel }) {
  const [form, setForm] = useState(category ? { ...category } : new Category());
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (form._id) {
        await updateCategory(form._id, form);
      } else {
        await createCategory(form);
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
      <h2>{form._id ? 'Editar Categoría' : 'Crear Categoría'}</h2>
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
        <button type="submit" className="btn btn-success me-2" disabled={loading}>{form._id ? 'Actualizar' : 'Crear'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
      </form>
    </div>
  );
}
