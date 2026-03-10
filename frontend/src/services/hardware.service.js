import api from './api';

export const hardwareService = {
  getAll: async () => {
    return await api.get('/api/hardware');
  },

  getById: async (id) => {
    return await api.get(`/api/hardware/${id}`);
  },

  search: async (filters) => {
    return await api.get('/api/hardware/search', { params: filters });
  },

  getStats: async () => {
    return await api.get('/api/hardware/stats');
  },

  create: async (hardwareData, imageFile) => {
    const formData = new FormData();
    
    Object.keys(hardwareData).forEach(key => {
      if (hardwareData[key] !== null && hardwareData[key] !== undefined) {
        if (typeof hardwareData[key] === 'object') {
          formData.append(key, JSON.stringify(hardwareData[key]));
        } else {
          formData.append(key, hardwareData[key]);
        }
      }
    });
    
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    return await api.post('/api/hardware', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  update: async (id, hardwareData, imageFile) => {
    const formData = new FormData();
    
    Object.keys(hardwareData).forEach(key => {
      if (hardwareData[key] !== null && hardwareData[key] !== undefined) {
        if (typeof hardwareData[key] === 'object') {
          formData.append(key, JSON.stringify(hardwareData[key]));
        } else {
          formData.append(key, hardwareData[key]);
        }
      }
    });
    
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    return await api.put(`/api/hardware/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  delete: async (id) => {
    return await api.delete(`/api/hardware/${id}`);
  },

  getImageUrl: (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
    return `${baseUrl}${imageUrl}`;
  }
};