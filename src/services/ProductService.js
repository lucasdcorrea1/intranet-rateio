// src/services/ProductService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const ProductService = {
  getProducts: async (
    search,
    filterCategory,
    filtercolor,
    filterSize,
    stockOperator,
    stockValue,
    page,
    limit,
    filtro) => {
      console.log('Buscando produtos');
    const response = await axios.get(`${API_BASE_URL}/products`,
      {
        params: {
          search,
          filterCategory,
          filtercolor,
          filterSize,
          stockOperator,
          stockValue,
          page,
          limit,
          filtro
        }
      });
    return response.data;
  },

};

export default ProductService;
