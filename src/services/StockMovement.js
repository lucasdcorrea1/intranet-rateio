// src/services/StockMovement.js
import api from 'utils/api';

const API_BASE_URL = 'http://localhost:8080';

const StockMovement = {
  getStockMovements: async (limit, offSet, stock_group_id) => {
    try {
      console.log('Buscando stockgroups');
      const response = await api.get(`${API_BASE_URL}/stock-movements`, {
        params: { limit, offSet, stock_group_id }
      });

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  updateStockGroupMovement: async (movement) => {
    try {
      const response = await api.post(`${API_BASE_URL}/stock-movements`, movement);

      return response.data;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  
};

export default StockMovement;
