import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Autocomplete,
  Typography,
  Paper
} from '@mui/material';
import api from 'utils/api';
import PurchaseOrderService from 'services/PurchaseOrderService';

const OrderBuyModal = ({
  open,
  currentGroup,
  onClose,
  handleSave,
  refreshStockGroups
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [newSupplierModalOpen, setNewSupplierModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierDocument, setNewSupplierDocument] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isOptionEqualToValue = (option, value) => {
    return option?.id === value?.id;
  };

  useEffect(() => {
    const fetchSuppliers = async () => {
      if (open) {
        setLoadingSuppliers(true);
        try {
          const params = searchQuery ? { search: searchQuery } : {};
          const response = await api.get('/suppliers', { params });
          setSuppliers(response.data || []);
          
          if (selectedSupplier) {
            const updatedSupplier = response.data.find(s => s.id === selectedSupplier.id);
            if (updatedSupplier) {
              setSelectedSupplier(updatedSupplier);
            }
          }
        } catch (error) {
          console.error('Erro ao buscar fornecedores:', error);
        } finally {
          setLoadingSuppliers(false);
        }
      }
    };

    fetchSuppliers();
  }, [open, searchQuery]);

  useEffect(() => {
    if (open) {
      setQuantity(1);
      setSelectedSupplier(null);
      setSearchQuery('');
      const now = new Date();
      const defaultDateTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      defaultDateTime.setHours(12, 0, 0, 0);
      setEstimatedDelivery(formatDateTimeForInput(defaultDateTime));
    }
  }, [open, currentGroup]);

  const formatDateTimeForInput = (date) => {
    if (!date) return '';
    return date.toISOString().slice(0, 16);
  };

  const handleSupplierCreated = async (newSupplier) => {
    try {
      const response = await api.post('/suppliers', {
        name: newSupplierName,
        document: newSupplierDocument
      });
      setSuppliers([...suppliers, response.data]);
      setSelectedSupplier(response.data);
      setNewSupplierModalOpen(false);
      setNewSupplierName('');
      setNewSupplierDocument('');
    } catch (error) {
      console.error('Erro ao criar fornecedor:', error);
    }
  };

  const handleConfirmOrder = async () => {
    if (!selectedSupplier) {
      console.error('Nenhum fornecedor selecionado');
      return;
    }

    if (!estimatedDelivery) {
      console.error('Data de entrega não informada');
      return;
    }

    const deliveryDate = new Date(estimatedDelivery);
    if (isNaN(deliveryDate.getTime())) {
      console.error('Data de entrega inválida');
      return;
    }

    const order = {
      stock_group_id: currentGroup.id,
      supplier_id: selectedSupplier.id,
      quantity_ordered: Number(quantity),
      estimated_delivery: deliveryDate.toISOString(),
      status: 'pendente'
    };

    setIsSubmitting(true);
    try {
      // Usando o PurchaseOrderService para criar a ordem
      const response = await PurchaseOrderService.createPurchaseOrder(order);
      console.log('Ordem criada com sucesso:', response);
      
      // Mostra mensagem de sucesso e fecha a modal
      alert('Ordem feita com sucesso!');
      onClose();
      
      // Atualiza a lista de grupos de estoque se a função foi fornecida
      if (refreshStockGroups) {
        refreshStockGroups();
      }
    } catch (error) {
      console.error('Erro ao salvar ordem:', error);
      alert('Erro ao criar ordem: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>Criar Ordem de Compra</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography><strong>Produto:</strong> {currentGroup?.name || 'N/A'}</Typography>
              <Typography><strong>ID:</strong> {currentGroup?.id || 'N/A'}</Typography>
            </Paper>

            <Autocomplete
              options={suppliers}
              getOptionLabel={(option) => option.name || ''}
              value={selectedSupplier}
              onChange={(_, newValue) => setSelectedSupplier(newValue)}
              onInputChange={(_, value) => setSearchQuery(value)}
              isOptionEqualToValue={isOptionEqualToValue}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Fornecedor"
                  required
                  error={!selectedSupplier}
                  helperText={!selectedSupplier ? "Selecione um fornecedor" : ""}
                />
              )}
              loading={loadingSuppliers}
              noOptionsText={loadingSuppliers ? "Carregando..." : "Nenhum fornecedor encontrado"}
            />

            <Button 
              variant="outlined" 
              onClick={() => setNewSupplierModalOpen(true)}
              sx={{ mb: 2 }}
            >
              Adicionar Novo Fornecedor
            </Button>

            <TextField
              label="Quantidade"
              type="number"
              fullWidth
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, e.target.value))}
              inputProps={{ min: 1 }}
            />

            <TextField
              label="Data e Hora Estimada de Entrega"
              type="datetime-local"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={estimatedDelivery}
              onChange={(e) => setEstimatedDelivery(e.target.value)}
              inputProps={{
                min: formatDateTimeForInput(new Date())
              }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button 
            onClick={handleConfirmOrder} 
            variant="contained" 
            color="primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Salvando...' : 'Criar Ordem'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal para novo fornecedor */}
      <Dialog open={newSupplierModalOpen} onClose={() => setNewSupplierModalOpen(false)}>
        <DialogTitle>Adicionar Novo Fornecedor</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Nome do Fornecedor"
            type="text"
            fullWidth
            variant="standard"
            value={newSupplierName}
            onChange={(e) => setNewSupplierName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="CPF/CNPJ"
            type="text"
            fullWidth
            variant="standard"
            value={newSupplierDocument}
            onChange={(e) => setNewSupplierDocument(e.target.value)}
            inputProps={{
              inputMode: 'numeric',
              pattern: '[0-9]*'
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewSupplierModalOpen(false)}>Cancelar</Button>
          <Button 
            onClick={() => handleSupplierCreated({
              name: newSupplierName,
              document: newSupplierDocument
            })} 
            variant="contained" 
            color="primary"
            disabled={!newSupplierName || !newSupplierDocument}
          >
            Salvar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default OrderBuyModal;