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
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import PurchaseOrderService from 'services/PurchaseOrderService';
import SupplierService from 'services/SupplierService';
import StockService from 'services/StockService';
import SupplierForm from '../../../_shared/modal/SupplierForm';

export default function ExcelButtonCard({ refreshData }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: '',
    message: '',
    success: false
  });
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [stockGroups, setStockGroups] = useState([]);
  const [stockLevels, setStockLevels] = useState([]);
  const [currentStockInfo, setCurrentStockInfo] = useState(null); // Novo estado para informações de estoque
  const [order, setOrder] = useState({
    supplier_id: '',
    stock_group_id: '',
    estimated_delivery: '',
    quantity_ordered: 1,
    status: 'pendente'
  });

  useEffect(() => {
    if (orderModalOpen) {
      fetchSuppliers();
      fetchStockGroups();
      // Definir data e hora padrão (amanhã ao meio-dia) quando o modal abrir
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(12, 0, 0, 0);
      setOrder(prev => ({
        ...prev,
        estimated_delivery: formatDateTimeForInput(tomorrow)
      }));
    }
  }, [orderModalOpen]);

  useEffect(() => {
    if (order.stock_group_id) {
      fetchStockLevels(order.stock_group_id);
    } else {
      setCurrentStockInfo(null); // Limpa as informações quando nenhum grupo é selecionado
    }
  }, [order.stock_group_id]);

  // Função para formatar a data no formato que o input datetime-local espera (YYYY-MM-DDTHH:MM)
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
      console.error('Erro ao buscar fornecedores:', error);
      showModal('Erro', 'Falha ao carregar fornecedores', false);
    }
  };

  const fetchStockGroups = async () => {
    try {
      const data = await StockService.getStockGroup();
      setStockGroups(data);
    } catch (error) {
      console.error('Erro ao buscar grupos de estoque:', error);
      showModal('Erro', 'Falha ao carregar grupos de estoque', false);
    }
  };

  const fetchStockLevels = async (stockGroupId) => {
    try {
      const data = await StockService.getStockLevelsByGroup(stockGroupId);
      setStockLevels(data);
      
      // Calcula o estoque total do grupo
      const totalStock = data.reduce((sum, item) => sum + item.current_stock, 0);
      const totalMinStock = data.reduce((sum, item) => sum + item.minimum_stock, 0);
      
      setCurrentStockInfo({
        total: totalStock,
        minimum: totalMinStock,
        items: data.length
      });
    } catch (error) {
      console.error('Erro ao buscar níveis de estoque:', error);
      setStockLevels([]);
      setCurrentStockInfo(null);
    }
  };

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
        estimated_delivery: deliveryDate.toISOString(), // Formato ISO 8601
        status: 'pendente',
        supplier_id: Number(order.supplier_id),
        stock_group_id: Number(order.stock_group_id),
        quantity_ordered: Number(order.quantity_ordered)
      };
      
      await PurchaseOrderService.createPurchaseOrder(payload);
      showModal('Ordem Criada', 'A ordem foi criada com sucesso.', true);
      if (typeof refreshData === 'function') {
        refreshData();
      }
      setOrderModalOpen(false);
    } catch (error) {
      console.error('Erro ao criar ordem:', error);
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

  return (
    <Box sx={{ p: 2, mb: 3, border: '1px solid #eee', borderRadius: 1 }}>
      {/* Modal de feedback genérico */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ color: modalContent.success ? 'success.main' : 'error.main' }}>
          {modalContent.title}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>{modalContent.message}</Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            variant="contained" 
            color={modalContent.success ? 'success' : 'error'} 
            onClick={() => setModalOpen(false)}
          >
            Fechar
          </Button>
        </DialogActions>
      </Dialog>

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
        Gerenciamento de Ordens 
      </Typography>
      
     {/* <Grid container spacing={2} alignItems="center">
        <Grid item>
          <Tooltip title="Criar nova ordem de compra">
            <Button 
              variant="contained" 
              color="primary" 
              onClick={() => setOrderModalOpen(true)}
            >
              Criar Ordem de Pedido
            </Button>
          </Tooltip>
        </Grid>
       </Grid> */}

      {/* Modal para criar nova ordem */}
      <Dialog open={orderModalOpen} onClose={() => setOrderModalOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Nova Ordem de Compra</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Fornecedor *</InputLabel>
                  <Select 
                    name="supplier_id" 
                    value={order.supplier_id} 
                    onChange={handleChange} 
                    required
                  >
                    {suppliers.map(supplier => (
                      <MenuItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button 
                  variant="outlined" 
                  size="small" 
                  sx={{ mt: 1 }}
                  onClick={() => setSupplierModalOpen(true)}
                >
                  + Novo Fornecedor
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Grupo de Estoque *</InputLabel>
                  <Select 
                    name="stock_group_id" 
                    value={order.stock_group_id} 
                    onChange={handleChange} 
                    required
                  >
                    {stockGroups.map(group => (
                      <MenuItem key={group.id} value={group.id}>
                        {group.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                {/* Novo campo para mostrar o estoque do grupo selecionado */}
                {order.stock_group_id && currentStockInfo && (
                  <Box sx={{ mt: 2, p: 1, border: '1px solid #eee', borderRadius: 1 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Estoque do Grupo Selecionado:
                    </Typography>
                    <Grid container spacing={1}>
                      <Grid item>
                        <Chip 
                          label={`Total: ${currentStockInfo.total}`} 
                          color={currentStockInfo.total < currentStockInfo.minimum ? 'error' : 'success'}
                          variant="outlined"
                        />
                      </Grid>
                      <Grid item>
                        <Chip 
                          label={`Mínimo: ${currentStockInfo.minimum}`} 
                          color="default"
                          variant="outlined"
                        />
                      </Grid>
                      <Grid item>
                        <Chip 
                          label={`Itens: ${currentStockInfo.items}`} 
                          color="info"
                          variant="outlined"
                        />
                      </Grid>
                    </Grid>
                  </Box>
                )}
              </Grid>
            </Grid>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Data e Hora Estimada de Entrega *"
                  type="datetime-local"
                  fullWidth
                  name="estimated_delivery"
                  value={order.estimated_delivery}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    min: formatDateTimeForInput(new Date()) // Não permite datas no passado
                  }}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  label="Quantidade *" 
                  type="number" 
                  fullWidth 
                  name="quantity_ordered" 
                  value={order.quantity_ordered} 
                  onChange={handleChange} 
                  inputProps={{ min: 1 }} 
                  required 
                />
              </Grid>
            </Grid>

            {/* Tabela de níveis de estoque */}
            {order.stock_group_id && stockLevels.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Detalhes dos Itens do Estoque
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Item</TableCell>
                        <TableCell align="right">Estoque Atual</TableCell>
                        <TableCell align="right">Estoque Mínimo</TableCell>
                        <TableCell align="right">Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stockLevels.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell align="right">{item.current_stock}</TableCell>
                          <TableCell align="right">{item.minimum_stock}</TableCell>
                          <TableCell align="right">
                            <Chip 
                              label={item.current_stock >= item.minimum_stock ? 'OK' : 'Baixo'} 
                              color={item.current_stock >= item.minimum_stock ? 'success' : 'error'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOrderModalOpen(false)} variant="outlined">
            Cancelar
          </Button>
          <Button onClick={handleCreateOrder} variant="contained" color="primary">
            Criar Ordem
          </Button>
        </DialogActions>
      </Dialog>

      {/* Componente SupplierForm reutilizável */}
      <SupplierForm
        open={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        onSuccess={handleSupplierCreated}
      />
    </Box>
  );
}