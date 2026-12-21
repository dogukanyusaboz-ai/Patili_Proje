import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, IconButton, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { formatPrice } from '../format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, setQuantity, remove, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Giriş yapmışsa teslimat ve ödeme sayfasına, yapmamışsa önce giriş sayfasına gider.
  const goToCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <Box>
        <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Sepetin boş</Typography>
        <Button variant="contained" component={RouterLink} to="/">Ürünlere göz at</Button>
      </Box>
    );
  }

  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>Sepet</Typography>
      <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Ürün</TableCell>
              <TableCell align="right">Fiyat</TableCell>
              <TableCell align="center" width={120}>Adet</TableCell>
              <TableCell align="right">Toplam</TableCell>
              <TableCell width={56} />
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map(({ product, quantity }) => (
              <TableRow key={product.id}>
                <TableCell>{product.name}</TableCell>
                <TableCell align="right">{formatPrice(product.price)}</TableCell>
                <TableCell align="center">
                  <TextField
                    type="number"
                    size="small"
                    value={quantity}
                    onChange={(e) => setQuantity(product.id, Number(e.target.value) || 1)}
                    inputProps={{ min: 1, max: product.stock, 'aria-label': `${product.name} adedi` }}
                    sx={{ width: 80 }}
                  />
                </TableCell>
                <TableCell align="right">{formatPrice(product.price * quantity)}</TableCell>
                <TableCell>
                  <IconButton aria-label={`${product.name} ürününü sepetten çıkar`} onClick={() => remove(product.id)}>
                    <DeleteOutlineIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} sx={{ mt: 3 }}>
        <Typography variant="h5">Toplam: {formatPrice(total)}</Typography>
        <Button variant="contained" color="secondary" size="large" onClick={goToCheckout}>
          {user ? 'Teslimat ve ödemeye geç' : 'Giriş yap ve devam et'}
        </Button>
      </Stack>
      {!user && <Alert severity="info" sx={{ mt: 2 }}>Sipariş vermek için giriş yapman gerekiyor. Sepetin korunur.</Alert>}
    </>
  );
}
