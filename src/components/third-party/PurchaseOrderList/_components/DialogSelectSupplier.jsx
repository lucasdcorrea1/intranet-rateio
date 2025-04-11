import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  CircularProgress,
  TextField
} from '@mui/material';
import { Autocomplete } from '@mui/material';
import SupplierService from 'services/SupplierService';
import SupplierForm from '../../../_shared/modal/SupplierForm';

const localDatetimeToISOString = (datetimeLocalString) => {
  const [datePart, timePart] = datetimeLocalString.split('T');
  const [year, month, day] = datePart.split('-');
  const [hour, minute] = timePart.split(':');
  const date = new Date(year, month - 1, day, hour, minute);
  return date.toISOString();
};

const DialogSelectSupplier = ({ open, onClose, onConfirm }) => {
  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [estimatedDate, setEstimatedDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState('');

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const response = await SupplierService.getSuppliers({ search });
      const list = response?.items || response || [];
      setSuppliers(list);
    } catch (err) {
      console.error('Erro ao buscar fornecedores:', err);
      setSuppliers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchSuppliers();
      setEstimatedDate(getDefaultDate());
    }
  }, [open, search]);

  const getDefaultDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(12, 0, 0, 0);
    return tomorrow.toISOString().slice(0, 16);
  };

  const handleConfirm = () => {
    const selected = suppliers.find((s) => s.id === selectedSupplierId);
    if (selected && estimatedDate) {
      onConfirm({
        supplier: selected,
        date: localDatetimeToISOString(estimatedDate)
      });
      onClose();
    }
  };

  const handleAddSuccess = () => {
    setShowAddForm(false);
    fetchSuppliers();
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>Escolher Fornecedor e Data</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Autocomplete
              fullWidth
              options={suppliers}
              getOptionLabel={(option) => option.name}
              loading={loading}
              value={suppliers.find(s => s.id === selectedSupplierId) || null}
              onChange={(event, newValue) => {
                setSelectedSupplierId(newValue ? newValue.id : '');
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Fornecedor"
                  onChange={(e) => setSearch(e.target.value)}
                />
              )}
            />

            <TextField
              fullWidth
              label="Data Estimada da Lista"
              type="datetime-local"
              value={estimatedDate}
              onChange={(e) => setEstimatedDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'space-between' }}>
          <Button color="secondary" onClick={() => setShowAddForm(true)}>
            Adicionar Fornecedor
          </Button>
          <Stack direction="row" spacing={2}>
            <Button onClick={onClose}>Cancelar</Button>
            <Button
              variant="contained"
              onClick={handleConfirm}
              disabled={!selectedSupplierId || !estimatedDate}
            >
              Confirmar
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      <SupplierForm
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        onSuccess={handleAddSuccess}
      />
    </>
  );
};

export default DialogSelectSupplier;
