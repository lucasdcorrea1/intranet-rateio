// assets
import { ProductOutlined, CreditCardOutlined } from "@ant-design/icons";

// icons
const icons = {
  ProductOutlined,
  CreditCardOutlined
};

// ==============================|| MENU ITEMS - EXTRA PAGES ||============================== //

const pages = {
  id: 'authentication',
  title: 'Intranet',
  type: 'group',
  children: [
    {
      id: 'products',
      title: 'Produtos',
      type: 'item',
      url: '/products',
      icon: icons.ProductOutlined,
      // target: true
    },
    {
      id: 'orders',
      title: 'Grupos de Estoque',
      type: 'item',
      url: '/orders',
      icon: icons.CreditCardOutlined,
      // target: true
    },

    {
      id: 'purchase-orders',
      title: 'Ordem de compra',
      type: 'item',
      url: '/purchase-orders',
      icon: icons.CreditCardOutlined,
      // target: true
    }
  ]
};

export default pages;
