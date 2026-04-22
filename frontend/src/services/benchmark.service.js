import api from './api';

export const benchmarkService = {
  getByHardware: async (hardwareId) => {
    return await api.get('/api/benchmarks', { params: { hardware_id: hardwareId } });
  },

  getAll: async () => {
    return await api.get('/api/benchmarks');
  },

  getCompare: async (modeloIa, metrica) => {
    return await api.get('/api/benchmarks/compare', { params: { modelo_ia: modeloIa, metrica } });
  },

  getModels: async () => {
    return await api.get('/api/benchmarks/models');
  },

  create: async (data) => {
    return await api.post('/api/benchmarks', data);
  },

  bulkCreate: async (hardwareId, rows) => {
    return await api.post('/api/benchmarks/bulk', { hardware_id: hardwareId, rows });
  },

  update: async (id, data) => {
    return await api.put(`/api/benchmarks/${id}`, data);
  },

  delete: async (id) => {
    return await api.delete(`/api/benchmarks/${id}`);
  },
};
