import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, CircularProgress, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import api from '../api';
import { errorMessage, formatDate, formatPrice } from '../format';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders/my').then((r) => setOrders(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!orders) return <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}><CircularProgress /></Box>;

  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>Siparişlerim</Typography>

      {orders.length === 0 && (
        <Box>
          <Typography sx={{ mb: 2 }}>Henüz sipariş vermedin.</Typography>
          <Button variant="contained" component={RouterLink} to="/">Alışverişe başla</Button>
        </Box>
      )}

      {orders.map((o) => (
        <Accordion key={o.id} variant="outlined" disableGutters>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', width: '100%', justifyContent: 'space-between', pr: 2, flexWrap: 'wrap', gap: 1 }}>
              <Typography sx={{ fontWeight: 600 }}>Sipariş #{o.id}</Typography>
              <Typography color="text.secondary">{formatDate(o.createdAt)}</Typography>
              <Typography sx={{ fontWeight: 600 }}>{formatPrice(o.total)}</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ürün</TableCell>
                  <TableCell align="right">Adet</TableCell>
                  <TableCell align="right">Birim fiyat</TableCell>
                  <TableCell align="right">Tutar</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {o.items.map((i, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{i.productName}</TableCell>
                    <TableCell align="right">{i.quantity}</TableCell>
                    <TableCell align="right">{formatPrice(i.unitPrice)}</TableCell>
                    <TableCell align="right">{formatPrice(i.unitPrice * i.quantity)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {o.shippingName && (
              <Box sx={{ mt: 2, display: 'grid', gap: 0.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Teslimat</Typography>
                <Typography variant="body2">{o.shippingName} · {o.phone}</Typography>
                <Typography variant="body2" color="text.secondary">{o.address}, {o.district}/{o.city}</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, mt: 1 }}>Ödeme</Typography>
                <Typography variant="body2">
                  {o.paymentMethod === 'CARD' ? `Kredi kartı (**** ${o.cardLast4})` : 'Kapıda ödeme'}
                </Typography>
              </Box>
            )}
          </AccordionDetails>
        </Accordion>
      ))}
    </>
  );
}
