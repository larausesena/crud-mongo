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
    <div className="d-flex justify-content-center align-items-center" style={{minHeight:'70vh'}}>
      <div className="card shadow p-4" style={{maxWidth:480, width:'100%', borderTop:'5px solid #20c997'}}>
        <h3 className="mb-4 text-center" style={{fontWeight:700, color:'#20c997'}}>
          {form._id ? 'Editar Usuario' : 'Crear Usuario'}
        </h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Usuario</label>
            <input type="text" className="form-control" name="username" value={form.username} onChange={handleChange} required autoFocus />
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
