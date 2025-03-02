import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  Box,
  Typography,
  Paper,
  TableContainer
} from '@mui/material';
import { CloseCircleFilled, HistoryOutlined } from '@ant-design/icons';
import api from 'utils/api';
import StockMovement from 'services/StockMovement';

const API_URL = 'http://localhost:8080';

const DialogMovementHistory = ({ open, onClose, stockGroupId }) => {
  const [movements, setMovements] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Estados para filtros
  const [origin, setOrigin] = useState('shopify');
  const [movementType, setMovementType] = useState('saidas');
  const [limit, setLimit] = useState(20);
  const [offset, setOffset] = useState(0);

  const fetchMovements = async () => {
    if (!stockGroupId) return;
    setLoading(true);
    try {
      // Monta a URL com o stockGroupId (você pode incluir também os outros filtros, se necessário)
      StockMovement.getStockMovements({limit, offset, stockGroupId}).then((res) => {
        setMovements(res.movements);
        setTotalCount(res.totalCount);
      });
      const url = `${API_URL}/stock-movements?stock_group_id=${stockGroupId}`;
    } catch (error) {
      console.error('Erro ao buscar movimentações:', error);
    }
    setLoading(false);
  };

  // Busca as movimentações quando a modal for aberta ou quando os filtros forem alterados
  useEffect(() => {
    if (open) {
      fetchMovements();
    }
  }, [open, stockGroupId, origin, movementType, limit, offset]);

  const handleFilter = () => {
    fetchMovements();
  };

  const handleNext = () => {
    if (offset + limit < totalCount) {
      setOffset(offset + limit);
    }
  };

  const handlePrev = () => {
    if (offset - limit >= 0) {
      setOffset(offset - limit);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center'}}
      >
        {/* <HistoryOutlined sx={{ marginRight: 1 }} /> */}
        Histórico de Movimentações
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8, color: '#000' }}
        >
          <CloseCircleFilled />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {/* <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            label="Origem"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            variant="outlined"
            size="small"
          />
          <TextField
            label="Tipo de Movimentação"
            value={movementType}
            onChange={(e) => setMovementType(e.target.value)}
            variant="outlined"
            size="small"
          />
          <TextField
            label="Limite"
            type="number"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            variant="outlined"
            size="small"
          />
          <TextField
            label="Offset"
            type="number"
            value={offset}
            onChange={(e) => setOffset(Number(e.target.value))}
            variant="outlined"
            size="small"
          />
          <Button variant="contained" onClick={handleFilter}>
            Filtrar
          </Button>
        </Box> */}
        {loading ? (
          <Typography align="center">Carregando...</Typography>
        ) : movements.length > 0 ? (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Data</TableCell>
                  <TableCell>Movimento</TableCell>
                  <TableCell>Justificativa</TableCell>
                  <TableCell>N. Pedido</TableCell>
                  <TableCell>Origem</TableCell>
                  <TableCell>Usuário</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {movements.map((movement) => {
                  // Determina se é entrada ou saída
                  const isEntrada = movement.quantity_in > 0;
                  const amount = isEntrada ? movement.quantity_in : movement.quantity_out;
                  return (
                    <TableRow key={movement.id}>
                      <TableCell>{movement.id}</TableCell>
                      <TableCell>{new Date(movement.movement_date).toLocaleString()}</TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 'bold', color: isEntrada ? 'green' : 'red' }}>
                          {isEntrada ? `+${amount}` : `-${amount}`}
                        </Typography>
                      </TableCell>
                      <TableCell>{movement.justification}</TableCell>
                      <TableCell>{movement.order_id}</TableCell>
                      <TableCell>{movement.origin}</TableCell>
                      <TableCell>{movement.altered_by}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography align="center">Nenhuma movimentação encontrada.</Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'space-between', padding: 2 }}>
        <Box>
          <Button onClick={handlePrev} disabled={offset === 0}>
            Anterior
          </Button>
          <Button onClick={handleNext} disabled={offset + limit >= totalCount}>
            Próximo
          </Button>
        </Box>
        <Typography variant="body2">
          Exibindo {offset + 1} - {Math.min(offset + limit, totalCount)} de {totalCount}
        </Typography>
      </DialogActions>
    </Dialog>
  );
};

DialogMovementHistory.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  stockGroupId: PropTypes.number,
};

export default DialogMovementHistory;
