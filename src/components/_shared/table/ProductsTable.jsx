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
  Autocomplete
} from '@mui/material';
import StockGroupSelectorModal from '../modal/StockGroupSelectorModal';

const API_BASE_URL = 'http://localhost:8080';

// ... (suas funções de ordenação, TabelaCabecalho, etc.)
// Cabeçalho da Tabela com Checkbox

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

// Funções de ordenação
function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) return -1;
  if (b[orderBy] > a[orderBy]) return 1;
  return 0;
}


// Cabeçalhos da tabela
const headCells = [
  { id: 'sku', align: 'left', disablePadding: false, label: 'SKU' },
  { id: 'title', align: 'left', disablePadding: true, label: 'Título' },
  { id: 'estoque', align: 'right', disablePadding: false, label: 'Estoque' },
  // { id: 'precoPromocional', align: 'right', disablePadding: false, label: 'Preço Promocional' },
  { id: 'categories', align: 'left', disablePadding: false, label: 'Grupo' },
  // { id: 'urlCompra', align: 'left', disablePadding: false, label: 'URL de Compra' }
];


function TabelaCabecalho({ order, orderBy, numSelected, rowCount, onSelectAllClick }) {
  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            inputProps={{ 'aria-label': 'selecionar todos os produtos' }}
          />
        </TableCell>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            align={headCell.align}
            padding={headCell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === headCell.id ? order : false}
          >
            {headCell.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

TabelaCabecalho.propTypes = {
  order: PropTypes.any,
  orderBy: PropTypes.string,
  numSelected: PropTypes.number.isRequired,
  rowCount: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired
};


export default function TabelaProdutos() {
  // Estados para ordenação, seleção, filtros e paginação
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('sku');
  const [produtos, setProdutos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  // Para filtros de stockGroup (categoria, cor, tamanho), se usar seleção múltipla:
  const [filterCategories, setFilterCategories] = useState([]); // array de strings
  const [filterColors, setFilterColors] = useState([]);
  const [filterSizes, setFilterSizes] = useState([]);
  // Para estoque, mantenha os mesmos:
  const [stockOperator, setStockOperator] = useState('igual'); // "maior", "igual" ou "menor"
  const [stockValue, setStockValue] = useState('');
  
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Estados para modais
  const [modalAgruparAberta, setModalAgruparAberta] = useState(false);
  const [modalRemoverAberta, setModalRemoverAberta] = useState(false);
  const [produtoParaRemover, setProdutoParaRemover] = useState(null);
  const [categoriaParaRemover, setCategoriaParaRemover] = useState('');

  // Estados para agrupamento em massa com StockGroup
  const [selectedStockGroup, setSelectedStockGroup] = useState('');
  const [selected, setSelected] = useState([]);

  // Função para buscar produtos do backend com paginação
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/products`, {
        params: {
          search: searchQuery,
          page: page + 1, // backend 1-indexado
          limit: rowsPerPage,
          filtro: filtroCategoria !== 'Todos' ? filtroCategoria : undefined
        }
      });
      setProdutos(response.data.products);
      setTotalCount(response.data.totalCount);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
    setLoading(false);
  };
  // Função para buscar StockGroups do backend


  useEffect(() => {
    fetchProducts();
  }, [searchQuery, page, rowsPerPage, filtroCategoria]);
  // Seleção dos produtos
  // Seleção dos produtos
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const novosSelecionados = produtos.map((p) => p.id);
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

  const isSelected = (id) => selected.indexOf(id) !== -1;
  const handleAbrirModalAgrupar = () => setModalAgruparAberta(true);
  const handleFecharModalAgrupar = () => setModalAgruparAberta(false);
  const handleStockGroupSelect = (sg) => setSelectedStockGroup(sg);

  // Atualiza em massa os produtos selecionados para vincular ao StockGroup selecionado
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

  // Handlers para paginação
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Ordenação e paginação dos produtos (já vêm do backend, mas para segurança, você pode ordenar localmente se necessário)
  const sortedRows = produtos; // Se o backend já ordena, basta usar os produtos retornados
  const paginatedRows = sortedRows;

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
  
  return (
    <Box>
      {/* Área de pesquisa e filtro */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
      <Autocomplete
        multiple
        freeSolo
        style={{ width: '30%' }}
        options={distinctValues(produtos, 'stockGroup.category')}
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
        multiple
        freeSolo
        style={{ width: '30%' }}
        options={distinctValues(produtos, 'stockGroup.color')}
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
        multiple
        freeSolo
        style={{ width: '30%' }}
        options={distinctValues(produtos, 'stockGroup.size')}
        value={filterSizes}
        onChange={(event, newValue) => setFilterSizes(newValue)}
        renderTags={(value, getTagProps) =>
          value.map((option, index) => (
            <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />
          ))
        }
        renderInput={(params) => <TextField {...params} label="Filtrar por Tamanho" variant="outlined" />}
      />
      </Stack>

      {/* Botão para agrupar produtos selecionados */}
      <Box display="flex" sx={{ m: 2, gap: 4, }}>
        <Button variant="contained" onClick={handleAbrirModalAgrupar} disabled={selected.length === 0}>
          Agrupar Produtos Selecionados
        </Button>
              {/* Botão para confirmar agrupamento */}
        <Button
          variant="contained"
          onClick={handleConfirmarAgrupamento}
          disabled={!selectedStockGroup || selected.length === 0}
        >
          Confirmar Agrupamento
        </Button>
      </Box>

      <TableContainer
        sx={{
          width: '100%',
          overflowX: 'hidden',
          position: 'relative',
          display: 'block',
          maxWidth: '100%',
          '& td, & th': { whiteSpace: 'nowrap' }
        }}
      >
        <Table aria-labelledby="tabelaProdutos">
          <TabelaCabecalho
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            rowCount={paginatedRows.length}
            onSelectAllClick={handleSelectAllClick}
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
                    <Link color="secondary">{produto.sku}</Link>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography noWrap>{produto.title}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">{!produto.stockGroup ? `N/D` : produto.stockGroup.stock_value}</TableCell>
                  <TableCell>
                    {produto.stockGroup ? (
                      <Typography variant="body2">
                        {produto.stockGroup.category} {produto.stockGroup.color} {produto.stockGroup.size}
                      </Typography>
                    ) : (
                      <Typography variant="body2">Sem grupo</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Link href={produto.urlCompra} target="_blank" rel="noopener">
                      Acessar
                    </Link>
                  </TableCell>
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
        rowsPerPageOptions={[5, 10, 20]}
      />

      {/* Modal de Seleção de StockGroup */}
      <StockGroupSelectorModal
        open={modalAgruparAberta}
        onClose={handleFecharModalAgrupar}
        onSelect={(sg) => {
          handleStockGroupSelect(sg);
        }}
      />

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

TabelaProdutos.propTypes = {};

export { TabelaProdutos };
