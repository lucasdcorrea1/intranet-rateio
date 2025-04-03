import React, { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Grid
} from '@mui/material';
import StockService from 'services/StockService';

const DialogCategoryCreate = ({ open, onClose, handleCreateSuccess }) => {
  const [form, setForm] = useState({
    name: '',
    identifier: '',
    category: '',
    color: '',
    size: '',
    minimum_stock: 0,
    stock_value: 0
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'minimum_stock' || name === 'stock_value' ? Number(value) : value
    }));
  };

  const onSubmit = () => {
    // Validação simples
    if (!form.name) {
      alert('Nome é.');
      return;
    }
    delete form.identifier;
    StockService.createStockGroup(form)
      .then(() => {
        handleCreateSuccess?.();
        onClose();
      })
      .catch((err) => {
        console.error('Erro ao criar categoria:', err);
        alert('Erro ao criar categoria. Verifique os campos e tente novamente.');
      });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Criar Nova Categoria de Estoque</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                label="Nome"
                name="name"
                fullWidth
                value={form.name}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                label="Categoria"
                name="category"
                fullWidth
                value={form.category}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label="Cor"
                name="color"
                fullWidth
                value={form.color}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label="Tamanho"
                name="size"
                fullWidth
                value={form.size}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
          <TextField
            label="Estoque"
            name="stock_value"
            type="number"
            fullWidth
            value={form.stock_value}
            onChange={handleChange}
          />
          <TextField
            label="Estoque Mínimo"
            name="minimum_stock"
            type="number"
            fullWidth
            value={form.minimum_stock}
            onChange={handleChange}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexDirection: 'column', gap: 1, px: 3, pb: 2 }}>
        <Button variant="outlined" fullWidth onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="contained" fullWidth onClick={onSubmit}>
          Criar Categoria
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogCategoryCreate;
