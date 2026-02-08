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
    getCategories().then(response => {
      const arr = Array.isArray(response) ? response : response.data;
      setCategories(arr);
    });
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
    <div className="d-flex justify-content-center align-items-center" style={{minHeight:'70vh'}}>
      <div className="card shadow p-4" style={{maxWidth:480, width:'100%', borderTop:'5px solid #fd7e14'}}>
        <h3 className="mb-4 text-center" style={{fontWeight:700, color:'#fd7e14'}}>
          {form._id ? 'Editar Subcategoría' : 'Crear Subcategoría'}
        </h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Nombre</label>
            <input type="text" className="form-control" name="name" value={form.name} onChange={handleChange} required autoFocus />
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
          <div className="d-flex justify-content-end mt-4 gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={loading}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : (form._id ? 'Actualizar' : 'Crear')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
