import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Box,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Checkbox,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  TablePagination,
  Autocomplete,
  Paper,
  TableSortLabel,
  IconButton,
} from '@mui/material';
import StockGroupSelectorModal from '../../_shared/modal/StockGroupSelectorModal';

import DialogCategoryEdit from '../StockByCategoryList/_components/DialogEditCategory';

import {
  CloseCircleFilled,
  SearchOutlined
} from '@ant-design/icons';

import api from 'utils/api';
import StockService from 'services/StockService';
import ProductService from 'services/ProductService';
import SyncButtonsCard from './_components/SyncButtonCard';

const API_BASE_URL = 'http://localhost:8080';

function distinctValues(array, fieldPath) {
  const set = new Set();
  array.forEach((item) => {
    const fields = fieldPath.split('.');
    let value = item;
    fields.forEach((field) => {
      value = value ? value[field] : undefined;
    });
    if (value) set.add(value);
  });
  return Array.from(set);
}

const headCells = [
  { id: 'sku', align: 'left', disablePadding: false, label: 'SKU' },
  { id: 'title', align: 'left', disablePadding: true, label: 'Título' },
  { id: 'status', align: 'right', disablePadding: false, label: 'Status' },
  { id: 'estoque', align: 'right', disablePadding: false, label: 'Estoque' },
  { id: 'categories', align: 'left', disablePadding: false, label: 'Grupo' },
];

function TabelaCabecalho({ order, orderBy, numSelected, rowCount, onSelectAllClick, onRequestSort, allSelected }) {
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
            checked={allSelected}
            onChange={onSelectAllClick}
            inputProps={{ 'aria-label': 'selecionar todos os grupos' }}
          />
        </TableCell>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            align={headCell.align}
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
  onRequestSort: PropTypes.func.isRequired,
  allSelected: PropTypes.bool.isRequired
};

export default function ProductsList() {
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('sku');
  const [produtos, setProdutos] = useState([]);
// Logo após os outros estados:
  const [stockGroupsData, setStockGroupsData] = useState([]);
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    filterCategories: [],
    filterColors: [],
    filterSizes: [],
    stockOperator: 'igual',
    stockValue: '',
    filtroCategoria: 'Todos'
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategories, setFilterCategories] = useState([]);
  const [filterColors, setFilterColors] = useState([]);
  const [filterSizes, setFilterSizes] = useState([]);

  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [modalAgruparAberta, setModalAgruparAberta] = useState(false);
  const [modalRemoverAberta, setModalRemoverAberta] = useState(false);
  const [produtoParaRemover, setProdutoParaRemover] = useState(null);
  const [categoriaParaRemover, setCategoriaParaRemover] = useState('');

  const [selectedStockGroup, setSelectedStockGroup] = useState('');
  const [selected, setSelected] = useState([]);

  const [dialogCategoryOpen, setDialogCategoryOpen] = useState(false);
  const [groupToEdit, setGroupToEdit] = useState(null);
  

  const [stockOperator, setStockOperator] = useState('igual');
  const [stockValue, setStockValue] = useState('');


  const handleOpenDialogCategory = (group) => {
    setGroupToEdit(group);
    setDialogCategoryOpen(true);
  };
  
  const handleCloseDialogCategory = () => {
    setDialogCategoryOpen(false);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      ProductService.getProducts({
        search: appliedFilters.search,
          filterCategory: appliedFilters.filterCategories,
          filterColor: appliedFilters.filterColors,
          filterSize: appliedFilters.filterSizes,
          stockOperator: appliedFilters.stockOperator,
          stockValue: appliedFilters.stockValue,
          page: page + 1, // backend 1-indexado
          limit: rowsPerPage,
          filtro: appliedFilters.filtroCategoria !== 'Todos' ? appliedFilters.filtroCategoria : undefined
      })
        .then((res) => {
          setProdutos(res.products);
          setTotalCount(res.totalCount);
        })
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts().then(() => {
      setLoading(false);
    })
  
  }, [appliedFilters, page, rowsPerPage]);

  
  const fetchStockGroupsData = async () => {
    try {
      StockService.getStockGroup()
        .then((stockGroups) => {
          setStockGroupsData(stockGroups)
        })
        .catch((error) => {
          console.error('Erro ao buscar StockGroups:', error);
        });
    } catch (error) {
      console.error('Erro ao buscar stock groups para filtros:', error);
    }
  };

  useEffect(() => {
    fetchStockGroupsData();
  }, []);

  const handleSaveStockMovement = async (movement) => {
    try {
      StockService.updateStockGroupMovement(movement)
        .then((res) => {
          fetchProducts();
        }).finally(() => {
          setDialogCategoryOpen(false);
        })

    } catch (error) {
      console.error('Erro ao salvar grupo:', error);
    }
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

  const isSelected = (id) => selected.indexOf(id) !== -1;
  const handleAbrirModalAgrupar = () => setModalAgruparAberta(true);
  const handleFecharModalAgrupar = () => setModalAgruparAberta(false);
  const handleStockGroupSelect = (sg) => setSelectedStockGroup(sg);

  const handleConfirmarAgrupamento = async () => {
    if (!selectedStockGroup) return;
    try {
      await axios.put(`${API_BASE_URL}/products/bulk-stock-group`, {
        product_ids: selected,
        stock_group_id: selectedStockGroup.id
      });
      fetchProducts();
      setSelected([]);
      setSelectedStockGroup(null);
      setModalAgruparAberta(false);
    } catch (error) {
      console.error('Erro ao atualizar grupo em massa:', error);
    }
  };

  const handleCancelaAgrupamento = () => {
    setSelectedStockGroup(null);
  }

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const sortedRows = produtos; 
  const paginatedRows = sortedRows;

  const allSelectedCurrentPage = paginatedRows.length > 0 && paginatedRows.every((item) => selected.includes(item.id));

  const handleSelectAllClick = (event) => {
    const currentIds = paginatedRows.map((sg) => sg.id);
    if (event.target.checked) {
      // Adiciona os IDs da página atual aos já selecionados, sem duplicatas.
      const newSelected = Array.from(new Set([...selected, ...currentIds]));
      setSelected(newSelected);
    } else {
      // Remove os IDs da página atual do array global.
      const newSelected = selected.filter((id) => !currentIds.includes(id));
      setSelected(newSelected);
      setSelectedStockGroup(null);
    }
  };

  const handleConfirmarRemoverCategoria = () => {
    if (produtoParaRemover) {
      const novosProdutos = produtos.map((produto) => {
        if (produto.id === produtoParaRemover.id) {
          return { ...produto, categories: produto.categories.filter((cat) => cat !== categoriaParaRemover) };
        }
        return produto;
      });
      setProdutos(novosProdutos);
    } else {
      setCategoriasSelecionadas(pendingCategorias);
      setPendingCategorias([]);
    }
    setModalRemoverAberta(false);
    setProdutoParaRemover(null);
    setCategoriaParaRemover('');
  };

  const handleCancelarRemoverCategoria = () => {
    setPendingCategorias([]);
    setModalRemoverAberta(false);
  };

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <Box>
      <SyncButtonsCard />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          style={{ width: '30%', height: '32px' }}
          label="Pesquisar por SKU, Título ou Categoria"
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          fullWidth
        />
        <Autocomplete
          freeSolo
          style={{ width: '30%' }}
          options={distinctValues(stockGroupsData, 'category')}
          value={filterCategories}
          onChange={(event, newValue) => setFilterCategories(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Categoria" variant="outlined" />}
        />
        <Autocomplete
          freeSolo
          style={{ width: '30%' }}
          options={distinctValues(stockGroupsData, 'color')}
          value={filterColors}
          onChange={(event, newValue) => setFilterColors(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Cor" variant="outlined" />}
        />
        <Autocomplete
          freeSolo
          style={{ width: '30%' }}
          options={distinctValues(stockGroupsData, 'size')}
          value={filterSizes}
          onChange={(event, newValue) => setFilterSizes(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => (
              <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
            ))
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Tamanho" variant="outlined" />}
        />
        {/* <FormControl variant="outlined" sx={{ minWidth: 150 }}>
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
        /> */}
        {/* Botão de busca */}
        <IconButton
          color="primary"
          onClick={() =>
            setAppliedFilters({
              search: searchQuery,
              filterCategories: filterCategories,
              filterColors: filterColors,
              filterSizes: filterSizes,
              stockOperator: stockOperator,
              stockValue: stockValue,
              filtroCategoria: filtroCategoria
            })
          }
        >
          <SearchOutlined />
        </IconButton>
      </Stack>


      <Box display="flex" sx={{ m: 2, gap: 4, }}>
        <Button variant="contained" onClick={handleAbrirModalAgrupar} disabled={selected.length === 0}>
          Agrupar Produtos Selecionados
        </Button>
        {selected.length > 0 && !selectedStockGroup && (
          <Box display="flex" alignItems="center" gap={2}>
            <Chip
              label={`Selecionados: ${selected.length}`}
              onDelete={() => setSelected([])}
              deleteIcon={<CloseCircleFilled />}
              color="primary"
              variant="outlined"
            />
          </Box>
        )}
          {selected.length > 0 && selectedStockGroup && (
            <Box display="flex" alignItems="center" gap={2}>
              <Typography
                variant="body1"
                display="flex"
                gap={0.5}
              >
                Agrupando 
                <Typography
                  fontWeight="bold"
                  color="primary">{selected.length}
                </Typography>
                produtos à categoria
                <Typography
                  display="flex"
                  gap={0.5}
                  fontWeight="bold"
                  color="primary"
                >
                  {`${selectedStockGroup.category} ${selectedStockGroup.color} ${selectedStockGroup.size}`}
                  <Typography variant='subtitle2' color="black" fontWeight="light">({selectedStockGroup.id})</Typography>
                </Typography>
              </Typography>
              <Button
                variant="contained"
                color="success"
                onClick={handleConfirmarAgrupamento}
                disabled={!selectedStockGroup || selected.length === 0}
              >
                Salvar
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={handleCancelaAgrupamento}
                disabled={!selectedStockGroup || selected.length === 0}
              >
                Cancelar
              </Button>
            </Box>
          )}
        
      </Box>

      <TableContainer
        component={Paper}
        sx={{
          width: '100%',
          overflowX: 'hidden',
          position: 'relative',
          display: 'block',
          maxWidth: '100%',
          '& td, & th': { whiteSpace: 'nowrap' }
        }}
      >
        <Table aria-labelledby="ProductsList">
        <TabelaCabecalho 
          order={order}
          orderBy={orderBy}
          numSelected={selected.length}
          rowCount={paginatedRows.length}
          onSelectAllClick={handleSelectAllClick}
          onRequestSort={handleRequestSort}
          allSelected={allSelectedCurrentPage}
        />

          <TableBody>
            {paginatedRows.map((produto, index) => {
              const isItemSelected = isSelected(produto.id);
              const labelId = `checkbox-${index}`;
              return (
                <TableRow
                  hover
                  onClick={(event) => handleClick(event, produto.id)}
                  role="checkbox"
                  aria-checked={isItemSelected}
                  tabIndex={-1}
                  key={produto.id}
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
                        handleClick(event, produto.id);
                      }}
                    />
                  </TableCell>
                  <TableCell component="th" id={labelId} scope="row">
                    <Typography>{produto.sku}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography noWrap>{produto.title}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">{produto.status === 'active'? 'Ativo' : 'Rascunho'}</TableCell>
                  <TableCell align="right">{!produto.stockGroup ? `N/D` : produto.stockGroup.stock_value}</TableCell>
                  <TableCell>
                    {produto.stockGroup ? (
                      <Link
                        component="button"
                        variant="body2"
                        onClick={() => handleOpenDialogCategory(produto.stockGroup)}
                      >
                        {produto.stockGroup.category} {produto.stockGroup.color} {produto.stockGroup.size}
                      </Link>
                    ) : (
                      <Typography variant="body2">Sem grupo</Typography>
                    )}
                  </TableCell>

                  {/* <TableCell>
                    <Link href={produto.urlCompra} target="_blank" rel="noopener">
                      Acessar
                    </Link>
                  </TableCell> */}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Paginação (server-side) */}
      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 20, 50, 70, 100]}
      />

      {/* Modal de Seleção de StockGroup */}
      <StockGroupSelectorModal
        open={modalAgruparAberta}
        onClose={handleFecharModalAgrupar}
        onSelect={(sg) => {
          handleStockGroupSelect(sg);
        }}
      />

    {dialogCategoryOpen && groupToEdit && (
      <DialogCategoryEdit
        open={dialogCategoryOpen}
        isEditing={true}
        currentGroup={groupToEdit}
        setCurrentGroup={setGroupToEdit}
        onClose={handleCloseDialogCategory}
        handleSave={handleSaveStockMovement}
      />
    )}


      {/* Modal de Confirmação para Remoção de Categoria */}
      <Dialog open={modalRemoverAberta} onClose={handleCancelarRemoverCategoria} fullWidth maxWidth="xs">
        <DialogTitle>Confirmar Remoção</DialogTitle>
        <DialogContent>
          {produtoParaRemover ? (
            <Typography>
              Deseja remover a categoria <strong>{categoriaParaRemover}</strong> do produto <strong>{produtoParaRemover.title}</strong>?
            </Typography>
          ) : (
            <Typography>
              Deseja remover a categoria <strong>{categoriaParaRemover}</strong>?
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelarRemoverCategoria}>Cancelar</Button>
          <Button onClick={handleConfirmarRemoverCategoria} variant="contained">
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

ProductsList.propTypes = {};

export { ProductsList };
