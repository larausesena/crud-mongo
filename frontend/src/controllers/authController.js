import { apiFetch } from '../utils/authUtils';

const API_URL = 'http://localhost:3000/api/auth';

export const login = async (credentials) => {
  return apiFetch(`${API_URL}/signin`, {
    method: 'POST',
    body: credentials
  });
};

export const register = async (user) => {
  return apiFetch(`${API_URL}/signup`, {
    method: 'POST',
    body: user
  });
};
