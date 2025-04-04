import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Stack,
  TextField,
  Grid,
  Typography,
  Paper
} from '@mui/material';
import StockService from 'services/StockService';
import StockMovement from 'services/StockMovement';

const DialogCategoryEdit = ({
  open,
  currentGroup,
  onClose,
  handleClose
}) => {
  const [actionType, setActionType] = useState('increase');
  const [quantity, setQuantity] = useState(0);
  const [minimumStock, setMinimumStock] = useState(0);
  const [justification, setJustification] = useState('');
  const [previewStock, setPreviewStock] = useState(currentGroup.stock_value);

  useEffect(() => {
    setQuantity(0);
    setMinimumStock(currentGroup.minimum_stock);
    setJustification('');
    setActionType('increase');
    setPreviewStock(currentGroup.stock_value);
  }, [currentGroup]);

  useEffect(() => {
    let newStock = currentGroup.stock_value;
    if (actionType === 'increase') {
      newStock += Number(quantity);
    } else if (actionType === 'decrease') {
      newStock -= Number(quantity);
    }
    setPreviewStock(newStock);
  }, [actionType, quantity, currentGroup.stock_value]);

  const onConfirm = () => {
    if (actionType === 'decrease' && justification.trim() === '') {
      alert('Justificativa é obrigatória para diminuir o estoque.');
      return;
    }
    const movement = {
      stock_group_id: currentGroup.id,
      quantity_in: actionType === 'increase' ? Number(quantity) : 0,
      quantity_out: actionType === 'decrease' ? Number(quantity) : 0,
      justification: actionType === 'decrease' ? justification : '',
      // minimum_stock: Number(minimumStock),
      origin: 'Intranet'
    };

    const stockData = {
      ...currentGroup,
      minimum_stock: Number(minimumStock),
    }

    StockService.updateStockGroup(currentGroup.id, stockData)
      .finally(() => {
        StockMovement.updateStockGroupMovement(movement)
          .finally(() => {
            handleClose()
          })
    })
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Editar Grupo de Estoque
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                label="Nome do Grupo"
                fullWidth
                value={currentGroup.name}
                disabled
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label="Estoque Atual"
                fullWidth
                value={currentGroup.stock_value}
                disabled
              />
            </Grid>
          </Grid>
          <FormControl component="fieldset">
            <FormLabel component="legend">Ação de Estoque</FormLabel>
            <RadioGroup
              row
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
            >
              <FormControlLabel value="increase" control={<Radio />} label="Adicionar" />
              <FormControlLabel value="decrease" control={<Radio />} label="Remover" />
            </RadioGroup>
          </FormControl>
          <TextField
            label="Quantidade"
            type="number"
            fullWidth
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <TextField
            label="Estoque Mínimo"
            type="number"
            fullWidth
            value={minimumStock}
            onChange={(e) => setMinimumStock(e.target.value)}
          />
          {actionType === 'decrease' && (
            <TextField
              label="Justificativa"
              fullWidth
              multiline
              rows={3}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Informe o motivo da redução do estoque"
            />
          )}
          <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#f9f9f9' }}>
            <Typography variant="subtitle2">Preview do Estoque</Typography>
            <Typography variant="h6">
              {currentGroup.stock_value} {actionType === 'increase' ? '+' : '-'} {quantity || 0} = {previewStock}
            </Typography>
          </Paper>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexDirection: 'column', gap: 1 }}>
        <Button onClick={onClose} variant="outlined" fullWidth>
          Cancelar
        </Button>
        <Button onClick={onConfirm} variant="contained" fullWidth>
          Confirmar Alteração
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogCategoryEdit;
