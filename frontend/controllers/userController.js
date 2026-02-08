// Controlador para manejar peticiones al backend relacionadas con usuarios
const API_URL = 'http://localhost:3001/api/users'; // Ajusta el puerto si es necesario

export const getUsers = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Error al obtener usuarios');
  return response.json();
};

export const getUserById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) throw new Error('Error al obtener usuario');
  return response.json();
};

export const createUser = async (user) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user)
  });
  if (!response.ok) throw new Error('Error al crear usuario');
  return response.json();
};

export const updateUser = async (id, user) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user)
  });
  if (!response.ok) throw new Error('Error al actualizar usuario');
  return response.json();
};

export const deleteUser = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Error al eliminar usuario');
  return response.json();
};
