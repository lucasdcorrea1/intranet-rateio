// src/services/PurchaseOrderService.js
import api from 'utils/api';

const sanitizeUpdatePayload = (data) => {
  return {
    estimated_delivery: data.estimated_delivery,
    status: data.status,
    supplier_id: data.supplier_id,
    stock_group_id: data.stock_group_id,
    quantity_ordered: data.quantity_ordered
  };
};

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
      const payload = {
        ...orderData,
        status: 'pendente'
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
    try {
      const sanitizedData = sanitizeUpdatePayload(updateData);
      const response = await api.put(`/api/v1/purchase-orders/${id}`, sanitizedData);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar PurchaseOrder:', {
        error: error.response?.data || error.message,
        updateData
      });
      throw error;
    }
  },

  deletePurchaseOrder(id) {
    return api.delete(`/api/v1/purchase-orders/${id}`);
  },

  updateStatus: async (id, data) => {
    const payload = {
      status: data.status,
      delivery_date: data.delivery_date || null,
      notes: data.notes
    };
  
    const response = await api.put(`/api/v1/purchase-orders/${id}/status`, payload);
    return response.data;
  },

  getStatusHistory: async (id) => {
    try {
      const response = await api.get(`/api/v1/purchase-orders/${id}/status-history`);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar histórico de status:', error.response?.data || error.message);
      throw error;
    }
  }
};

export default PurchaseOrderService;
