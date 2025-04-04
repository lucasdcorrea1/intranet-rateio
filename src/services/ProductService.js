// src/services/ProductService.js
import api from 'utils/api';

const ProductService = {
  getProducts: async ({
    search,
    filterCategory,
    filtercolor,
    filterSize,
    stockOperator,
    stockValue,
    page,
    limit,
    filtro
    }) => {
    const response = await api.get(`/products`,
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

  
  bulkStockGroup: async (data) => {
    const response = await api.put('/products/bulk-stock-group', data);
    return response.data;
  }

};

export default ProductService;
