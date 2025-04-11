import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Stack, TextField, Snackbar, Alert,
  LinearProgress, Paper, Table, TableHead,
  TableRow, TableCell, TableBody, TableContainer, Typography
} from '@mui/material';
import StockService from 'services/StockService';
import PurchaseOrderService from 'services/PurchaseOrderService';
import StockGroupSelectorModal from '../../../_shared/modal/StockGroupSelectorModal';

export default function BulkOrder({ open, onClose, supplier, estimated_delivery }) {
  const [stockGroups, setStockGroups] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [orders, setOrders] = useState([]);
  const [currentOrder, setCurrentOrder] = useState({
    stock_group_id: '',
    quantity_ordered: 1
  });
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    if (open) {
      fetchStockGroups();
      resetForm();
    }
  }, [open]);

  const fetchStockGroups = async () => {
    const data = await StockService.getStockGroup();
    setStockGroups(data);
  };

  const resetForm = () => {
    setCurrentOrder({
      stock_group_id: '',
      quantity_ordered: 1
    });
    setEditingIndex(null);
  };

  const handleChange = (e) => {
    setCurrentOrder({ ...currentOrder, [e.target.name]: e.target.value });
  };

  const handleAddOrUpdate = () => {
    const stock_group = stockGroups.find(g => g.id === Number(currentOrder.stock_group_id));
    const orderToAdd = {
      ...currentOrder,
      stock_group,
      supplier
    };

    if (editingIndex !== null) {
      const updated = [...orders];
      updated[editingIndex] = orderToAdd;
      setOrders(updated);
    } else {
      setOrders([...orders, orderToAdd]);
    }

    resetForm();
  };

  const handleEdit = (index) => {
    const order = orders[index];
    setCurrentOrder({
      stock_group_id: order.stock_group.id,
      quantity_ordered: order.quantity_ordered
    });
    setEditingIndex(index);
  };

  const handleCreateAll = async () => {
    setLoading(true);
    let successCount = 0;
    let errorCount = 0;

    for (const order of orders) {
      const payload = {
        supplier_id: supplier.id,
        stock_group_id: Number(order.stock_group.id),
        estimated_delivery: new Date(estimated_delivery).toISOString(),
        quantity_ordered: Number(order.quantity_ordered),
        status: 'pendente'
      };

      try {
        await PurchaseOrderService.createPurchaseOrder(payload);
        successCount++;
      } catch (error) {
        errorCount++;
        console.error(`Erro ao criar ordem para grupo ${payload.stock_group_id}:`, error);
      }
    }

    setLoading(false);
    setOrders([]);
    resetForm();
    onClose();

    // Limpa fornecedor após criação da lista
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('clearSelectedSupplier'));
    }, 100);

    setSnackbar({
      open: true,
      message: successCount > 0
        ? `${successCount} ordem(s) criada(s) com sucesso! ${errorCount > 0 ? `${errorCount} falhou(aram).` : ''}`
        : 'Não foi possível criar nenhuma ordem.',
      severity: successCount > 0 ? (errorCount > 0 ? 'warning' : 'success') : 'error'
    });
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getStockGroupById = (id) => {
    return stockGroups.find(g => g.id === Number(id));
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <DialogTitle>
          Criando lista de pedido para o fornecedor <strong>{supplier?.name}</strong> no dia <strong>{new Date(estimated_delivery).toLocaleString()}</strong>
        </DialogTitle>

        {loading && <LinearProgress />}

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth
                label="Grupo de Estoque"
                value={getStockGroupById(currentOrder.stock_group_id)?.name || ''}
                InputProps={{ readOnly: true }}
                onClick={() => setSelectorOpen(true)}
                placeholder="Clique para selecionar"
              />
              <TextField
                label="Quantidade"
                type="number"
                name="quantity_ordered"
                value={currentOrder.quantity_ordered}
                onChange={handleChange}
              />
              <Button variant="contained" onClick={handleAddOrUpdate}>
                {editingIndex !== null ? 'Atualizar' : 'Adicionar'}
              </Button>
            </Stack>

            {currentOrder.stock_group_id && (
              <Typography variant="body2" sx={{ ml: 1 }}>
                Estoque Mínimo do Grupo Selecionado: <strong>{getStockGroupById(currentOrder.stock_group_id)?.minimum_stock ?? 'N/A'}</strong>
              </Typography>
            )}

            <TableContainer component={Paper} sx={{ mt: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Grupo</TableCell>
                    <TableCell>Estoque Mínimo</TableCell>
                    <TableCell>Quantidade</TableCell>
                    <TableCell>Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.map((order, index) => (
                    <TableRow key={index}>
                      <TableCell>{order.stock_group.name}</TableCell>
                      <TableCell>{order.stock_group.minimum_stock ?? '-'}</TableCell>
                      <TableCell>{order.quantity_ordered}</TableCell>
                      <TableCell>
                        <Button onClick={() => handleEdit(index)}>Editar</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={onClose}>Cancelar</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleCreateAll}
            disabled={orders.length === 0 || loading}
          >
            Criar Todas as Ordens
          </Button>
        </DialogActions>
      </Dialog>

      <StockGroupSelectorModal
        open={selectorOpen}
        onClose={() => setSelectorOpen(false)}
        onSelect={(group) => {
          setCurrentOrder({
            ...currentOrder,
            stock_group_id: group.id
          });
        }}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={handleSnackbarClose} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
