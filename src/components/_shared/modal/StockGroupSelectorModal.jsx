import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  InputLabel,
  FormControl,
  Stack,
  Typography
} from '@mui/material';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const StockGroupSelectorModal = ({ open, onClose, onSelect }) => {
  const [stockGroups, setStockGroups] = useState([]);
  const [filteredStockGroups, setFilteredStockGroups] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [colorFilter, setColorFilter] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');

  // Busca os StockGroups quando o modal abre
  useEffect(() => {
    if (open) {
      axios.get(`${API_BASE_URL}/stockgroups/`)
        .then((res) => {
          setStockGroups(res.data);
          setFilteredStockGroups(res.data);
        })
        .catch((error) => {
          console.error('Erro ao buscar StockGroups:', error);
        });
    }
  }, [open]);

  // Aplica os filtros
  useEffect(() => {
    let filtered = stockGroups;
    if (categoryFilter) {
      filtered = filtered.filter(sg => sg.category?.toLowerCase().includes(categoryFilter.toLowerCase()));
    }
    if (colorFilter) {
      filtered = filtered.filter(sg => sg.color?.toLowerCase().includes(colorFilter.toLowerCase()));
    }
    if (sizeFilter) {
      filtered = filtered.filter(sg => sg.size?.toLowerCase().includes(sizeFilter.toLowerCase()));
    }
    setFilteredStockGroups(filtered);
  }, [categoryFilter, colorFilter, sizeFilter, stockGroups]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Selecionar Grupo de Estoque</DialogTitle>
      <DialogContent>
        <Stack spacing={2} direction="row" sx={{ mb: 2 }}>
          <TextField
            label="Categoria"
            variant="outlined"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          />
          <TextField
            label="Cor"
            variant="outlined"
            value={colorFilter}
            onChange={(e) => setColorFilter(e.target.value)}
          />
          <TextField
            label="Tamanho"
            variant="outlined"
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value)}
          />
        </Stack>
        <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nome</TableCell>
                <TableCell>Categoria</TableCell>
                <TableCell>Cor</TableCell>
                <TableCell>Tamanho</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStockGroups.map((sg) => (
                <TableRow
                  key={sg.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => {
                    onSelect(sg);
                    onClose();
                  }}
                >
                  <TableCell>{sg.id}</TableCell>
                  <TableCell>{sg.name}</TableCell>
                  <TableCell>{sg.category || '-'}</TableCell>
                  <TableCell>{sg.color || '-'}</TableCell>
                  <TableCell>{sg.size || '-'}</TableCell>
                </TableRow>
              ))}
              {filteredStockGroups.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography align="center">Nenhum grupo encontrado.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default StockGroupSelectorModal;
