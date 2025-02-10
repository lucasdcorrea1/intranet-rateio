import React, { useState } from 'react';
import PropTypes from 'prop-types';
// Material-UI components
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
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputLabel,
  FormControl,
  Chip,
  TablePagination
} from '@mui/material';
// Third-party
import { NumericFormat } from 'react-number-format';
// Projeto import (supondo que Dot seja um componente que exibe um ponto colorido)
import Dot from 'components/@extended/Dot';

// Função para criar os dados do produto
function criarProduto(id, product_id, sku, title, estoque, precoPromocional, urlCompra, categories = []) {
  return { id, product_id, sku, title, estoque, precoPromocional, urlCompra, categories };
}

// Dados mock iniciais (2 produtos reais)
const produtosIniciais = [
  criarProduto(
    22369442,
    21670257,
    "EET21VV7J8",
    "Câmera segurança wifi ip sem fio 360 com encaixe lampada bocal full HD visão noturna - bivolt",
    20,
    39.9,
    "https://www.vastoexpress.com.br/camera-seguranca-wifi-ip-sem-fio-360-com-encaixe-lampada-bocal-aplicativo-yoosee-ptz-full-hd-visao-noturna-bivolt-64fddb64b0925",
    []
  ),
  criarProduto(
    147846645,
    21670257,
    "1",
    "Teste de Produto",
    20,
    39.9,
    "https://seguro.vastoexpress.com.br/r/SECDYSXVI1",
    []
  )
];

// Geração de 30 produtos adicionais
const produtosAdicionais = [];
for (let i = 0; i < 30; i++) {
  const id = 1000 + i;
  const product_id = 2000 + i;
  const sku = `SKU-${i}`;
  const title = `Produto Mock ${i + 1} com um título bastante longo para testar truncamento`;
  const estoque = Math.floor(Math.random() * 100) + 1;
  const precoPromocional = Number((Math.random() * 100).toFixed(2));
  const urlCompra = `https://exemplo.com/produto/${sku}`;
  // Para atribuir uma categoria inicial de forma alternada:
  const categories = (i % 2 === 0) ? ['Camiseta Preta P'] : [];
  produtosAdicionais.push(criarProduto(id, product_id, sku, title, estoque, precoPromocional, urlCompra, categories));
}

const produtosMock = [...produtosIniciais, ...produtosAdicionais];

// Cabeçalhos da tabela em português
const headCells = [
  { id: 'sku', align: 'left', disablePadding: false, label: 'SKU' },
  { id: 'title', align: 'left', disablePadding: true, label: 'Título' },
  { id: 'estoque', align: 'right', disablePadding: false, label: 'Estoque' },
  { id: 'precoPromocional', align: 'right', disablePadding: false, label: 'Preço Promocional' },
  { id: 'categories', align: 'left', disablePadding: false, label: 'Categorias' },
  { id: 'urlCompra', align: 'left', disablePadding: false, label: 'URL de Compra' }
];

// Funções de ordenação (mantidas)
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

// Cabeçalho da tabela com checkbox para selecionar todos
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

// Componente para exibir o status do produto (exemplo simples)
function ProdutoStatus({ status }) {
  let color;
  let titulo;
  switch (status) {
    case 0:
      color = 'warning';
      titulo = 'Pendente';
      break;
    case 1:
      color = 'success';
      titulo = 'Aprovado';
      break;
    case 2:
      color = 'error';
      titulo = 'Rejeitado';
      break;
    default:
      color = 'primary';
      titulo = 'Nenhum';
  }
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Dot color={color} />
      <Typography>{titulo}</Typography>
    </Stack>
  );
}
ProdutoStatus.propTypes = { status: PropTypes.number.isRequired };

export default function TabelaProdutos() {
  const [order] = useState('asc');
  const [orderBy] = useState('sku');
  const [produtos, setProdutos] = useState(produtosMock);
  const [selected, setSelected] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [modalAgruparAberta, setModalAgruparAberta] = useState(false);
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState([]);
  const [pendingCategorias, setPendingCategorias] = useState([]);
  const [modalRemoverAberta, setModalRemoverAberta] = useState(false);
  const [produtoParaRemover, setProdutoParaRemover] = useState(null);
  const [categoriaParaRemover, setCategoriaParaRemover] = useState('');
  // Estados para paginação
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Opções de categorias disponíveis
  const opcoesCategorias = [
    'Camiseta Preta P',
    'Camiseta Preta M',
    'Camiseta Preta G',
    'Camiseta Branca P',
    'Camiseta Branca M',
    'Camiseta Branca G'
  ];

  // Filtragem dos produtos pela pesquisa e pelo filtro de categoria
  const produtosFiltrados = produtos.filter((produto) => {
    const consulta = searchQuery.toLowerCase();
    const busca =
      produto.sku.toLowerCase().includes(consulta) ||
      produto.title.toLowerCase().includes(consulta) ||
      produto.categories.join(', ').toLowerCase().includes(consulta);
    const filtro = filtroCategoria === 'Todos' ? true : produto.categories.includes(filtroCategoria);
    return busca && filtro;
  });

  // Paginação: calcular os produtos a serem exibidos
  const sortedRows = stableSort(produtosFiltrados, getComparator(order, orderBy));
  const paginatedRows = sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Selecionar/deselecionar todos os produtos filtrados
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const novosSelecionados = produtosFiltrados.map((p) => p.id);
      setSelected(novosSelecionados);
      return;
    }
    setSelected([]);
  };

  // Alternar seleção de um produto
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

  // --- MÓDULO DE AGRUPAMENTO ---
  const handleAbrirModalAgrupar = () => {
    const categoriasIniciais = new Set();
    produtos.forEach((produto) => {
      if (selected.includes(produto.id)) {
        produto.categories.forEach((cat) => categoriasIniciais.add(cat));
      }
    });
    setCategoriasSelecionadas(Array.from(categoriasIniciais));
    setModalAgruparAberta(true);
  };

  const handleFecharModalAgrupar = () => {
    setModalAgruparAberta(false);
  };

  // Se no multiselect for removida uma categoria, intercepta para confirmação
  const handleCategoriasChange = (event) => {
    const novoValor = event.target.value;
    if (categoriasSelecionadas.length > novoValor.length) {
      const removidos = categoriasSelecionadas.filter((cat) => !novoValor.includes(cat));
      const catRemovido = removidos[0];
      setPendingCategorias(novoValor);
      setCategoriaParaRemover(catRemovido);
      setProdutoParaRemover(null);
      setModalRemoverAberta(true);
    } else {
      setCategoriasSelecionadas(novoValor);
    }
  };

  // Modal de confirmação para remoção de categoria
  const handleConfirmarRemoverCategoria = () => {
    if (produtoParaRemover) {
      // Remoção em um produto específico (chip)
      const novosProdutos = produtos.map((produto) => {
        if (produto.id === produtoParaRemover.id) {
          return { ...produto, categories: produto.categories.filter((cat) => cat !== categoriaParaRemover) };
        }
        return produto;
      });
      setProdutos(novosProdutos);
    } else {
      // Remoção no contexto do multiselect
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

  const handleConfirmarAgrupamento = () => {
    const novosProdutos = produtos.map((produto) => {
      if (selected.includes(produto.id)) {
        return { ...produto, categories: categoriasSelecionadas };
      }
      return produto;
    });
    setProdutos(novosProdutos);
    setSelected([]);
    setCategoriasSelecionadas([]);
    setModalAgruparAberta(false);
  };

  // Handlers para paginação
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box>
      {/* Área de pesquisa e filtro */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          label="Pesquisar por SKU, Título ou Categoria"
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          fullWidth
        />
        <FormControl variant="outlined" sx={{ minWidth: 200 }}>
          <InputLabel id="filtro-categoria-label">Filtrar por Categoria</InputLabel>
          <Select
            labelId="filtro-categoria-label"
            label="Filtrar por Categoria"
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
          >
            <MenuItem value="Todos">Todos</MenuItem>
            {opcoesCategorias.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {/* Botão para agrupar produtos selecionados */}
      <Box sx={{ mb: 2 }}>
        <Button variant="contained" onClick={handleAbrirModalAgrupar} disabled={selected.length === 0}>
          Agrupar Produtos Selecionados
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
                    <Box sx={{ maxWidth: 200 }}>
                      <Typography noWrap>{produto.title}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">{produto.estoque}</TableCell>
                  <TableCell align="right">
                    <NumericFormat
                      value={produto.precoPromocional}
                      displayType="text"
                      thousandSeparator="."
                      decimalSeparator=","
                      prefix="R$ "
                    />
                  </TableCell>
                  <TableCell>
                    {produto.categories.length > 0 ? (
                      <Stack direction="row" spacing={1}>
                        {produto.categories.map((cat) => (
                          <Chip
                            key={cat}
                            label={cat}
                            onDelete={(event) => {
                              event.stopPropagation();
                              setProdutoParaRemover(produto);
                              setCategoriaParaRemover(cat);
                              setModalRemoverAberta(true);
                            }}
                          />
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2">Sem categoria</Typography>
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

      {/* Paginação */}
      <TablePagination
        component="div"
        count={produtosFiltrados.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 20]}
      />

      {/* Modal de Agrupamento */}
      <Dialog open={modalAgruparAberta} onClose={handleFecharModalAgrupar} fullWidth maxWidth="sm">
        <DialogTitle>Agrupar Produtos Selecionados</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            IDs dos Produtos Selecionados: {selected.join(', ')}
          </Typography>
          <FormControl fullWidth variant="outlined">
            <InputLabel id="multiselect-categorias-label">Selecionar Categorias</InputLabel>
            <Select
              labelId="multiselect-categorias-label"
              multiple
              value={categoriasSelecionadas}
              onChange={handleCategoriasChange}
              label="Selecionar Categorias"
            >
              {opcoesCategorias.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleFecharModalAgrupar}>Cancelar</Button>
          <Button onClick={handleConfirmarAgrupamento} variant="contained" disabled={categoriasSelecionadas.length === 0}>
            Confirmar Agrupamento
          </Button>
        </DialogActions>
      </Dialog>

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
TabelaCabecalho.propTypes = { order: PropTypes.any, orderBy: PropTypes.string };
ProdutoStatus.propTypes = { status: PropTypes.number };
