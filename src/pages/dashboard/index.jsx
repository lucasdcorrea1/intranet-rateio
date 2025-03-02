// material-ui
import Avatar from '@mui/material/Avatar';
import AvatarGroup from '@mui/material/AvatarGroup';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project import
import MainCard from 'components/MainCard';
import AnalyticEcommerce from 'components/cards/statistics/AnalyticEcommerce';
// ... outros imports que você já utiliza
import SaleReportCard from 'components/_shared/cards/SaleReportCard';
import { useEffect, useState } from 'react';

// icons
import GiftOutlined from '@ant-design/icons/GiftOutlined';
import MessageOutlined from '@ant-design/icons/MessageOutlined';
import SettingOutlined from '@ant-design/icons/SettingOutlined';

// assets
import avatar1 from 'assets/images/users/avatar-1.png';
import avatar2 from 'assets/images/users/avatar-2.png';
import avatar3 from 'assets/images/users/avatar-3.png';
import avatar4 from 'assets/images/users/avatar-4.png';
import ProductService from 'services/ProductService';
import StockService from 'services/StockService';
import StockMovement from 'services/StockMovement';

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

  // Funções para mapear a origem no ícone e cores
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

  // Busca o summary de produtos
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

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      {/* Row 1 - Título e Cards de Summary */}
      <Grid item xs={12} sx={{ mb: -2.25 }}>
        <Typography variant="h5">Relatórios</Typography>
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={4}>
        <AnalyticEcommerce title="Qtd. Produtos" count={totalProducts} hideExtra />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={4}>
        <AnalyticEcommerce title="Qtd. Categorias" count={totalStockGroups} hideExtra />
      </Grid>
      <Grid item xs={12} sm={6} md={4} lg={4}>
        <AnalyticEcommerce title="Estoque Total" count={totalStockValue} hideExtra />
      </Grid>

      {/* Row 4 - Último Card: Histórico de Movimentações */}
      <Grid item xs={12} md={5} lg={4}>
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
                <ListItemButton divider key={movement.id}>
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        color: getIconColor(movement.origin),
                        bgcolor: getAvatarBg(movement.origin)
                      }}
                    >
                      {getIcon(movement.origin)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1">
                        Grupo: {movement.StockGroup.name}
                      </Typography>
                    }
                    secondary={new Date(movement.movement_date).toLocaleString()}
                  />
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1">
                        Motivo: {movement.origin === 'internal' ? 'Interno' : movement.origin}
                      </Typography>
                    }
                    // secondary={new Date(movement.movement_date).toLocaleString()}
                  />
                  <ListItemSecondaryAction>
                    <Typography
                      variant="subtitle1"
                      noWrap
                      sx={{ color: movement.quantity_in > 0 ? 'green' : 'red' }}
                    >
                      {movement.quantity_in > 0
                        ? `+${movement.quantity_in}`
                        : `-${movement.quantity_out}`}
                    </Typography>
                  </ListItemSecondaryAction>
                </ListItemButton>
              ))
            ) : (
              <ListItemButton>
                <ListItemText primary="Nenhuma movimentação encontrada." />
              </ListItemButton>
            )}
          </List>
        </MainCard>
      </Grid>
    </Grid>
  );
}
