// Controlador para autenticación de usuario
const API_URL = 'http://localhost:3001/api/auth'; // Ajusta el puerto si es necesario

export const login = async (credentials) => {
  const response = await fetch(`${API_URL}/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  if (!response.ok) throw new Error('Error al iniciar sesión');
  return response.json();
};

export const register = async (user) => {
  const response = await fetch(`${API_URL}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user)
  });
  if (!response.ok) throw new Error('Error al registrar usuario');
  return response.json();
};
