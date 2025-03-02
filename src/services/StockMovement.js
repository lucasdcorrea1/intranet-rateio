// src/services/StockMovement.js
import api from 'utils/api';

const StockMovement = {
  getStockMovements: async ({limit, offset, stockGroupId}) => {
    try {
      const response = await api.get(`/stock-movements`, {
        params: { limit, offset, stock_group_id: stockGroupId }
      });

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

export default StockMovement;
