import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Dashboard from 'layout/Dashboard';
import OrdersDefault from 'pages/orders';
import ProductsDefault from 'pages/products/index';
import PurchaseOrderList from 'pages/purchase/index';
// Outras importações, se necessário

const MainRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="orders" element={<OrdersDefault />} />
      <Route path="products" element={<ProductsDefault />} />
      <Route path="purchase-orders" element={<PurchaseOrderList />} />
      {/* Outras rotas privadas */}
    </Routes>
  );
};

export default MainRoutes;
