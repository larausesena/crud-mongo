
import { apiFetch } from '../utils/authUtils';

const API_URL = 'http://localhost:3000/api/users';

export const getUsers = async () => {
  return apiFetch(API_URL, { method: 'GET' });
};

export const getUserById = async (id) => {
  return apiFetch(`${API_URL}/${id}`, { method: 'GET' });
};

export const createUser = async (user) => {
  return apiFetch(API_URL, {
    method: 'POST',
    body: user
  });
};

export const updateUser = async (id, user) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'PUT',
    body: user
  });
};

export const deleteUser = async (id) => {
  return apiFetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
};
