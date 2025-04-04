// src/services/PurchaseOrderService.js
import api from 'utils/api';

const PurchaseOrderService = {
  async getPurchaseOrders({ page = 1, limit = 10, status, supplierId }) {
    try {
      const params = {
        page,
        limit,
        ...(status && { status }),
        ...(supplierId && { supplier_id: supplierId })
      };

      const response = await api.get('/api/v1/purchase-orders', { params });
      
      // Verificação da estrutura de resposta
      if (!Array.isArray(response.data)) {
        throw new Error('Formato de resposta inesperado');
      }
      
      return {
        data: response.data,
        pagination: {
          total: response.headers['x-total-count'] || response.data.length,
          page,
          limit
        }
      };
    } catch (error) {
      console.error('Erro no PurchaseOrderService:', {
        error: error.response?.data || error.message,
        params
      });
      throw error;
    }
  },

  createPurchaseOrder: async (orderData) => {
    try {
      // Garante que o status seja sempre 'pendente'
      const payload = {
        ...orderData,
        status: 'pendente' // Forçando o status
      };
      
      const response = await api.post('/api/v1/purchase-orders', payload);
      return response.data;
    } catch (error) {
      console.error('Erro detalhado:', error.response?.data);
      throw error;
    }
  },

  getPurchaseOrders: async ({ 
    page = 1, 
    limit = 10, 
    status, 
    supplierId, 
    stockGroupId 
  } = {}) => {
    const response = await api.get('/api/v1/purchase-orders', {
      params: {
        page,
        limit,
        status,
        supplier_id: supplierId,
        stock_group_id: stockGroupId
      }
    });
    return response.data;
  },

  getPurchaseOrder: async (id) => {
    const response = await api.get(`/api/v1/purchase-orders/${id}`);
    return response.data;
  },

  updatePurchaseOrder: async (id, updateData) => {
    const response = await api.put(`/api/v1/purchase-orders/${id}`, updateData);
    return response.data;
  },

  deletePurchaseOrder: async (id) => {
    const response = await api.delete(`/api/v1/purchase-orders/${id}`);
    return response.data;
  },

  updateStatus: async (id, newStatus) => {
    const response = await api.patch(`/api/v1/purchase-orders/${id}/status`, { status: newStatus });
    return response.data;
  }
};

export default PurchaseOrderService;