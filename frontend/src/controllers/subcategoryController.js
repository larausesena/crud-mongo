
import { apiFetch } from '../utils/authUtils';

const API_URL = 'http://localhost:3000/api/subcategories';

export const getSubcategories = async () => {
  return apiFetch(API_URL, { method: 'GET' });
};

export const getSubcategoryById = async (id) => {
  return apiFetch(`${API_URL}/${id}`, { method: 'GET' });
};

export const createSubcategory = async (subcategory) => {
  return apiFetch(API_URL, {
    method: 'POST',
    body: subcategory
  });
};

export const updateSubcategory = async (id, subcategory) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'PUT',
    body: subcategory
  });
};

export const deleteSubcategory = async (id) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
};
