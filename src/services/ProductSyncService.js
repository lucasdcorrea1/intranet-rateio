// src/services/ProductSyncService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const ProductSyncService = {
  syncShopify: async () => {
    const response = await axios.get(`${API_BASE_URL}/api/products/sync`);
    return response.data;
  },

  downloadExcel: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/stock-groups/download`, {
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
      const response = await axios.post(`${API_BASE_URL}/stock-groups/upload`, formData, {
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
