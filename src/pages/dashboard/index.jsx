
import Avatar from '@mui/material/Avatar';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';
import ListItemText from '@mui/material/ListItemText';

import Typography from '@mui/material/Typography';

import { ExclamationCircleOutlined } from '@ant-design/icons';

// OrderBulk
import UnifiedBulkOrderModal from 'components/_shared/modal/UnifiedBulkOrderModal';

// project import
import MainCard from 'components/MainCard';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
// ... outros imports que você já utiliza
// import SaleReportCard from 'components/_shared/cards/SaleReportCard';
import { useEffect, useState } from 'react';

// icons
import GiftOutlined from '@ant-design/icons/GiftOutlined';
import MessageOutlined from '@ant-design/icons/MessageOutlined';
import SettingOutlined from '@ant-design/icons/SettingOutlined';

// assets
// import avatar1 from 'assets/images/users/avatar-1.png';
// import avatar2 from 'assets/images/users/avatar-2.png';
// import avatar3 from 'assets/images/users/avatar-3.png';
// import avatar4 from 'assets/images/users/avatar-4.png';
import ProductService from 'services/ProductService';
import StockService from 'services/StockService';
import StockMovement from 'services/StockMovement';
import { Stack } from '@mui/system';
import OrderBuyModal from 'components/_shared/modal/OrderBuyModal';
import { Button, ListItem } from '@mui/material';

const avatarSX = {
  width: 36,
  height: 36,
  fontSize: '1rem'
};

const actionSX = {
  mt: 0.75,
  ml: 1,
  top: 'auto',
  right: 'auto',
  alignSelf: 'flex-start',
  transform: 'none'
};

export default function DashboardDefault() {
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalStockGroups, setTotalStockGroups] = useState(0);
  const [totalStockValue, setTotalStockValue] = useState(0);
  const [movements, setMovements] = useState([]);
  const [openUnifiedModal, setOpenUnifiedModal] = useState(false);

  const getIcon = (origin) => {
    if (origin === 'internal') {
      return <SettingOutlined />;
    } else if (origin === 'yampi') {
      return <GiftOutlined />;
    } else {
      return <MessageOutlined />;
    }
  };

  const getIconColor = (origin) => {
    if (origin === 'internal') {
      return 'primary.main';
    } else if (origin === 'yampi') {
      return 'warning.main';
    } else {
      return 'info.main';
    }
  };

  const getAvatarBg = (origin) => {
    if (origin === 'internal') {
      return 'primary.lighter';
    } else if (origin === 'yampi') {
      return 'warning.lighter';
    } else {
      return 'info.lighter';
    }
  };

  useEffect(() => {
    const fetchProductsSummary = async () => {
      try {
        ProductService.getProducts(
          {
            search: '',
            filterCategory: '',
            filtercolor: '',
            filterSize: '',
            stockOperator: '',
            stockValue: '',
            page: '',
            limit: '',
            filtro: ''
          }
        ).then((res) => {
          setTotalProducts(res.totalCount);
        });
      } catch (error) {
        console.error('Erro ao buscar produtos para summary:', error);
      }
    };

    const fetchStockGroupsSummary = async () => {
      try {
        StockService.getStockGroup().then((res) => {
          const stockGroups = res;
          const sumStockValue = stockGroups.reduce((acc, sg) => acc + sg.stock_value, 0);
          setTotalStockGroups(stockGroups.length);
          setTotalStockValue(sumStockValue);
        })
      } catch (error) {
        console.error('Erro ao buscar stock groups:', error);
      }
    };
    const fetchMovements = async () => {
      try {
        StockMovement.getStockMovements({
          limit: 10,
          offSet: 0,
          stock_group_id: ''
        }).then((res) => {
          setMovements(res.movements);
        })
      } catch (error) {
        console.error('Erro ao buscar movimentações:', error);
      }
    };

    fetchProductsSummary();
    fetchStockGroupsSummary();
    fetchMovements();
  }, []);

  const [criticalStockGroups, setCriticalStockGroups] = useState([]);

  const fetchCriticalStockGroups = async () => {
    try {
      const res = await StockService.getStockGroup({ critical: true });
      setCriticalStockGroups(res);
    } catch (error) {
      console.error('Erro ao buscar estoque crítico:', error);
    }
  };

  useEffect(() => {
    fetchCriticalStockGroups();
  }, [])

  const [openOrderBuyModal, setOpenOrderBuyModal] = useState(false);
  const [selectedForOrderBuy, setSelectedForOrderBuy] = useState(null);
  const toStr = (v) => String(v);
  const handleOrderBuyClick = (stockGroupId) => {
    setSelectedForOrderBuy(stockGroupId);
    setOpenOrderBuyModal(true);
  };
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
    <OrderBuyModal
      open={openOrderBuyModal}
      onClose={() => setOpenOrderBuyModal(false)}
      currentGroup={criticalStockGroups.find(g => g.id === selectedForOrderBuy) || {}}
      refreshStockGroups={fetchCriticalStockGroups}
      // handleSave={(order) => {
      //   // Implemente aqui a lógica para salvar a ordem de compra
      //   console.log('Ordem de compra salva:', order);
      //   fetchCriticalStockGroups(); // Atualiza a lista após criar a ordem
      // }}
    />
      {/* Row 1 - Título e Cards de Summary */}
      <Grid item xs={12} sx={{ mb: -2.25 }}>
        <Typography variant="h5">Relatórios</Typography>
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={4}>
        <AnalyticEcommerce title="Qtd. Produtos" count={toStr(totalProducts)} hideExtra />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={4}>
        <AnalyticEcommerce title="Qtd. Categorias" count={toStr(totalStockGroups)} hideExtra />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={4}>
        <AnalyticEcommerce title="Estoque Total" count={toStr(totalStockValue)} hideExtra />
      </Grid>

      {/* Row 4 - Último Card: Histórico de Movimentações */}
      <Grid item xs={12} md={5} lg={5}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <Typography variant="h5">Histórico de Movimentações</Typography>
          </Grid>
          <Grid item />
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <List
            component="nav"
            sx={{
              px: 0,
              py: 0,
              '& .MuiListItemButton-root': {
                py: 1.5,
                '& .MuiAvatar-root': avatarSX,
                '& .MuiListItemSecondaryAction-root': { ...actionSX, position: 'relative' }
              }
            }}
          >
            {movements.length > 0 ? (
              movements.map((movement) => (
                <ListItem key={movement.id} divider>
                  <Grid container alignItems="center" spacing={2}>
                    {/* Avatar com ícone da origem */}
                    <Grid item xs={1}>
                      <Avatar
                        sx={{
                          color: getIconColor(movement.origin),
                          bgcolor: getAvatarBg(movement.origin)
                        }}
                      >
                        {getIcon(movement.origin)}
                      </Avatar>
                    </Grid>

                    {/* Grupo e data */}
                    <Grid item xs={5}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Grupo: {movement.StockGroup.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(movement.movement_date).toLocaleString()}
                      </Typography>
                    </Grid>

                    {/* Motivo da movimentação */}
                    <Grid item xs={3}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Motivo:{' '}
                        <Typography component="span" fontWeight={600}>
                          {movement.origin === 'internal' ? 'Interno' : movement.origin}
                        </Typography>
                      </Typography>
                    </Grid>

                    {/* Quantidade movimentada */}
                    <Grid item xs={3} textAlign="right">
                      <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{ color: movement.quantity_in > 0 ? 'green' : 'red' }}
                      >
                        {movement.quantity_in > 0
                          ? `+${movement.quantity_in}`
                          : `-${movement.quantity_out}`}
                      </Typography>
                    </Grid>
                  </Grid>
                </ListItem>

              ))
            ) : (
              <ListItemButton>
                <ListItemText primary="Nenhuma movimentação encontrada." />
              </ListItemButton>
            )}
          </List>
        </MainCard>
      </Grid>

      <Grid item xs={12} md={7} lg={7}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <Typography variant="h5">Estoque Crítico</Typography>
          </Grid>
        </Grid>
        <Button
          variant="outlined"
          size="small"
          onClick={() => setOpenUnifiedModal(true)}
        >
          Ordem em Lista
        </Button>
        <MainCard sx={{ mt: 2 }} content={false}>
          <List
            component="nav"
            sx={{
              px: 0,
              py: 0,
              '& .MuiListItemButton-root': {
                py: 1.5,
                '& .MuiAvatar-root': avatarSX,
                '& .MuiListItemSecondaryAction-root': { ...actionSX, position: 'relative' }
              }
            }}
          >
          {criticalStockGroups.map((group) => {
            const isCritical = group.stock_value < group.minimum_stock;
            const avatarColor = isCritical ? 'error.main' : 'warning.main';
            const bgColor = isCritical ? 'error.lighter' : 'warning.lighter';
            const statusText = isCritical ? 'Abaixo do mínimo' : 'Próximo do mínimo';

            return (
              <ListItem key={group.id}>
                <Grid container alignItems="center" spacing={2}>
                  {/* Ícone de alerta */}
                  <Grid item xs={1}>
                    <Avatar sx={{ color: avatarColor, bgcolor: bgColor }}>
                      <ExclamationCircleOutlined />
                    </Avatar>
                  </Grid>

                  {/* Nome e Categoria */}
                  <Grid item xs={3}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {group.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {group.category}
                    </Typography>
                  </Grid>

                  {/* Estoque atual e mínimo */}
                  <Grid item xs={3}>
                    <Typography variant="body2" color="text.secondary">
                      Estoque atual:{' '}
                      <Typography
                        component="span"
                        color={isCritical ? 'error.main' : 'warning.main'}
                        fontWeight={600}
                      >
                        {group.stock_value}
                      </Typography>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Mínimo:{' '}
                      <Typography component="span" fontWeight={600}>
                        {group.minimum_stock}
                      </Typography>
                    </Typography>
                  </Grid>

                  {/* Botão Comprar */}
                  <Grid item xs={2}>
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      onClick={() => handleOrderBuyClick(group.id)}
                    >
                      Comprar
                    </Button>
                  </Grid>

                  {/* Status (à direita) */}
                  <Grid item xs={3}>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: avatarColor, fontWeight: 600 }}
                    >
                      {statusText}
                    </Typography>
                  </Grid>
                </Grid>
              </ListItem>

            );
          })}

          </List>
        </MainCard>
      </Grid>
          <UnifiedBulkOrderModal
      open={openUnifiedModal}
      onClose={() => setOpenUnifiedModal(false)}
    />
    </Grid>
    
  );
}
