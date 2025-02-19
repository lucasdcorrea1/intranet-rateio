// src/services/ProductSyncService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const ProductSyncService = {
  syncShopify: async () => {
    // GET request para sincronizar com a Shopify
    const response = await axios.get(`${API_BASE_URL}/api/products/sync`);
    return response.data;
  },
  uploadCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    // POST request para upload de CSV
    const response = await axios.post(`${API_BASE_URL}/sync-products/csv`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};

export default ProductSyncService;
