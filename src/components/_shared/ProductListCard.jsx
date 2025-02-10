import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Table, TableHead, TableRow, TableCell, TableBody, TextField, Typography } from '@mui/material';
import MainCard from 'components/MainCard';

function ProductListCard({ produtos }) {
  const [searchQuery, setSearchQuery] = useState('');
  const filteredProducts = produtos.filter((prod) => {
    const q = searchQuery.toLowerCase();
    return (
      prod.sku.toLowerCase().includes(q) ||
      prod.title.toLowerCase().includes(q) ||
      prod.categories.join(', ').toLowerCase().includes(q)
    );
  });

  return (
    <MainCard title="Lista de Produtos" sx={{ height: 400 }}>
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Campo de pesquisa fixado no topo */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 1,
            backgroundColor: 'background.paper',
            pb: 1
          }}
        >
          <TextField
            label="Pesquisar Produtos"
            variant="outlined"
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Box>
        {/* Área da tabela com scroll vertical */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', mt: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>SKU</TableCell>
                <TableCell>Título</TableCell>
                <TableCell>Estoque</TableCell>
                <TableCell>Categorias</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredProducts.map((prod) => (
                <TableRow key={prod.id}>
                  <TableCell>{prod.sku}</TableCell>
                  <TableCell>{prod.title}</TableCell>
                  <TableCell>{prod.estoque}</TableCell>
                  <TableCell>{prod.categories.join(', ')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
    </MainCard>
  );
}

ProductListCard.propTypes = {
  produtos: PropTypes.array.isRequired,
};

export default ProductListCard;
