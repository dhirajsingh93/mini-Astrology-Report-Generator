import api from './api';

export const registerUser = async ({ name, email, password, confirmPassword }) => {
  const { data } = await api.post('/auth/register', {
    name,
    email,
    password,
    confirmPassword,
  });
  return data;
};

export const loginUser = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', {
    email,
    password,
  });
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const logoutUser = async () => {
  const { data } = await api.post('/auth/logout');
  return data;
};
