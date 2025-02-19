import React from 'react';
import Grid from '@mui/material/Grid';
import ProductsTable from '../../components/third-party/ProductsList/ProductsList';
import SyncButtonsCard from 'components/third-party/SyncButtonCard';

export default function OrdersDefault() {
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <SyncButtonsCard />
      </Grid>
      <Grid item xs={12}>
        <ProductsTable />
      </Grid>
    </Grid>
  );
}
