import React from 'react';
import Grid from '@mui/material/Grid';
import PurchaseOrderList from '../../components/third-party/PurchaseOrderList/PurchaseOrderList';

export default function OrdersDefault() {
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <PurchaseOrderList />
      </Grid>
    </Grid>
  );
}