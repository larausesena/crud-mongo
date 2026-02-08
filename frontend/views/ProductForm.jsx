import React, { useState } from 'react';
import { createProduct, updateProduct } from '../controllers/productController';
import Product from '../models/Product';

export default function ProductForm({ product, onSuccess, onCancel }) {
  const [form, setForm] = useState(product ? { ...product } : new Product());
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
        await updateProduct(form._id, form);
      } else {
        await createProduct(form);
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
      <h2>{form._id ? 'Editar Producto' : 'Crear Producto'}</h2>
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
          <label className="form-label">Precio</label>
          <input type="number" className="form-control" name="price" value={form.price} onChange={handleChange} required min="0" />
        </div>
        <div className="mb-3">
          <label className="form-label">Stock</label>
          <input type="number" className="form-control" name="stock" value={form.stock} onChange={handleChange} required min="0" />
        </div>
        <button type="submit" className="btn btn-success me-2" disabled={loading}>{form._id ? 'Actualizar' : 'Crear'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
      </form>
    </div>
  );
}
