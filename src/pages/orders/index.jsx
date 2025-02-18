
import Grid from '@mui/material/Grid';
import StockByCategoryList from 'components/third-party/StockByCategoryList/StockByCategoryList';

export default function OrdersDefault() {

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <StockByCategoryList />
      </Grid>
    </Grid>
  );
}
