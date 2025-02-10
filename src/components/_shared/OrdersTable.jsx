import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Button,
  Grid,
  Stack,
  Typography,
  Box,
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
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material';
import TablePagination from '@mui/material/TablePagination';
import MainCard from 'components/MainCard';
import Dot from 'components/@extended/Dot';
import ProductListCard from './ProductListCard';
import StockByCategoryCard from './StockByCategoryCard';
// ----- MOCKS -----

// Função para criar produtos com estoque e categorias
function criarProduto(id, product_id, sku, title, estoque, precoPromocional, urlCompra, categories = []) {
  return { id, product_id, sku, title, estoque, estoqueAnterior: estoque, precoPromocional, urlCompra, categories };
}

// Opções de categorias
const opcoesCategorias = [
  'Camiseta Preta P',
  'Camiseta Preta M',
  'Camiseta Preta G',
  'Camiseta Branca P',
  'Camiseta Branca M',
  'Camiseta Branca G'
];
const produtosIniciais = [
  criarProduto(
    22369442,
    21670257,
    "EET21VV7J8",
    "Câmera segurança wifi ip sem fio 360 com encaixe lampada bocal full HD visão noturna - bivolt",
    20,
    39.9,
    "https://www.vastoexpress.com.br/camera-seguranca-wifi-ip-sem-fio-360-com-encaixe-lampada-bocal-aplicativo-yoosee-ptz-full-hd-visao-noturna-bivolt-64fddb64b0925",
    ["Camiseta Preta P"]
  ),
  criarProduto(
    147846645,
    21670257,
    "1",
    "Teste de Produto",
    20,
    39.9,
    "https://seguro.vastoexpress.com.br/r/SECDYSXVI1",
    ["Camiseta Branca M"]
  )
];

const produtosAdicionais = [];
for (let i = 0; i < 30; i++) {
  const id = 1000 + i;
  const product_id = 2000 + i;
  const sku = `SKU-${i}`;
  const title = `Produto Mock ${i + 1} com um título bastante longo para testar truncamento`;
  const estoque = Math.floor(Math.random() * 100) + 1;
  const precoPromocional = Number((Math.random() * 100).toFixed(2));
  const urlCompra = `https://exemplo.com/produto/${sku}`;
  const categories = (i % 2 === 0) ? ['Camiseta Preta M'] : ['Camiseta Branca G'];
  produtosAdicionais.push(criarProduto(id, product_id, sku, title, estoque, precoPromocional, urlCompra, categories));
}
const produtosMock = [...produtosIniciais, ...produtosAdicionais];

// Dados Mock de Pedidos – cada pedido possui um campo quantidadeVendida e removedInfo (inicialmente null)
const ordersMock = [
  {
    id: 98145312,
    number: 730678648797127,
    created_at: "2023-10-26 13:42:49",
    value_total: 447.08,
    status: "Pagamento não aprovado",
    public_url: "https://api.dooki.com.br/v2/public/orders/c1-f906bdd32ad7da9c4592f90851b0d945",
    sku: "SKU-6",
    quantidadeVendida: 15,
    removedInfo: [
      { targetSku: "SKU-10", quantidade: 8, estoqueAnterior: 30, estoqueAtual: 22 },
      { targetSku: "SKU-12", quantidade: 7, estoqueAnterior: 25, estoqueAtual: 18 }
    ]
  },
  {
    id: 97520807,
    number: 730678159956384,
    created_at: "2023-10-26 13:42:38",
    value_total: 239.9,
    status: "Cancelado",
    public_url: "https://api.dooki.com.br/v2/public/orders/c1-38b0bc0a04ef3a4cb6618a5ba1712e7b",
    sku: "SKU-1",
    quantidadeVendida: 5,
    removedInfo: null
  },
  {
    id: 96798215,
    number: 730678954786173,
    created_at: "2023-10-17 21:58:00",
    value_total: 133.07,
    status: "Cancelado",
    public_url: "https://api.dooki.com.br/v2/public/orders/shopify-c1-92341a4fbcc92f173f9720bc0c3a1a62",
    sku: "SKU-2",
    quantidadeVendida: 12,
    removedInfo: [
      { targetSku: "SKU-5", quantidade: 12, estoqueAnterior: 50, estoqueAtual: 38 }
    ]
  },
  {
    id: 96024922,
    number: 730678846193146,
    created_at: "2023-09-29 14:22:32",
    value_total: 95.43,
    status: "Entregue",
    public_url: "https://api.dooki.com.br/v2/public/orders/shopify-c1-92341a4fbcc92f173f9720bc0c3a1a62",
    sku: "SKU-3",
    quantidadeVendida: 8,
    removedInfo: null
  },
  {
    id: 95312332,
    number: 730678782087974,
    created_at: "2023-09-19 20:38:44",
    value_total: 254.34,
    status: "Cancelado",
    public_url: "https://api.dooki.com.br/v2/public/orders/shopify-c1-e930cc1fe8b1501e8101e2758d134876",
    sku: "SKU-4",
    quantidadeVendida: 20,
    removedInfo: null
  },
  {
    id: 96204899,
    number: 730678602195809,
    created_at: "2023-10-17 21:05:58",
    value_total: 104.35,
    status: "Cancelado",
    public_url: "https://api.dooki.com.br/v2/public/orders/shopify-c1-92341a4fbcc92f173f9720bc0c3a1a62",
    sku: "SKU-5",
    quantidadeVendida: 7,
    removedInfo: null
  }
];

// ----- SalesTable -----
// A tabela de pedidos exibe as colunas básicas e, na coluna "Rateio", mostra os chips com a relação: SKU: quantidade (Restou: estoqueAtual)
function SalesTable({ orders, produtos, onRemoverEstoque, onVerRateio }) {
  const getProdutoBySKU = (sku) => produtos.find((prod) => prod.sku === sku);
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
            <TableCell>Pedido</TableCell>
            <TableCell>Data</TableCell>
            <TableCell align="right">Valor Total</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>SKU Original</TableCell>
            <TableCell>Categoria Atual</TableCell>
            <TableCell>Estoque (Antes – Atual)</TableCell>
            <TableCell>Rateio</TableCell>
            <TableCell>Ações</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => {
            const prod = getProdutoBySKU(order.sku);
            const categoriaAtual = prod ? prod.categories.join(', ') : '-';
            const estoqueDisplay = prod ? `${prod.estoqueAnterior} – ${prod.estoque}` : '-';
            const rateioDisplay =
              order.removedInfo && order.removedInfo.length > 0 ? (
                <Stack direction="row" spacing={1}>
                  {order.removedInfo.map((item, idx) => {
                    const ratio = item.quantidade / item.estoqueAnterior;
                    const chipColor = ratio >= 0.5 ? "error" : "success";
                    return (
                      <Chip
                        sx={{height: 50}}
                        dange
                        key={idx}
                        label={<div >
                          Removido {item.quantidade} itens 
                          <br/>
                          {item.targetSku}
                          </div>
                        }
                        size="small"
                        color={'error'}
                      />
                    );
                  })}
                </Stack>
              ) : (
                '-'
              );
            return (
              <TableRow key={order.id} sx={{ borderBottom: '1px solid #ddd' }}>
                <TableCell>#{order.number}</TableCell>
                <TableCell>{order.created_at}</TableCell>
                <TableCell align="right">R$ {order.value_total.toFixed(2)}</TableCell>
                <TableCell>{order.status}</TableCell>
                <TableCell>{order.sku}</TableCell>
                <TableCell>{categoriaAtual}</TableCell>
                <TableCell>{estoqueDisplay}</TableCell>
                <TableCell>{rateioDisplay}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Button variant="outlined" size="small" onClick={() => onRemoverEstoque(order)}>
                      Remover Estoque
                    </Button>
                    {order.removedInfo && order.removedInfo.length > 0 && (
                      <Button variant="outlined" size="small" onClick={() => onVerRateio(order)}>
                        Ver Rateio
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
}

SalesTable.propTypes = {
  orders: PropTypes.array.isRequired,
  produtos: PropTypes.array.isRequired,
  onRemoverEstoque: PropTypes.func.isRequired,
  onVerRateio: PropTypes.func.isRequired
};

// ----- ModalRateio -----
// Modal para exibir os detalhes do rateio em uma tabela
function ModalRateio({ open, onClose, order, produtos }) {
  const getProdutoBySKU = (sku) => produtos.find((prod) => prod.sku === sku);
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Detalhes do Rateio para Pedido #{order?.number}</DialogTitle>
      <DialogContent>
        {order && order.removedInfo && order.removedInfo.length > 0 ? (
          <Box sx={{ overflowX: 'auto', mt: 1 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell>Nome do Produto</TableCell>
                  <TableCell>SKU</TableCell>
                  <TableCell>Estoque Referência</TableCell>
                  <TableCell>Itens Removidos</TableCell>
                  <TableCell>Estoque Atual</TableCell>
                  <TableCell>Ação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.removedInfo.map((item, index) => {
                  const prod = getProdutoBySKU(item.targetSku);
                  return (
                    <TableRow key={index}>
                      <TableCell>{prod ? prod.title : '-'}</TableCell>
                      <TableCell>{item.targetSku}</TableCell>
                      <TableCell>{item.estoqueAnterior}</TableCell>
                      <TableCell>{item.quantidade}</TableCell>
                      <TableCell>{item.estoqueAtual}</TableCell>
                      <TableCell>
                        {prod ? (
                          <Button variant="outlined" size="small" href={prod.urlCompra} target="_blank">
                            Acessar
                          </Button>
                        ) : '-'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        ) : (
          <Typography variant="body2">Não há dados de rateio para este pedido.</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  );
}

ModalRateio.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  order: PropTypes.object,
  produtos: PropTypes.array.isRequired
};


// --- Tela de Vendas ---
export default function TelaVendas() {
  const [orders, setOrders] = useState(ordersMock);
  const [produtos, setProdutos] = useState(produtosMock);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [modalAberta, setModalAberta] = useState(false);
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);
  // Usaremos inputQuantidade para o valor a remover; se não for informado, usamos a quantidadeVendida do pedido
  const [inputQuantidade, setInputQuantidade] = useState(0);
  // Categoria para remoção
  const [categoriaRemocao, setCategoriaRemocao] = useState('');
  
  // Calcula o total de estoque disponível para a categoria selecionada (entre todos os produtos, inclusive o do pedido)
  const totalEstoqueDisponivel = categoriaRemocao
    ? produtos
        .filter((prod) => prod.categories.includes(categoriaRemocao))
        .reduce((acc, prod) => acc + prod.estoque, 0)
    : 0;

  // Handlers de paginação
  // Ao clicar em "Remover Estoque", abre a modal e preenche o inputQuantidade com o valor vendido do pedido
  const handleRemoverEstoque = (order) => {
    setPedidoSelecionado(order);
    setInputQuantidade(order.quantidadeVendida || 0);
    const prod = produtos.find((p) => p.sku === order.sku);
    if (prod) {
      // Se o produto tiver apenas uma categoria, preenche; se tiver mais, o usuário escolherá
      setCategoriaRemocao(prod.categories.length === 1 ? prod.categories[0] : '');
    } else {
      setCategoriaRemocao('');
    }
    setModalAberta(true);
    setModalRemoverOpen(true);
  };

  const handleFecharModal = () => {
    setModalAberta(false);
    setPedidoSelecionado(null);
    setInputQuantidade(0);
    setCategoriaRemocao('');
  };

  // Nova lógica de remoção com consumo de estoque:
  // - Calcula a quantidade efetiva Q a remover (usando o valor do inputQuantidade)
  // - Filtra candidatos: todos os produtos que possuem a categoria (incluindo o próprio SKU, se for necessário)
  // - Se Q < 10: seleciona 1 candidato aleatório e remove Q dele.
  // - Se Q >= 10: seleciona os 2 candidatos com maior estoque e distribui Q igualmente.
  // - Atualiza cada candidato (registrando estoqueAnterior e novo estoque) e atualiza o pedido com removedInfo (array com rateio).
  const handleConfirmarRemocao = () => {
    if (!pedidoSelecionado || !categoriaRemocao || !inputQuantidade) return;
    const Q = Number(inputQuantidade);
    // Filtra candidatos com a categoria, sem excluir nenhum (inclusive o do próprio SKU)
    const candidatos = produtos.filter((prod) => prod.categories.includes(categoriaRemocao));
    if (candidatos.length === 0) {
      alert("Nenhum produto encontrado com a categoria selecionada.");
      return;
    }
    // Se o total disponível for menor que Q, usaremos QEffective = total disponível
    const totalDisponivel = candidatos.reduce((acc, prod) => acc + prod.estoque, 0);
    const QEffective = Math.min(Q, totalDisponivel);
    let rateio = [];
    let produtosAtualizados = [...produtos];
    if (QEffective < 10) {
      // Seleciona 1 candidato aleatório dentre os candidatos
      const idx = Math.floor(Math.random() * candidatos.length);
      const candidate = candidatos[idx];
      const quantidadeRemovida = QEffective;
      const estoqueAnterior = candidate.estoque;
      const novoEstoque = Math.max(candidate.estoque - quantidadeRemovida, 0);
      rateio = [{
        targetSku: candidate.sku,
        quantidade: quantidadeRemovida,
        estoqueAnterior,
        estoqueAtual: novoEstoque
      }];
      produtosAtualizados = produtosAtualizados.map((prod) =>
        prod.sku === candidate.sku ? { ...prod, estoqueAnterior: prod.estoque, estoque: novoEstoque } : prod
      );
    } else {
      // QEffective >= 10: Seleciona os 2 candidatos com maior estoque (ou 1 se só houver)
      let selectedCandidates;
      if (candidatos.length >= 2) {
        selectedCandidates = [...candidatos].sort((a, b) => b.estoque - a.estoque).slice(0, 2);
      } else {
        selectedCandidates = [candidatos[0]];
      }
      const n = selectedCandidates.length;
      const base = Math.floor(QEffective / n);
      const remainder = QEffective % n;
      rateio = selectedCandidates.map((prod, index) => {
        const quantidadeRemovida = base + (index < remainder ? 1 : 0);
        const estoqueAnterior = prod.estoque;
        const novoEstoque = Math.max(prod.estoque - quantidadeRemovida, 0);
        return {
          targetSku: prod.sku,
          quantidade: quantidadeRemovida,
          estoqueAnterior,
          estoqueAtual: novoEstoque
        };
      });
      selectedCandidates.forEach((candidate) => {
        const rateioItem = rateio.find((item) => item.targetSku === candidate.sku);
        produtosAtualizados = produtosAtualizados.map((prod) =>
          prod.sku === candidate.sku ? { ...prod, estoqueAnterior: prod.estoque, estoque: rateioItem.estoqueAtual } : prod
        );
      });
    }
    // Atualiza o pedido com as informações do rateio
    const ordersAtualizados = orders.map((ord) =>
      ord.id === pedidoSelecionado.id ? { ...ord, removedInfo: rateio } : ord
    );
    setProdutos(produtosAtualizados);
    setOrders(ordersAtualizados);
    handleFecharModal();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedOrders = orders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);


  const [modalRateioOpen, setModalRateioOpen] = useState(false);
  const [modalRemoverOpen, setModalRemoverOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Handlers de paginação


  // Abre a modal para remoção de estoqu

  // Abre a modal para visualizar os dados de rateio
  const handleVerRateio = (order) => {
    setSelectedOrder(order);
    setModalRateioOpen(true);
  };

  const handleFecharModalRateio = () => {
    setModalRateioOpen(false);
    setSelectedOrder(null);
  };
  return (
    <Grid container spacing={2}>
      {/* Cabeçalho */}
      {/* Modal para visualizar o rateio */}
      {selectedOrder && (
        <ModalRateio open={modalRateioOpen} onClose={handleFecharModalRateio} order={selectedOrder} produtos={produtos} />
      )}

      <Grid container spacing={2}>
        {/* <Grid item xs={12} sm={6}>
          <ProductListCard produtos={produtos} />
        </Grid> */}
        <Grid item xs={12} sm={12}>
          <StockByCategoryCard produtos={produtos} />
        </Grid>
      </Grid>
      {/* Tabela de Pedidos */}
      <Grid item xs={12}>
        <MainCard sx={{ mt: 2 }} content={false}>
          <SalesTable   orders={paginatedOrders}
            produtos={produtos}
            onRemoverEstoque={handleRemoverEstoque}
            onVerRateio={handleVerRateio} />
          <TablePagination
            component="div"
            count={orders.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[3, 5, 10]}
          />
        </MainCard>
      </Grid>
      
      {/* Modal para Remoção de Estoque */}
      <Dialog open={modalAberta} onClose={handleFecharModal} fullWidth maxWidth="sm">
        <DialogTitle>Remover Estoque de Grupo</DialogTitle>
        <DialogContent>
          {pedidoSelecionado && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Typography>
                SKU Original: <strong>{pedidoSelecionado.sku}</strong>
              </Typography>
              <FormControl variant="outlined" fullWidth>
                <InputLabel id="categoria-remocao-label">Categoria para Remoção</InputLabel>
                <Select
                  labelId="categoria-remocao-label"
                  label="Categoria para Remoção"
                  value={categoriaRemocao}
                  onChange={(e) => setCategoriaRemocao(e.target.value)}
                >
                  {opcoesCategorias.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat} (Disponível:{" "}
                      {produtos
                        .filter((prod) => prod.categories.includes(cat))
                        .reduce((acc, prod) => acc + prod.estoque, 0)}
                      )
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Quantidade Vendida (a Remover)"
                variant="outlined"
                type="number"
                value={inputQuantidade}
                onChange={(e) => setInputQuantidade(e.target.value)}
                fullWidth
              />
              <Typography variant="caption" color="secondary">
                Se a quantidade for menor que 10, será removido de 1 SKU (aleatório); se for 10 ou mais, será rateado entre 2 SKUs.
              </Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleFecharModal}>Cancelar</Button>
          <Button onClick={handleConfirmarRemocao} variant="contained" disabled={!inputQuantidade || !categoriaRemocao}>
            Confirmar Remoção
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}

TelaVendas.propTypes = {};
