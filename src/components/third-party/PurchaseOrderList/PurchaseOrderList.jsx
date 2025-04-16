import React, { useEffect, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  Checkbox,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { DeleteOutlined, EditOutlined, HistoryOutlined, SearchOutlined, SyncOutlined } from '@ant-design/icons';
import TableSortLabel from '@mui/material/TableSortLabel';
import DialogOrderEdit from './_components/DialogOrderEdit';
import ExcelButtonCard from './_components/ExcelButtonCard';
import PurchaseOrderService from 'services/PurchaseOrderService';
import SupplierService from 'services/SupplierService';
import DialogMovementHistoryOrder from './_components/DialogMovementHistoryOrder';

const headCells = [
  { id: 'id', align: 'left', label: 'ID' },
  { id: 'stock_group', align: 'left', label: 'Grupo de Estoque' },
  { id: 'supplier_name', align: 'left', label: 'Fornecedor' },
  { id: 'quantity_ordered', align: 'right', label: 'Quantidade Pedida' },
  { id: 'order_date', align: 'left', label: 'Data Estimada' },
  { id: 'status', align: 'left', label: 'Status' },
  { id: 'created_at', align: 'left', label: 'Data Criada' },
  { id: 'updated_at', align: 'left', label: 'Data Modificada' }
];

function TabelaCabecalho({ order, orderBy, onRequestSort }) {
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox />
        </TableCell>
        {headCells.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.align}>
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : 'asc'}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
            </TableSortLabel>
          </TableCell>
        ))}
        <TableCell>Ações</TableCell>
      </TableRow>
    </TableHead>
  );
}

TabelaCabecalho.propTypes = {
  numSelected: PropTypes.number.isRequired,
  rowCount: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(['asc', 'desc']).isRequired,
  orderBy: PropTypes.string.isRequired,
  onRequestSort: PropTypes.func.isRequired
};

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) return -1;
  if (b[orderBy] > a[orderBy]) return 1;
  return 0;
}

function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort(array, comparator) {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
}

export default function PurchaseOrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [selected, setSelected] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [openHistoryModal, setOpenHistoryModal] = useState(false);
  const [selectedPurchaseOrderId, setSelectedPurchaseOrderId] = useState(null);
  const [filterStockGroups, setFilterStockGroups] = useState([]);
  const [currentOrder, setCurrentOrder] = useState({
    id: '',
    order_number: '',
    supplier_id: '',
    order_date: '',
    expected_delivery_date: '',
    status: 'pendente',
    total_value: 0,
    items: []
  });
  const [suppliers, setSuppliers] = useState([]);
  const [filterStatus, setFilterStatus] = useState([]);
  const [filterSupplier, setFilterSupplier] = useState([]);
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('id');
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await PurchaseOrderService.getPurchaseOrders();
      setOrders(Array.isArray(data) ? data : []);
      setTotalCount(Array.isArray(data) ? data.length : 0);
    } catch (error) {
      setError('Erro ao carregar pedidos de compra');
      console.error('Erro ao buscar pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const data = await SupplierService.getSuppliers();
      setSuppliers(data);
    } catch (error) {
      setError('Erro ao carregar fornecedores');
      console.error('Erro ao buscar fornecedores:', error);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchSuppliers();
  }, []);

  const filteredOrders = useMemo(() => {
    setPage(0);
    if (!Array.isArray(orders)) return [];
    return orders.filter((order) => {
      // Filter by status
      const matchStatus = filterStatus.length > 0
        ? filterStatus.includes(order.status)
        : true;
      
      // Filter by supplier
      const matchSupplier = filterSupplier.length > 0
        ? filterSupplier.some(id => order.supplier_id === id)
        : true;

      // Filter by stock group
      const matchStockGroup = filterStockGroups.length > 0
        ? filterStockGroups.some(id => order.stock_group_id === id)
        : true;
      
      // Filter by date range
      const orderDate = new Date(order.order_date);
      const matchStartDate = dateRange.start
        ? orderDate >= new Date(dateRange.start)
        : true;
      const matchEndDate = dateRange.end
        ? orderDate <= new Date(dateRange.end + 'T23:59:59')
        : true;
      
      // Filter by search term
      const matchSearch = searchTerm
        ? order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (order.supplier_name && order.supplier_name.toLowerCase().includes(searchTerm.toLowerCase()))
        : true;
      
      return matchStatus && matchSupplier && matchStartDate && matchEndDate && matchSearch && matchStockGroup;
    });
  }, [orders, filterStatus, filterSupplier, dateRange, searchTerm, filterStockGroups]);
  
  const sortedRows = useMemo(() => {
    return stableSort(filteredOrders, getComparator(order, orderBy));
  }, [filteredOrders, order, orderBy]);

  const paginatedRows = sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const novosSelecionados = paginatedRows.map((order) => order.id);
      setSelected(novosSelecionados);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];
    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const handleEdit = (order) => {
    setCurrentOrder(order);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este pedido?')) {
      try {
        await PurchaseOrderService.deletePurchaseOrder(id);
        fetchOrders();
      } catch (error) {
        setError('Erro ao deletar pedido');
        console.error('Erro ao deletar pedido:', error);
      }
    }
  };

  const handleSaveOrder = async (orderData) => {
    try {
      if (currentOrder.id) {
        // Update existing order
        await PurchaseOrderService.updatePurchaseOrder(currentOrder.id, orderData);
      } else {
        // Create new order
        await PurchaseOrderService.createPurchaseOrder(orderData);
      }
      fetchOrders();
      setOpenDialog(false);
    } catch (error) {
      setError('Erro ao salvar pedido');
      console.error('Erro ao salvar pedido:', error);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      
      // Formato YYYY-MM-DD HH:MM:SS
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (error) {
      console.error('Erro ao formatar data:', error);
      return '-';
    }
  };

  const statusColors = {
    pendente: 'warning',
    aprovado: 'success',
    cancelado: 'error',
    entregue: 'info',
    em_transito: 'primary'
  };

  return (
    <Box>
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <DialogOrderEdit
        open={openDialog}
        currentOrder={currentOrder}
        onClose={() => setOpenDialog(false)}
        handleSave={handleSaveOrder}
        suppliers={suppliers}
      />

      <DialogMovementHistoryOrder 
        open={openHistoryModal} 
        onClose={() => setOpenHistoryModal(false)} 
        purchaseOrderId={selectedPurchaseOrderId}
      />

      <ExcelButtonCard data={filteredOrders} fileName="pedidos-de-compra" />

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Autocomplete
          multiple
          style={{ minWidth: 250 }}
          options={orders
            .map((order) => order.stock_group)
            .filter((group, index, self) => group && self.findIndex(g => g.id === group.id) === index)
          }
          value={filterStockGroups}
          onChange={(event, newValue) => {
            const selectedIds = newValue.map(group => group.id);
            setFilterStockGroups(selectedIds);
          }}
          getOptionLabel={(option) => option.name || ''}
          renderTags={(value, getTagProps) =>
            value.map((group, index) => (
              <Chip key={group.id} variant="outlined" label={group.name} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Grupo de Estoque" variant="outlined" />}
        />

        <Autocomplete
          multiple
          style={{ minWidth: 250 }}
          options={['pendente', 'aprovado', 'cancelado', 'entregue', 'em_transito']}
          value={filterStatus}
          onChange={(event, newValue) => setFilterStatus(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Status" variant="outlined" />}
        />

        <Autocomplete
          multiple
          style={{ minWidth: 250 }}
          options={suppliers}
          value={filterSupplier}
          onChange={(event, newValue) => {
            const selectedIds = newValue.map(supplier => supplier.id);
            setFilterSupplier(selectedIds);
          }}
          getOptionLabel={(option) => option.name || ''}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option.id} variant="outlined" label={option.name} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Fornecedor" variant="outlined" />}
        />

        <TextField
          label="Data Inicial"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={dateRange.start}
          onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
          sx={{ minWidth: 180 }}
        />

        <TextField
          label="Data Final"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={dateRange.end}
          onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
          sx={{ minWidth: 180 }}
        />

        <IconButton 
          onClick={fetchOrders}
          color="primary"
          sx={{ 
            border: '1px solid rgba(25, 118, 210, 0.5)',
            '&:hover': {
              backgroundColor: 'rgba(25, 118, 210, 0.04)'
            }
          }}
        >
          <SyncOutlined />
        </IconButton>
      </Box>

      <TableContainer component={Paper}>
        <Table aria-labelledby="tabelaPedidos">
          <TabelaCabecalho 
            numSelected={selected.length} 
            rowCount={paginatedRows.length} 
            onSelectAllClick={handleSelectAllClick} 
            order={order}
            orderBy={orderBy}
            onRequestSort={handleRequestSort}
          />

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                    <CircularProgress />
                  </Box>
                </TableCell>
              </TableRow>
            ) : paginatedRows.length > 0 ? (
              paginatedRows.map((order, index) => {
                const isItemSelected = selected.indexOf(order.id) !== -1;
                return (
                  <TableRow
                    hover
                    onClick={(event) => handleClick(event, order.id)}
                    role="checkbox"
                    aria-checked={isItemSelected}
                    tabIndex={-1}
                    key={order.id}
                    selected={isItemSelected}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isItemSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleClick(event, order.id);
                        }}
                      />
                    </TableCell>
                    <TableCell>{order.id}</TableCell>
                    <TableCell>{order.stock_group?.name}</TableCell>
                    <TableCell>{order.supplier?.name}</TableCell>
                    <TableCell align="right">{order.quantity_ordered}</TableCell>
                    <TableCell>{formatDate(order.estimated_delivery)}</TableCell>
                    <TableCell>
                      <Chip label={order.status} color={statusColors[order.status] || 'default'} variant="outlined" />
                    </TableCell>
                    <TableCell>{formatDate(order.created_at)}</TableCell>
                    <TableCell>{formatDate(order.updated_at)}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEdit(order)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(order.id)}>
                        <DeleteOutlined fontSize="small" />
                      </IconButton>
                      <IconButton onClick={() => {
                        setSelectedPurchaseOrderId(order.id);
                        setOpenHistoryModal(true);
                      }}>
                        <HistoryOutlined fontSize="small" style={{ color: '#1976d2' }} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={9}>
                  <Typography align="center">Nenhum pedido encontrado</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredOrders.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 20]}
      />
    </Box>
  );
}

PurchaseOrderList.propTypes = {};

export { PurchaseOrderList };