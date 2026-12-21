import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, Divider, Grid, Link, Paper, Stack, TextField, Typography,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import api from '../api';
import { errorMessage, formatDate, formatPrice } from '../format';
import { ProductVisual } from '../components/categoryVisual';
import { StockChip } from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';
import { colors } from '../theme';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { add } = useCart();
  const notify = useNotify();

  const [product, setProduct] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const loadQuestions = () => api.get(`/products/${id}/questions`).then((r) => setQuestions(r.data));

  useEffect(() => {
    setProduct(null);
    api.get(`/products/${id}`).then((r) => setProduct(r.data)).catch((e) => setError(errorMessage(e)));
    loadQuestions().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const ask = async () => {
    setSending(true);
    try {
      await api.post(`/products/${id}/questions`, { text });
      setText('');
      await loadQuestions();
      notify('Sorun gönderildi. Cevap gelince burada görünecek.');
    } catch (e) {
      notify(errorMessage(e), 'error');
    } finally {
      setSending(false);
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!product) return <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}><CircularProgress /></Box>;

  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={12} md={5}>
          <Box sx={{ border: `1px solid ${colors.line}`, borderRadius: 1, overflow: 'hidden' }}>
            <ProductVisual product={product} height={340} iconSize={120} />
          </Box>
        </Grid>
        <Grid item xs={12} md={7}>
          <Typography variant="body2" color="text.secondary">{product.category || 'Aksesuar'}</Typography>
          <Typography variant="h3" component="h1" sx={{ my: 1 }}>{product.name}</Typography>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h5">{formatPrice(product.price)}</Typography>
            <StockChip stock={product.stock} />
          </Stack>
          <Typography sx={{ mb: 3, maxWidth: 560 }}>{product.description}</Typography>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            startIcon={<AddShoppingCartIcon />}
            disabled={product.stock === 0}
            onClick={() => { add(product); notify(`${product.name} sepete eklendi`); }}
          >
            Sepete ekle
          </Button>
        </Grid>
      </Grid>

      <Divider sx={{ my: 5 }} />

      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>Ürün hakkında sorular</Typography>

      {user ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, maxWidth: 720 }}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Sorunu yaz"
            value={text}
            onChange={(e) => setText(e.target.value)}
            inputProps={{ maxLength: 500 }}
            helperText={`${text.length}/500`}
            sx={{ bgcolor: '#fff' }}
          />
          <Button variant="contained" onClick={ask} disabled={sending || !text.trim()} sx={{ alignSelf: 'flex-start', minWidth: 120, height: 56 }}>
            Soruyu gönder
          </Button>
        </Stack>
      ) : (
        <Alert severity="info" sx={{ mb: 3, maxWidth: 720 }}>
          Soru sormak için <Link component={RouterLink} to="/login" state={{ from: `/product/${id}` }}>giriş yap</Link>.
        </Alert>
      )}

      {questions.length === 0 && <Typography color="text.secondary">Henüz soru yok. İlk soruyu sen sor.</Typography>}

      <Stack spacing={2} sx={{ maxWidth: 720 }}>
        {questions.map((q) => (
          <Paper key={q.id} variant="outlined" sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">{q.userName} · {formatDate(q.createdAt)}</Typography>
            <Typography sx={{ mt: 0.5 }}>{q.text}</Typography>
            {q.answer ? (
              <Box sx={{ mt: 2, p: 1.5, bgcolor: colors.mint, borderRadius: 1, borderLeft: `4px solid ${colors.ink}` }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Mağaza cevabı</Typography>
                <Typography>{q.answer}</Typography>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Cevap bekleniyor.</Typography>
            )}
          </Paper>
        ))}
      </Stack>
    </>
  );
}
