import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardActionArea, CardActions, CardContent, Chip, Typography } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { ProductVisual } from './categoryVisual';
import { formatPrice } from '../format';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';

export function StockChip({ stock }) {
  if (stock === 0) return <Chip size="small" label="Tükendi" color="default" />;
  if (stock <= 5) return <Chip size="small" label={`Son ${stock} adet`} color="warning" />;
  return <Chip size="small" label="Stokta" color="success" variant="outlined" />;
}

export default function ProductCard({ product }) {
  const { add } = useCart();
  const notify = useNotify();

  const handleAdd = () => {
    add(product);
    notify(`${product.name} sepete eklendi`);
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardActionArea component={RouterLink} to={`/product/${product.id}`} sx={{ flex: 1 }}>
        <ProductVisual product={product} />
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="caption" color="text.secondary">{product.category || 'Aksesuar'}</Typography>
            <StockChip stock={product.stock} />
          </Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3, mb: 1 }}>
            {product.name}
          </Typography>
          <Typography variant="h6">{formatPrice(product.price)}</Typography>
        </CardContent>
      </CardActionArea>
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          color="secondary"
          startIcon={<AddShoppingCartIcon />}
          disabled={product.stock === 0}
          onClick={handleAdd}
        >
          Sepete ekle
        </Button>
      </CardActions>
    </Card>
  );
}
