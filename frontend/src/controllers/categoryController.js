
import { apiFetch } from '../utils/authUtils';

const API_URL = 'http://localhost:3000/api/categories';

export const getCategories = async () => {
  return apiFetch(API_URL, { method: 'GET' });
};

export const getCategoryById = async (id) => {
  return apiFetch(`${API_URL}/${id}`, { method: 'GET' });
};

export const createCategory = async (category) => {
  return apiFetch(API_URL, {
    method: 'POST',
    body: category
  });
};

export const updateCategory = async (id, category) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'PUT',
    body: category
  });
};

export const deleteCategory = async (id) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
};
