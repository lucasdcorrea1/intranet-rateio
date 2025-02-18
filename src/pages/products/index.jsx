import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';

import ProductsTable from '../../components/_shared/table/ProductsTable';

export default function OrdersDefault() {
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12} md={12} lg={12}>
        <MainCard sx={{ mt: 2 }} content={false}>
          <ProductsTable />
        </MainCard>
      </Grid>
    </Grid>
  );
}
