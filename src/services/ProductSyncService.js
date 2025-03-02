// src/services/ProductSyncService.js

import api from 'utils/api';

const ProductSyncService = {
  syncShopify: async () => {
    const response = await api.get(`/api/products/sync`);
    return response.data;
  },

  downloadExcel: async () => {
    try {
      const response = await api.get(`/stock-groups/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { 
        type: response.headers['content-type'] 
      }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'stock_groups.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      return true;
    } catch (error) {
      console.error('Erro no download da planilha:', error);
      throw error;
    }
  },

  uploadCSV: async (csvFile) => {
    try {
      const formData = new FormData();
      formData.append('file', csvFile);
      const response = await api.post(`/stock-groups/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erro no upload do CSV:', error);
      throw error;
    }
  },
};

export default ProductSyncService;
