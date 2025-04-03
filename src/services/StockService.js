// src/services/StockService.js
import api from 'utils/api';

const StockService = {
  getStockGroup: async (params = {}) => {
    try {
      const response = await api.get(`/stockgroups/`, { params });

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  updateStockGroup: async (stockId, payload) => {
    try {
      const response = await api.put(`/stockgroups/${stockId}`, payload);

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  updateStockGroupMovement: async (movement) => {
    try {
      const response = await api.post(`/stock-movements`, movement);

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  createStockGroup: async (data) => {
    const response = await api.post('/stockgroups/', data);
    return response.data;
  },
};

export default StockService;
