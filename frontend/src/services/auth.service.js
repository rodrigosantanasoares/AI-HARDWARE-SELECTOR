import api from './api';

export const authService = {
  login: async (email, senha) => {
    return await api.post('/api/auth/login', { email, senha });
  },

  verify: async () => {
    return await api.get('/api/auth/verify');
  },

  register: async (email, senha, nome, role = 'user') => {
    return await api.post('/api/auth/register', { email, senha, nome, role });
  },

  createFirstAdmin: async (email, senha, nome) => {
    return await api.post('/api/auth/first-admin', { email, senha, nome });
  }
};