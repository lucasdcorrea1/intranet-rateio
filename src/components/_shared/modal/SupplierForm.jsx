import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  CircularProgress
} from '@mui/material';
import SupplierService from 'services/SupplierService';

const SupplierForm = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    document: ''
  });
  
  const [errors, setErrors] = useState({
    name: '',
    document: ''
  });
  
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      name: !formData.name.trim() ? 'Nome é obrigatório' : '',
      document: !formData.document ? 'Documento é obrigatório' : ''
    };
    
    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      const payload = {
        name: formData.name.trim(),
        document: Number(formData.document)
      };

      await SupplierService.createSupplier(payload);
      onSuccess(); // Notificação será tratada pelo componente pai
      handleClose();
    } catch (error) {
      console.error('Erro ao criar fornecedor:', error);
      // O erro será tratado pelo componente pai através do onSuccess/onError se necessário
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', document: '' });
    setErrors({ name: '', document: '' });
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Cadastrar Novo Fornecedor</DialogTitle>
      
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1, padding: '20px 0' }}>
          <TextField
            label="Nome completo *"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
            fullWidth
            disabled={loading}
          />
          
          <TextField
            label="CPF/CNPJ *"
            name="document"
            value={formData.document}
            onChange={handleChange}
            error={!!errors.document}
            helperText={errors.document}
            fullWidth
            disabled={loading}
            inputProps={{
              inputMode: 'numeric',
              pattern: '[0-9]*',
              maxLength: 14
            }}
          />
        </Stack>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          color="primary"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Salvando...' : 'Salvar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SupplierForm;