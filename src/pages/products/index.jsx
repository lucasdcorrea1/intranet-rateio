import Grid from '@mui/material/Grid';
import MainCard from 'components/MainCard';

import ProductsTable from '../../components/third-party/ProductsList/ProductsList';

export default function OrdersDefault() {
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        {/* <MainCard sx={{ mt: 2 }} content={false}> */}
          <ProductsTable />
        {/* </MainCard> */}
      </Grid>
    </Grid>
  );
}
