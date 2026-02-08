import React, { useState } from 'react';
import { register } from '../controllers/authController';

export default function Register({ onRegister }) {
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'auxiliar' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      setError(null);
      setSuccess(true);
      onRegister && onRegister();
    } catch (err) {
      setError('Error al registrar usuario');
    }
    setLoading(false);
  };

  return (
    <div className="container mt-4" style={{maxWidth: 400}}>
      <h2>Registro</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">Registro exitoso. Ahora puedes iniciar sesión.</div>}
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
          <input type="password" className="form-control" name="password" value={form.password} onChange={handleChange} required minLength={6} />
        </div>
        <div className="mb-3">
          <label className="form-label">Rol</label>
          <select className="form-select" name="role" value={form.role} onChange={handleChange} required>
            <option value="auxiliar">Auxiliar</option>
            <option value="coordinador">Coordinador</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" className="btn btn-success w-100" disabled={loading}>Registrarse</button>
      </form>
    </div>
  );
}
