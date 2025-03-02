// src/services/StockService.js
import api from 'utils/api';

const StockService = {
  getStockGroup: async () => {
    try {
      const response = await api.get(`/stockgroups/`);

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

  
};

export default StockService;
