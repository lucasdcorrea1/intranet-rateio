import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material';

const EditOrderFormModal = ({
  open,
  onClose,
  onSave,
  initialData = null,
  suppliers = [],
  stockGroups = []
}) => {
  const [formData, setFormData] = useState({
    supplier_id: '',
    stock_group_id: '',
    estimated_delivery: '',
    quantity_ordered: 1,
    status: 'pendente'
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Preenche o formulário quando initialData muda
  useEffect(() => {
    if (initialData) {
      setFormData({
        supplier_id: initialData.supplier_id || '',
        stock_group_id: initialData.stock_group_id || '',
        estimated_delivery: initialData.estimated_delivery?.split('T')[0] || '',
        quantity_ordered: initialData.quantity_ordered || 1,
        status: initialData.status || 'pendente'
      });
    } else {
      setFormData({
        supplier_id: '',
        stock_group_id: '',
        estimated_delivery: '',
        quantity_ordered: 1,
        status: 'pendente'
      });
    }
    setErrors({});
    setShowConfirmation(false);
  }, [initialData, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Limpa o erro quando o usuário começa a digitar
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.supplier_id) newErrors.supplier_id = 'Selecione um fornecedor';
    if (!formData.stock_group_id) newErrors.stock_group_id = 'Selecione um grupo de estoque';
    if (formData.quantity_ordered <= 0) newErrors.quantity_ordered = 'A quantidade deve ser maior que zero';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        supplier_id: Number(formData.supplier_id),
        stock_group_id: Number(formData.stock_group_id),
        quantity_ordered: Number(formData.quantity_ordered),
        status: formData.status,
        estimated_delivery: formData.estimated_delivery 
          ? `${formData.estimated_delivery}T00:00:00Z` 
          : null
      };
      
      await onSave(payload);
      handleClose();
    } catch (error) {
      console.error('Erro ao salvar ordem:', error);
      setErrors({ submit: error.message || 'Erro ao salvar a ordem' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      supplier_id: '',
      stock_group_id: '',
      estimated_delivery: '',
      quantity_ordered: 1,
      status: 'pendente'
    });
    setErrors({});
    setShowConfirmation(false);
    onClose();
  };

  const handleConfirm = () => {
    if (validateForm()) {
      setShowConfirmation(true);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      {showConfirmation ? (
        <>
          <DialogTitle>Confirmar Ação</DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mt: 2 }}>
              {initialData 
                ? 'Tem certeza que deseja atualizar esta ordem?' 
                : 'Tem certeza que deseja criar esta nova ordem?'}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowConfirmation(false)} variant="outlined">
              Voltar
            </Button>
            <Button 
              onClick={handleSubmit} 
              variant="contained" 
              color="primary"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : null}
            >
              {loading ? 'Salvando...' : 'Confirmar'}
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle>{initialData ? 'Editar Ordem' : 'Nova Ordem'}</DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 2 }}>
              {errors.submit && (
                <Typography color="error">{errors.submit}</Typography>
              )}

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={!!errors.supplier_id}>
                    <InputLabel>Fornecedor *</InputLabel>
                    <Select
                      name="supplier_id"
                      value={formData.supplier_id}
                      label="Fornecedor *"
                      onChange={handleChange}
                      disabled={loading}
                    >
                      {suppliers.map(supplier => (
                        <MenuItem key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.supplier_id && (
                      <Typography variant="caption" color="error">
                        {errors.supplier_id}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={!!errors.stock_group_id}>
                    <InputLabel>Grupo de Estoque *</InputLabel>
                    <Select
                      name="stock_group_id"
                      value={formData.stock_group_id}
                      label="Grupo de Estoque *"
                      onChange={handleChange}
                      disabled={loading}
                    >
                      {stockGroups.map(group => (
                        <MenuItem key={group.id} value={group.id}>
                          {group.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.stock_group_id && (
                      <Typography variant="caption" color="error">
                        {errors.stock_group_id}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Data Prevista"
                    type="date"
                    fullWidth
                    name="estimated_delivery"
                    value={formData.estimated_delivery}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    disabled={loading}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Quantidade *"
                    type="number"
                    fullWidth
                    name="quantity_ordered"
                    value={formData.quantity_ordered}
                    onChange={handleChange}
                    inputProps={{ min: 1 }}
                    error={!!errors.quantity_ordered}
                    helperText={errors.quantity_ordered}
                    disabled={loading}
                  />
                </Grid>
              </Grid>

              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  label="Status"
                  onChange={handleChange}
                  disabled={!initialData || loading}
                >
                  <MenuItem value="pendente">Pendente</MenuItem>
                  <MenuItem value="aprovado">Aprovado</MenuItem>
                  <MenuItem value="cancelado">Cancelado</MenuItem>
                  <MenuItem value="entregue">Entregue</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} variant="outlined" disabled={loading}>
              Cancelar
            </Button>
            <Button 
              onClick={handleConfirm} 
              variant="contained" 
              color="primary"
              disabled={loading}
            >
              {initialData ? 'Atualizar Ordem' : 'Criar Ordem'}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
};

export default EditOrderFormModal;