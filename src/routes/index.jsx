import {
  createBrowserRouter,
  createRoutesFromElements,
  Route
} from 'react-router-dom';

import PrivateRoute from './PrivateRoute';
import DashboardDefault from 'pages/dashboard';
import OrdersDefault from 'pages/orders';
import ProductsDefault from 'pages/products';
import LoginPage from 'pages/authentication/login';
import IndexRedirect from './IndexRedirect';
import PurchaseOrderList from 'pages/purchase';


const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/">
      <Route index element={<IndexRedirect />} />

      <Route element={<PrivateRoute />}>
        <Route path="dashboard" element={<DashboardDefault />} />
        <Route path="orders" element={<OrdersDefault />} />
        <Route path="products" element={<ProductsDefault />} />
        <Route path="purchase-orders" element={<PurchaseOrderList />} />
      </Route>
      <Route path="login" element={<LoginPage />} />
      <Route path="*" element={<h1>Página não encontrada</h1>} />
    </Route>
  )
);

export default router;
