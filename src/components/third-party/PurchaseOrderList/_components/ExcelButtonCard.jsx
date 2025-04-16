import React, { useState, useEffect } from 'react';
import {
  Box, 
  Button, 
  Grid, 
  Typography, 
  Dialog, 
  DialogTitle, 
  DialogContent,
  DialogActions,
  Tooltip
} from '@mui/material';
import PurchaseOrderService from 'services/PurchaseOrderService';
import SupplierService from 'services/SupplierService';
import StockService from 'services/StockService';
import SupplierForm from '../../../_shared/modal/SupplierForm';
import UnifiedBulkOrderModal from '../../../_shared/modal/UnifiedBulkOrderModal';

export default function ExcelButtonCard({ refreshData }) {
  // Estados para modais e feedback
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', success: false });
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [unifiedBulkModalOpen, setUnifiedBulkModalOpen] = useState(false);

  // Estados para dados
  const [suppliers, setSuppliers] = useState([]);
  const [stockGroups, setStockGroups] = useState([]);
  const [stockLevels, setStockLevels] = useState([]);
  const [currentStockInfo, setCurrentStockInfo] = useState(null);

  // Estado para ordem individual
  const [order, setOrder] = useState({
    supplier_id: '',
    stock_group_id: '',
    estimated_delivery: '',
    quantity_ordered: 1,
    status: 'pendente'
  });

  // Efeitos para carregar dados
  useEffect(() => {
    if (orderModalOpen) {
      fetchSuppliers();
      fetchStockGroups();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(12, 0, 0, 0);
      setOrder(prev => ({ ...prev, estimated_delivery: formatDateTimeForInput(tomorrow) }));
    }
  }, [orderModalOpen]);

  useEffect(() => {
    if (order.stock_group_id) {
      fetchStockLevels(order.stock_group_id);
    } else {
      setCurrentStockInfo(null);
    }
  }, [order.stock_group_id]);

  // Funções auxiliares
  const formatDateTimeForInput = (date) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const fetchSuppliers = async () => {
    try {
      const data = await SupplierService.getSuppliers();
      setSuppliers(data);
    } catch (error) {
      showModal('Erro', 'Falha ao carregar fornecedores', false);
    }
  };

  const fetchStockGroups = async () => {
    try {
      const data = await StockService.getStockGroup();
      setStockGroups(data);
    } catch (error) {
      showModal('Erro', 'Falha ao carregar grupos de estoque', false);
    }
  };

  const fetchStockLevels = async (stockGroupId) => {
    try {
      const data = await StockService.getStockLevelsByGroup(stockGroupId);
      setStockLevels(data);
      const totalStock = data.reduce((sum, item) => sum + item.current_stock, 0);
      const totalMinStock = data.reduce((sum, item) => sum + item.minimum_stock, 0);
      setCurrentStockInfo({ total: totalStock, minimum: totalMinStock, items: data.length });
    } catch (error) {
      setStockLevels([]);
      setCurrentStockInfo(null);
    }
  };

  // Manipuladores de eventos
  const handleChange = (e) => {
    setOrder({ ...order, [e.target.name]: e.target.value });
  };

  const handleCreateOrder = async () => {
    try {
      // Verifica se todos os campos obrigatórios foram preenchidos
      if (!order.supplier_id || !order.stock_group_id || !order.estimated_delivery) {
        showModal('Erro', 'Preencha todos os campos obrigatórios', false);
        return;
      }

      // Cria o objeto Date com o valor do input
      const deliveryDate = new Date(order.estimated_delivery);
      
      // Verifica se a data é válida
      if (isNaN(deliveryDate.getTime())) {
        showModal('Erro', 'Data/hora inválida', false);
        return;
      }

      const payload = {
        estimated_delivery: deliveryDate.toISOString(),
        status: 'pendente',
        supplier_id: Number(order.supplier_id),
        stock_group_id: Number(order.stock_group_id),
        quantity_ordered: Number(order.quantity_ordered)
      };

      await PurchaseOrderService.createPurchaseOrder(payload);
      showModal('Ordem Criada', 'A ordem foi criada com sucesso.', true);
      if (typeof refreshData === 'function') refreshData();
      setOrderModalOpen(false);
    } catch (error) {
      showModal('Erro', 'Falha ao criar a ordem.', false);
    }
  };

  const handleSupplierCreated = (newSupplier) => {
    showModal('Sucesso', 'Fornecedor criado com sucesso!', true);
    fetchSuppliers();
  };

  const showModal = (title, message, success) => {
    setModalContent({ title, message, success });
    setModalOpen(true);
  };

  // Renderização
  return (
    <Box sx={{ p: 2, mb: 3, border: '1px solid #eee', borderRadius: 1 }}>
      {/* Modal de feedback */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ color: modalContent.success ? 'success.main' : 'error.main' }}>
          {modalContent.title}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>{modalContent.message}</Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" color={modalContent.success ? 'success' : 'error'} onClick={() => setModalOpen(false)}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal de criação de ordem individual */}
      <Dialog open={orderModalOpen} onClose={() => setOrderModalOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Criar Nova Ordem de Compra</DialogTitle>
        <DialogContent>
          {/* Formulário de ordem individual */}
          {/* ... (mantenha seu formulário existente) ... */}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOrderModalOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreateOrder}>Criar Ordem</Button>
        </DialogActions>
      </Dialog>

      {/* Modal de criação em lote */}
      <UnifiedBulkOrderModal
        open={unifiedBulkModalOpen}
        onClose={() => setUnifiedBulkModalOpen(false)}
      />

      {/* Modal de criação de fornecedor */}
      <SupplierForm
        open={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        onSuccess={handleSupplierCreated}
      />

      {/* Interface principal */}
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
        Gerenciamento de Ordens 
      </Typography>

      <Grid container spacing={2} alignItems="center">
       {/* <Grid item>
          <Tooltip title="Criar nova ordem de compra">
            <Button 
              variant="contained" 
              color="primary" 
              onClick={() => setOrderModalOpen(true)}
            >
              Criar Ordem Individual
            </Button>
          </Tooltip>
        </Grid>*/}
        <Grid item>
          <Tooltip title="Criar múltiplas ordens em lista">
            <Button 
              variant="outlined" 
              color="secondary" 
              onClick={() => setUnifiedBulkModalOpen(true)}
            >
              Criar Ordem em Lista
            </Button>
          </Tooltip>
        </Grid>
      </Grid>
    </Box>
  );
}