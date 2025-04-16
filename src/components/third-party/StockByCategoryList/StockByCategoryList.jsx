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
  Tooltip
} from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { DeleteOutlined, EditOutlined, HistoryOutlined } from '@ant-design/icons';
import api from 'utils/api';
import TableSortLabel from '@mui/material/TableSortLabel';
import DialogCategoryEdit from './_components/DialogEditCategory';
import DialogMovementHistory from './_components/DialogMovementHistory'; // novo componente
import ExcelButtonCard from './_components/ExcelButtonCard';
import StockService from 'services/StockService';
import StockMovement from 'services/StockMovement';
import OrderBuyModal from '../../_shared/modal/OrderBuyModal';
import DialogCategoryCreate from './_components/DialogCreateCategory';
import { Stack } from '@mui/system';
import Alert from '@mui/material/Alert';

const API_URL = 'http://localhost:8080';

// ... funções auxiliares (descendingComparator, getComparator, stableSort) e headCells

const headCells = [
  { id: 'id', align: 'center', disablePadding: false, label: 'ID' },
  { id: 'name', align: 'center', disablePadding: false, label: 'Nome' },
  { id: 'identifier', align: 'center', disablePadding: false, label: 'Identifier' },
  { id: 'category', align: 'center', disablePadding: false, label: 'Categoria' },
  { id: 'color', align: 'center', disablePadding: false, label: 'Cor' },
  { id: 'size', align: 'center', disablePadding: false, label: 'Tamanho' },
  { id: 'stock_value', align: 'center', disablePadding: false, label: 'Estoque' },
  { id: 'minimum_stock', align: 'center', disablePadding: false, label: 'Estoque Mínimo' }
  
];


function TabelaCabecalho({ order, orderBy, numSelected, rowCount, onSelectAllClick, onRequestSort }) {
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            inputProps={{ 'aria-label': 'selecionar todos os grupos' }}
          />
        </TableCell>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            align={"center"}
            padding={headCell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === headCell.id ? order : false}
          >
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
export default function StockByCategoryList() {
  // Estados para os dados e filtragem
  const [stockGroups, setStockGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Estados para seleção (bulk update)
  const [selected, setSelected] = useState([]);
  // Estados para modais
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialogCreate, setOpenDialogCreate] = useState(false);
  const [currentGroup, setCurrentGroup] = useState({
    id: '',
    name: '',
    identifier: '',
    minimumStock: '',
    category: '',
    color: '',
    size: '',
    stock_value: 0
  });
  // Estado para a modal de histórico de movimentações
  const [openHistoryModal, setOpenHistoryModal] = useState(false);
  const [selectedStockGroupId, setSelectedStockGroupId] = useState(null);

  const [openOrderBuyModal, setOpenOrderBuyModal] = useState(false);
  const [selectedForOrderBuy, setSelectedForOrderBuy] = useState(null);
  
  // Estados para os filtros
  const [filterCategory, setFilterCategory] = useState([]);
  const [filterColor, setFilterColor] = useState([]);
  const [filterSize, setFilterSize] = useState([]);
  const [stockOperator, setStockOperator] = useState('igual');
  const [stockValue, setStockValue] = useState('');

  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('id');
  const [error, setError] = useState(null);

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Função para buscar os stock groups do backend
  const fetchStockGroups = async () => {
    setLoading(true);
    try {
      StockService.getStockGroup()
      .then((stockGroups) => {
        setStockGroups(stockGroups);
        setTotalCount(stockGroups.length);
      })
      .catch((error) => {
        console.error('Erro ao buscar StockGroups:', error);
      });
    } catch (error) {
      console.error('Erro ao buscar stock groups:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStockGroups();
  }, []);

  const filteredStockGroups = useMemo(() => {
    setPage(0);
    return stockGroups.filter((sg) => {
      const matchCategory = filterCategory.length > 0
        ? filterCategory.some(val => sg.category?.toLowerCase() === val.toLowerCase())
        : true;
      const matchColor = filterColor.length > 0
        ? filterColor.some(val => sg.color?.toLowerCase() === val.toLowerCase())
        : true;
      const matchSize = filterSize.length > 0
        ? filterSize.some(val => sg.size?.toLowerCase() === val.toLowerCase())
        : true;
      const matchStock = stockValue
        ? (stockOperator === 'igual'
            ? sg.stock_value === Number(stockValue)
            : stockOperator === 'maior'
            ? sg.stock_value > Number(stockValue)
            : sg.stock_value < Number(stockValue))
        : true;
      return matchCategory && matchColor && matchSize && matchStock;
    });
  }, [stockGroups, filterCategory, filterColor, filterSize, stockOperator, stockValue]);
  
  const sortedRows = useMemo(() => {
    return stableSort(filteredStockGroups, getComparator(order, orderBy));
  }, [filteredStockGroups, order, orderBy]);

  const paginatedRows = sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const novosSelecionados = paginatedRows.map((sg) => sg.id);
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

  const handleEdit = (group) => {
    setCurrentGroup(group);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este grupo?')) {
      try {
        await api.delete(`/stockgroups/${id}`);
        fetchStockGroups();
      } catch (error) {
        setError('Erro ao deletar grupo');
        console.error('Erro ao deletar grupo:', error);
      }
    }
  };

  // Função para abrir a modal de histórico, passando o stockGroupId
  const handleViewHistory = (stockGroupId) => {
    setSelectedStockGroupId(stockGroupId);
    setOpenHistoryModal(true);
  };

  const handleCloseEdit = () => {
    setOpenDialog(false);
    setCurrentGroup({
      id: '',
      name: '',
      identifier: '',
      minimumStock: '',
      category: '',
      color: '',
      size: '',
      stock_value: 0
    });
    fetchStockGroups();
  }

  const handleClose = () => {
    setOpenDialogCreate(false);
    setCurrentGroup({
      id: '',
      name: '',
      identifier: '',
      minimumStock: '',
      category: '',
      color: '',
      size: '',
      stock_value: 0
    });

    fetchStockGroups();
  };

  const handleOrderBuyClick = (stockGroupId) => {
    setSelectedForOrderBuy(stockGroupId);
    setOpenOrderBuyModal(true);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };


  const handleNewGroup= () => {
    setCurrentGroup({
      id: '',
      name: '',
      identifier: '',
      minimum_stock: '',
      category: '',
      color: '',
      size: '',
      stock_value: 0,
      
    });
    setOpenDialogCreate(true);
  }

  const handleGetFutureStock = (group) => {
    let quantity = null;
    
    if (group.purchase_orders) {
      for (const order of group.purchase_orders) {
        quantity += order.quantity_ordered;
      }
    }

    return quantity;
  }
  return (
    <Box>
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <DialogCategoryCreate
        open={openDialogCreate}
        currentGroup={currentGroup}
        onClose={() => setOpenDialog(false)}
        handleClose={handleClose}
        handleCreateSuccess={handleClose}
      />

      <DialogCategoryEdit
        open={openDialog}
        currentGroup={currentGroup}
        onClose={() => setOpenDialog(false)}
        handleClose={handleCloseEdit}
      />

      <DialogMovementHistory 
        open={openHistoryModal} 
        onClose={() => setOpenHistoryModal(false)} 
        stockGroupId={selectedStockGroupId} 
      />

      <OrderBuyModal
        open={openOrderBuyModal}
        onClose={handleClose}
        currentGroup={stockGroups.find(g => g.id === selectedForOrderBuy) || {}}
        handleSave={(order) => {
          // Implemente aqui a lógica para salvar a ordem de compra
          console.log('Ordem de compra salva:', order);
          fetchStockGroups(); // Atualiza a lista após criar a ordem
        }}
      />

      <ExcelButtonCard handleNewGroup={handleNewGroup}/>

      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        {/* Filtros já existentes */}
        <Autocomplete
          multiple
          freeSolo
          style={{ width: '30%', marginTop: '12px' }}
          options={distinctValues(stockGroups, 'category')}
          value={filterCategory}
          onChange={(event, newValue) => setFilterCategory(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Categoria" variant="outlined" />}
        />
        <Autocomplete
          multiple
          freeSolo
          style={{ width: '30%', marginTop: '12px' }}
          options={distinctValues(stockGroups, 'color')}
          value={filterColor}
          onChange={(event, newValue) => setFilterColor(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Cor" variant="outlined" />}
        />
        <Autocomplete
          multiple
          freeSolo
          style={{ width: '30%', marginTop: '12px' }}
          options={distinctValues(stockGroups, 'size')}
          value={filterSize}
          onChange={(event, newValue) => setFilterSize(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Tamanho" variant="outlined" />}
        />
        <FormControl variant="outlined" sx={{ minWidth: 150 }}>
          <InputLabel id="stock-operator-label">Estoque</InputLabel>
          <Select
            labelId="stock-operator-label"
            label="Estoque"
            value={stockOperator}
            onChange={(e) => setStockOperator(e.target.value)}
          >
            <MenuItem value="igual">Igual</MenuItem>
            <MenuItem value="maior">Maior</MenuItem>
            <MenuItem value="menor">Menor</MenuItem>
          </Select>
        </FormControl>
        <TextField
          label="Valor de Estoque"
          variant="outlined"
          type="number"
          value={stockValue}
          onChange={(e) => setStockValue(e.target.value)}
        />
      </Box>

      <TableContainer component={Paper}>
        <Table aria-labelledby="tabelaGrupos">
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
                  <Typography align="center">Carregando...</Typography>
                </TableCell>
              </TableRow>
            ) : paginatedRows.length > 0 ? (
              paginatedRows.map((group, index) => {
                const isItemSelected = selected.indexOf(group.id) !== -1;
                const labelId = `checkbox-${index}`;
                const quantity = handleGetFutureStock(group);
                return (
                  <TableRow
                    hover
                    onClick={(event) => handleClick(event, group.id)}
                    role="checkbox"
                    aria-checked={isItemSelected}
                    tabIndex={-1}
                    key={group.id}
                    selected={isItemSelected}
                    sx={{ cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isItemSelected}
                        inputProps={{ 'aria-labelledby': labelId }}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleClick(event, group.id);
                        }}
                      />
                    </TableCell>
                    <TableCell>{group.id}</TableCell>
                    <TableCell>{group.name}</TableCell>
                    <TableCell>{group.identifier}</TableCell>
                    <TableCell>{group.category}</TableCell>
                    <TableCell>{group.color}</TableCell>
                    <TableCell>{group.size}</TableCell>

                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                        <Typography fontWeight={600}>{group.stock_value}</Typography>

                        {quantity > 0 && (
                          <Tooltip
                            title={`Pedido aguardando ser entregue`}
                            arrow
                            placement="top"
                          >
                            <Typography
                              variant="caption"
                              color="primary"
                              sx={{ cursor: 'pointer', fontWeight: 500 }}
                            >
                              (+{quantity})
                            </Typography>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell align='center'>{group.minimum_stock}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEdit(group)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(group.id)}>
                        <DeleteOutlined fontSize="small" />
                      </IconButton>
                      <IconButton onClick={() => handleViewHistory(group.id)}>
                        <HistoryOutlined fontSize="small" style={{ color: '#1976d2' }} />
                      </IconButton>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handleOrderBuyClick(group.id)}
                        disabled={group.stock_value > 5}
                        sx={{
                          ml: 1,
                          color: group.stock_value <= 5 ? 'primary.main' : 'text.disabled',
                          borderColor: group.stock_value <= 5 ? 'primary.main' : 'text.disabled'
                        }}
                      >
                        Order Buy
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8}>
                  <Typography align="center">Nenhum grupo encontrado</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredStockGroups.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 20]}
      />

      {/* Modal de Histórico de Movimentações */}
      <DialogMovementHistory 
        open={openHistoryModal} 
        onClose={() => setOpenHistoryModal(false)} 
        stockGroupId={selectedStockGroupId} 
      />
    </Box>
  );
}

function distinctValues(array, field) {
  const set = new Set();
  array.forEach((item) => {
    if (item[field]) set.add(item[field]);
  });
  return Array.from(set);
}

StockByCategoryList.propTypes = {};

export { StockByCategoryList };
