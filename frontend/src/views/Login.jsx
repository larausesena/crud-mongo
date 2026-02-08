
import React, { useState } from 'react';
import { login } from '../controllers/authController';
import styles from './Login.module.css';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      // Enviar username y email igual para máxima compatibilidad
      const data = await login({
        username: form.username,
        email: form.username,
        password: form.password
      });
      setError(null);
      onLogin(data);
    } catch (err) {
      setError('Usuario o contraseña incorrectos');
    }
    setLoading(false);
  };

  return (
    <div className={styles['login-container']}>
      <div className="text-center mb-4">
        <img src="https://cdn-icons-png.flaticon.com/512/3064/3064197.png" alt="Login" width="64" height="64" style={{marginBottom: 10, opacity: 0.85}} />
        <div className={styles['login-title']}>Iniciar Sesión</div>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      <form className={styles['login-form']} onSubmit={handleSubmit} autoComplete="off">
        <div className="mb-3">
          <label className="form-label">Usuario</label>
          <input type="text" className="form-control" name="username" value={form.username} onChange={handleChange} required autoFocus />
        </div>
        <div className="mb-3">
          <label className="form-label">Contraseña</label>
          <input type="password" className="form-control" name="password" value={form.password} onChange={handleChange} required />
        </div>
        <button type="submit" className="btn btn-primary w-100" disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</button>
      </form>
    </div>
  );
}
