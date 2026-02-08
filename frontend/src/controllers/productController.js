
import { apiFetch } from '../utils/authUtils';

const API_URL = 'http://localhost:3000/api/products';

export const getProducts = async () => {
  return apiFetch(API_URL, { method: 'GET' });
};

export const getProductById = async (id) => {
  return apiFetch(`${API_URL}/${id}`, { method: 'GET' });
};

export const createProduct = async (product) => {
  return apiFetch(API_URL, {
    method: 'POST',
    body: product
  });
};

export const updateProduct = async (id, product) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'PUT',
    body: product
  });
};

export const deleteProduct = async (id) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
};
