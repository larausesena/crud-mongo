import React, { useState } from 'react';
import { createUser, updateUser } from '../controllers/userController';
import User from '../models/User';

export default function UserForm({ user, onSuccess, onCancel }) {
  const [form, setForm] = useState(user ? { ...user, password: '' } : new User());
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
        await updateUser(form._id, form);
      } else {
        await createUser(form);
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
      <h2>{form._id ? 'Editar Usuario' : 'Crear Usuario'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Usuario</label>
          <input type="text" className="form-control" name="username" value={form.username} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Contraseña</label>
          <input type="password" className="form-control" name="password" value={form.password} onChange={handleChange} required={!form._id} minLength={6} />
        </div>
        <div className="mb-3">
          <label className="form-label">Rol</label>
          <select className="form-select" name="role" value={form.role} onChange={handleChange} required>
            <option value="auxiliar">Auxiliar</option>
            <option value="coordinador">Coordinador</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" className="btn btn-success me-2" disabled={loading}>{form._id ? 'Actualizar' : 'Crear'}</button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
      </form>
    </div>
  );
}
