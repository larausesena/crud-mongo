// Controlador para manejar peticiones al backend relacionadas con subcategorías
const API_URL = 'http://localhost:3001/api/subcategories'; // Ajusta el puerto si es necesario

export const getSubcategories = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Error al obtener subcategorías');
  return response.json();
};

export const getSubcategoryById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) throw new Error('Error al obtener subcategoría');
  return response.json();
};

export const createSubcategory = async (subcategory) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subcategory)
  });
  if (!response.ok) throw new Error('Error al crear subcategoría');
  return response.json();
};

export const updateSubcategory = async (id, subcategory) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subcategory)
  });
  if (!response.ok) throw new Error('Error al actualizar subcategoría');
  return response.json();
};

export const deleteSubcategory = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Error al eliminar subcategoría');
  return response.json();
};
