// Controlador para manejar peticiones al backend relacionadas con categorías
const API_URL = 'http://localhost:3001/api/categories'; // Ajusta el puerto si es necesario

export const getCategories = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Error al obtener categorías');
  return response.json();
};

export const getCategoryById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) throw new Error('Error al obtener categoría');
  return response.json();
};

export const createCategory = async (category) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(category)
  });
  if (!response.ok) throw new Error('Error al crear categoría');
  return response.json();
};

export const updateCategory = async (id, category) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(category)
  });
  if (!response.ok) throw new Error('Error al actualizar categoría');
  return response.json();
};

export const deleteCategory = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Error al eliminar categoría');
  return response.json();
};
