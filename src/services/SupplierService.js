// src/services/SupplierService.js
import api from 'utils/api';

const SupplierService = {
  createSupplier: async (supplierData) => {
    const response = await api.post('/suppliers', supplierData);
    return response.data;
  },

  getSuppliers: async ({ 
    page = 1, 
    limit = 10, 
    search 
  } = {}) => {
    const response = await api.get('/suppliers', {
      params: {
        page,
        limit,
        search
      }
    });
    return response.data;
  },

  getSupplier: async (id) => {
    const response = await api.get(`/suppliers/${id}`);
    return response.data;
  },

  updateSupplier: async (id, updateData) => {
    const response = await api.put(`/suppliers/${id}`, updateData);
    return response.data;
  },

  deleteSupplier: async (id) => {
    const response = await api.delete(`/suppliers/${id}`);
    return response.data;
  },

  searchSuppliers: async (query) => {
    const response = await api.get('/suppliers/search', {
      params: { q: query }
    });
    return response.data;
  }
};

export default SupplierService;