// src/components/_shared/modal/UnifiedBulkOrderModal.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Stack, TextField, Snackbar, Alert, LinearProgress,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper,
  Autocomplete, Checkbox, Box, Chip, FormGroup, FormControlLabel,
  TablePagination
} from '@mui/material';
import { CloseCircleFilled } from '@ant-design/icons';
import SupplierService from 'services/SupplierService';
import PurchaseOrderService from 'services/PurchaseOrderService';
import StockService from 'services/StockService';
import SupplierForm from './SupplierForm';

const distinctValues = (array, field) => {
  const set = new Set();
  array.forEach((item) => {
    if (item[field]) set.add(item[field]);
  });
  return Array.from(set);
};

const getDefaultDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(12, 0, 0, 0);
  return tomorrow.toISOString().slice(0, 16);
};

const getCriticidade = (group) => {
  const { stock_value, minimum_stock } = group;
  if (stock_value === 0) return { label: 'Sem estoque', color: '#ff0000' };
  
  const ratio = stock_value / minimum_stock;
  if (ratio < 0.5) return { label: 'Muito abaixo', color: '#ff4d4d' };
  if (stock_value < minimum_stock) return { label: 'Abaixo do mínimo', color: '#ff944d' };
  if (stock_value <= minimum_stock * 1.15) return { label: 'Próximo do mínimo', color: '#ffd11a' };
  return { label: 'Acima do mínimo', color: '#66cc66' };
};

export default function UnifiedBulkOrderModal({ open, onClose }) {
  // State declarations
  const [supplier, setSupplier] = useState(null);
  const [estimatedDate, setEstimatedDate] = useState(getDefaultDate());
  const [supplierList, setSupplierList] = useState([]);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [stockGroups, setStockGroups] = useState([]);
  const [filteredGroups, setFilteredGroups] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [finalGroups, setFinalGroups] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [categoryFilter, setCategoryFilter] = useState('');
  const [colorFilter, setColorFilter] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'success' 
  });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [hideWithPendingOrders, setHideWithPendingOrders] = useState(true);
  const [prioritizeCriticalStock, setPrioritizeCriticalStock] = useState(true);
  const [criticalStockIds, setCriticalStockIds] = useState([]);
  const [pendingOrderStockIds, setPendingOrderStockIds] = useState([]);

  // Data fetching
  const fetchSuppliers = async () => {
    try {
      const res = await SupplierService.getSuppliers();
      setSupplierList(res.items || res);
    } catch {
      setSupplierList([]);
    }
  };

  const fetchStockGroups = async () => {
    try {
      setLoading(true);
      
      // Busca grupos de estoque
      const stockGroupsRes = await StockService.getStockGroup();
      
      // Busca ordens pendentes usando o método existente
      let pendingOrders = [];
      try {
        pendingOrders = await PurchaseOrderService.getPurchaseOrders({
          status: 'pendente',
          limit: 1000
        });
      } catch (error) {
        console.warn('Não foi possível verificar ordens pendentes', error);
      }

      // Extrai IDs de grupos com ordens pendentes
      const pendingData = pendingOrders.data || pendingOrders || [];
      const pendingStockGroupIds = [...new Set(
        pendingData.map(order => order.stock_group_id)
      )];

      setStockGroups(stockGroupsRes);
      setPendingOrderStockIds(pendingStockGroupIds);
      applyFilters(stockGroupsRes);
      
    } catch (error) {
      console.error("Error fetching stock groups:", error);
      setStockGroups([]);
      setFilteredGroups([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCriticalStockIds = async () => {
    try {
      const res = await StockService.getCriticalStockGroups();
      
      // Se a API não retornar nada, calculamos com base no estoque
      if (!res || res.length === 0) {
        const criticalIds = stockGroups
          .filter(group => group.stock_value < group.minimum_stock)
          .map(group => group.id);
        setCriticalStockIds(criticalIds);
      } else {
        setCriticalStockIds(res.map(group => group.id));
      }
    } catch {
      // Fallback: calcula criticalidade localmente
      const criticalIds = stockGroups
        .filter(group => group.stock_value < group.minimum_stock)
        .map(group => group.id);
      setCriticalStockIds(criticalIds);
    }
  };

  // Apply all filters
  const applyFilters = (groups) => {
    let filtered = [...groups];

    // Text filters
    if (categoryFilter) {
      filtered = filtered.filter(sg =>
        sg.category?.toLowerCase().includes(categoryFilter.toLowerCase())
      );
    }
    if (colorFilter) {
      filtered = filtered.filter(sg =>
        sg.color?.toLowerCase().includes(colorFilter.toLowerCase())
      );
    }
    if (sizeFilter) {
      filtered = filtered.filter(sg =>
        sg.size?.toLowerCase().includes(sizeFilter.toLowerCase())
      );
    }

    // Pending orders filter
    if (hideWithPendingOrders) {
      filtered = filtered.filter(group => 
        !pendingOrderStockIds.includes(group.id)
      );
    }

    // Critical stock prioritization
    if (prioritizeCriticalStock) {
      filtered.sort((a, b) => {
        const aIsCritical = criticalStockIds.includes(a.id) || 
                         (a.stock_value < a.minimum_stock);
        const bIsCritical = criticalStockIds.includes(b.id) || 
                         (b.stock_value < b.minimum_stock);
        
        return bIsCritical - aIsCritical;
      });
    }

    setFilteredGroups(filtered);
    setPage(0);
  };

  // Effects
  useEffect(() => {
    if (open) {
      fetchSuppliers();
      fetchStockGroups();
      fetchCriticalStockIds();
      setEstimatedDate(getDefaultDate());
      setSupplier(null);
      setFinalGroups([]);
      setQuantities({});
      setSelectedIds([]);
      setPage(0);
    }
  }, [open]);

  useEffect(() => {
    if (stockGroups.length > 0) {
      applyFilters(stockGroups);
    }
  }, [
    categoryFilter, 
    colorFilter, 
    sizeFilter, 
    hideWithPendingOrders, 
    prioritizeCriticalStock,
    stockGroups,
    pendingOrderStockIds,
    criticalStockIds
  ]);

  // Handlers
  const handleToggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleConfirmSelection = () => {
    const selected = stockGroups.filter(sg => selectedIds.includes(sg.id));
    setFinalGroups(selected);
    const newQuantities = {};
    selected.forEach(sg => {
      newQuantities[sg.id] = quantities[sg.id] || 1;
    });
    setQuantities(newQuantities);
    setSelectorOpen(false);
  };

  const handleQuantityChange = (id, value) => {
    setQuantities(prev => ({ ...prev, [id]: value }));
  };

  const handleClearFilters = () => {
    setCategoryFilter('');
    setColorFilter('');
    setSizeFilter('');
  };

  const handleCreateOrders = async () => {
    setLoading(true);
    let success = 0;
    let fail = 0;

    for (const group of finalGroups) {
      try {
        await PurchaseOrderService.createPurchaseOrder({
          supplier_id: supplier.id,
          stock_group_id: group.id,
          estimated_delivery: new Date(estimatedDate).toISOString(),
          quantity_ordered: Number(quantities[group.id]),
          status: 'pendente'
        });
        success++;
      } catch {
        fail++;
      }
    }

    setLoading(false);
    onClose();
    setSnackbar({
      open: true,
      message: `${success} ordem(ns) criada(s), ${fail} com erro(s).`,
      severity: success > 0 ? (fail > 0 ? 'warning' : 'success') : 'error'
    });
  };

  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <>
      {/* Main Dialog */}
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <DialogTitle>Criar Lista de Pedidos</DialogTitle>
        {loading && <LinearProgress />}
        
        <DialogContent>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <Autocomplete
                sx={{ flex: 1 }}
                options={supplierList}
                getOptionLabel={(option) => option?.name || ''}
                value={supplier}
                onChange={(e, newValue) => setSupplier(newValue || null)}
                renderInput={(params) => <TextField {...params} label="Fornecedor" />}
              />
              <Button 
                variant="outlined" 
                onClick={() => setShowSupplierForm(true)}
              >
                Adicionar Fornecedor
              </Button>
              <TextField
                sx={{ flex: 2 }}
                type="datetime-local"
                label="Data Estimada"
                value={estimatedDate}
                onChange={(e) => setEstimatedDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Stack>

            <Button 
              variant="outlined" 
              onClick={() => setSelectorOpen(true)}
            >
              Adicionar Grupos de Estoque
            </Button>

            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Grupo</TableCell>
                    <TableCell>Estoque</TableCell>
                    <TableCell>Mínimo</TableCell>
                    <TableCell>Criticidade</TableCell>
                    <TableCell>Qtd Compra</TableCell>
                    <TableCell>Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {finalGroups.map((group) => {
                    const crit = getCriticidade(group);
                    return (
                      <TableRow key={group.id}>
                        <TableCell>{group.name}</TableCell>
                        <TableCell>{group.stock_value}</TableCell>
                        <TableCell>{group.minimum_stock}</TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              backgroundColor: crit.color,
                              color: '#fff',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              display: 'inline-block',
                            }}
                          >
                            {crit.label}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <TextField
                            type="number"
                            size="small"
                            value={quantities[group.id] || ''}
                            onChange={(e) => handleQuantityChange(group.id, e.target.value)}
                          />
                        </TableCell>
                        <TableCell>
                          <Button 
                            color="error" 
                            onClick={() => {
                              setFinalGroups(prev => prev.filter(g => g.id !== group.id));
                              setQuantities(prev => {
                                const q = { ...prev };
                                delete q[group.id];
                                return q;
                              });
                            }}
                          >
                            Remover
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={!supplier || finalGroups.length === 0 || loading}
            onClick={handleCreateOrders}
          >
            Criar Ordens
          </Button>
        </DialogActions>
      </Dialog>

      {/* Stock Group Selector Dialog */}
      <Dialog open={selectorOpen} onClose={() => setSelectorOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Selecionar Grupos de Estoque</DialogTitle>
        <DialogContent>
          <FormGroup row sx={{ mb: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={hideWithPendingOrders}
                  onChange={(e) => setHideWithPendingOrders(e.target.checked)}
                  color="primary"
                />
              }
              label="Ocultar com ordens pendentes"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={prioritizeCriticalStock}
                  onChange={(e) => setPrioritizeCriticalStock(e.target.checked)}
                  color="primary"
                />
              }
              label="Priorizar estoques críticos"
            />
          </FormGroup>

          <Stack spacing={2} direction="row" alignItems="center" sx={{ mb: 2 }}>
            <Autocomplete
              freeSolo
              fullWidth
              options={distinctValues(stockGroups, 'category')}
              value={categoryFilter}
              onInputChange={(event, newValue) => setCategoryFilter(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Filtrar por Categoria" variant="outlined" />
              )}
            />
            <Autocomplete
              freeSolo
              fullWidth
              options={distinctValues(stockGroups, 'color')}
              value={colorFilter}
              onInputChange={(event, newValue) => setColorFilter(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Filtrar por Cor" variant="outlined" />
              )}
            />
            <Autocomplete
              freeSolo
              fullWidth
              options={distinctValues(stockGroups, 'size')}
              value={sizeFilter}
              onInputChange={(event, newValue) => setSizeFilter(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Filtrar por Tamanho" variant="outlined" />
              )}
            />
            <Button onClick={handleClearFilters} variant="text" color="primary">
              Limpar filtro
            </Button>
            <Box display="flex" alignItems="center" gap={2}>
              <Chip
                label={`Selecionados: ${selectedIds.length}`}
                onDelete={() => setSelectedIds([])}
                deleteIcon={<CloseCircleFilled />}
                color="primary"
                variant="outlined"
              />
            </Box>
          </Stack>

          <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell></TableCell>
                  <TableCell>ID</TableCell>
                  <TableCell>Nome</TableCell>
                  <TableCell>Categoria</TableCell>
                  <TableCell>Cor</TableCell>
                  <TableCell>Tamanho</TableCell>
                  <TableCell>Estoque</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredGroups
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((group) => (
                    <TableRow key={group.id} hover>
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.includes(group.id)}
                          onChange={() => handleToggleSelect(group.id)}
                        />
                      </TableCell>
                      <TableCell>{group.id}</TableCell>
                      <TableCell>{group.name}</TableCell>
                      <TableCell>{group.category}</TableCell>
                      <TableCell>{group.color}</TableCell>
                      <TableCell>{group.size}</TableCell>
                      <TableCell>{group.stock_value}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredGroups.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Itens por página:"
            sx={{ mt: 2 }}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelectorOpen(false)}>Fechar</Button>
          <Button 
            variant="contained" 
            onClick={handleConfirmSelection} 
            disabled={selectedIds.length === 0}
          >
            Continuar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Supplier Form Dialog */}
      {showSupplierForm && (
        <SupplierForm
          open={showSupplierForm}
          onClose={() => setShowSupplierForm(false)}
          onSuccess={() => {
            setShowSupplierForm(false);
            fetchSuppliers();
          }}
        />
      )}

      {/* Snackbar Notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} 
          severity={snackbar.severity} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}