import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Stack,
  TextField,
  Grid,
  Typography,
  InputLabel,
  MenuItem,
  Select,
  Paper
} from '@mui/material';
import PurchaseOrderService from 'services/PurchaseOrderService';

const DialogOrderEdit = ({
  open,
  currentOrder,
  onClose,
  handleSave,
  suppliers = [],
  stockGroups = [],
  refreshData
}) => {
  const [order, setOrder] = useState({
    supplier_id: '',
    estimated_delivery: '',
    status: 'pendente',
    quantity_ordered: 1,
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Função para formatar a data no formato que o input datetime-local espera
  const formatDateTimeForInput = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  useEffect(() => {
    if (open) {
      // Definir data e hora padrão (amanhã ao meio-dia) para novas ordens
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(12, 0, 0, 0);

      setOrder(prev => ({
        ...prev,
        supplier_id: currentOrder?.supplier_id || '',
        estimated_delivery: currentOrder?.estimated_delivery 
          ? formatDateTimeForInput(currentOrder.estimated_delivery)
          : formatDateTimeForInput(tomorrow),
        status: currentOrder?.status || 'pendente',
        quantity_ordered: currentOrder?.quantity_ordered || 1,
        notes: ''
      }));
    }
  }, [open, currentOrder]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setOrder({ ...order, [name]: value });
  };

  const onConfirm = async () => {
    if (!order.supplier_id) {
      setError('Selecione um fornecedor');
      return;
    }

    if (!currentOrder?.stock_group_id && !currentOrder?.stockGroup?.id) {
      setError('Grupo de estoque não definido');
      return;
    }

    if (order.quantity_ordered <= 0) {
      setError('A quantidade deve ser maior que zero');
      return;
    }

    if (!order.estimated_delivery) {
      setError('Informe a data e hora estimada de entrega');
      return;
    }

    // Criar objeto Date com o valor do input
    const deliveryDate = new Date(order.estimated_delivery);
    
    if (isNaN(deliveryDate.getTime())) {
      setError('Data/hora inválida');
      return;
    }

    const deliveryDateFormatted = deliveryDate.toISOString();

    const orderToSave = {
      estimated_delivery: deliveryDateFormatted,
      status: order.status,
      supplier_id: Number(order.supplier_id),
      stock_group_id: Number(currentOrder?.stock_group_id || currentOrder?.stockGroup?.id),
      quantity_ordered: Number(order.quantity_ordered)
    };

    setLoading(true);
    setError(null);

    try {
      await handleSave(orderToSave);

      if (order.status !== currentOrder.status) {
        await PurchaseOrderService.updateStatus(currentOrder.id, {
          status: order.status,
          notes: order.notes || 'Alteração de status durante a edição da ordem',
          delivery_date: deliveryDateFormatted
        });
      }

      refreshData?.();
      onClose();
    } catch (err) {
      console.error('Erro ao salvar ordem:', err);
      setError(err.response?.data?.message || 'Erro ao salvar a ordem');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{currentOrder ? 'Editar Ordem de Compra' : 'Nova Ordem de Compra'}</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          {error && <Typography color="error">{error}</Typography>}

          {/* Exibição do grupo de estoque como Paper estático */}
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography><strong>Produto:</strong> {currentOrder?.stockGroup?.name || currentOrder?.stock_group_name || 'N/A'}</Typography>
            <Typography><strong>ID:</strong> {currentOrder?.stock_group_id || currentOrder?.stockGroup?.id || 'N/A'}</Typography>
          </Paper>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Fornecedor *</InputLabel>
                <Select
                  name="supplier_id"
                  value={order.supplier_id || ''}
                  label="Fornecedor *"
                  onChange={handleChange}
                  required
                >
                  {suppliers?.map((supplier) => (
                    <MenuItem key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
                  min: formatDateTimeForInput(new Date())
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

          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              name="status"
              value={order.status}
              label="Status"
              onChange={handleChange}
              disabled={!currentOrder}
            >
              <MenuItem value="pendente">Pendente</MenuItem>
              <MenuItem value="aprovado">Aprovado</MenuItem>
              <MenuItem value="cancelado">Cancelado</MenuItem>
              <MenuItem value="entregue">Entregue</MenuItem>
              <MenuItem value="em_transito">Em Trânsito</MenuItem>
            </Select>
          </FormControl>

          {currentOrder && order.status !== currentOrder.status && (
            <TextField
              label="Justificativa da Alteração de Status *"
              name="notes"
              value={order.notes}
              onChange={handleChange}
              fullWidth
              required
              multiline
              rows={3}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined" disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={onConfirm} variant="contained" color="primary" disabled={loading}>
          {loading ? 'Salvando...' : currentOrder ? 'Atualizar Ordem' : 'Criar Ordem'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogOrderEdit;
