import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Box, List, ListItem, ListItemText, TextField, Typography } from '@mui/material';
import MainCard from 'components/MainCard';

function StockByCategoryCard({ produtos }) {
  const [searchQuery, setSearchQuery] = useState('');
  // Agrega o estoque por categoria
  const stockByCategory = {};
  produtos.forEach((prod) => {
    prod.categories.forEach((cat) => {
      if (!stockByCategory[cat]) {
        stockByCategory[cat] = 0;
      }
      stockByCategory[cat] += prod.estoque;
    });
  });
  const categoriesStock = Object.entries(stockByCategory).map(([category, stock]) => ({ category, stock }));
  const filteredCategories = categoriesStock.filter((item) =>
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainCard title="Estoque por Categoria">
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
            label="Pesquisar Categorias"
            variant="outlined"
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Box>
        {/* Lista com scroll vertical */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', mt: 1, height: 250}}>
          {filteredCategories.length === 0 ? (
            <Typography variant="body2">Nenhuma categoria encontrada.</Typography>
          ) : (
            <List>
              {filteredCategories.map((item, index) => (
                <ListItem key={index}>
                  <ListItemText primary={item.category} secondary={`Estoque Disponível: ${item.stock}`} />
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </Box>
    </MainCard>
  );
}

StockByCategoryCard.propTypes = {
  produtos: PropTypes.array.isRequired,
};

export default StockByCategoryCard;
