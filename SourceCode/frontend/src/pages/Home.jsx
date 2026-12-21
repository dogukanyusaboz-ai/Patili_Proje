import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Chip, CircularProgress, Grid, InputAdornment, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import api from '../api';
import { errorMessage } from '../format';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tümü');

  useEffect(() => {
    api
      .get('/products')
      .then((res) => setProducts(res.data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ['Tümü', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const visible = products.filter(
    (p) =>
      (category === 'Tümü' || p.category === category) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
      <Box sx={{ mb: 4, maxWidth: 640 }}>
        <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '2.2rem', md: '3.2rem' }, lineHeight: 1.05 }}>
          Patili dostların için ne lazımsa burada.
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          Kedi, köpek, kuş ve balık için mama, kum, oyuncak ve aksesuarlar. Aklına takılanı ürün sayfasından sor, cevabı mağazadan al.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 3 }}>
        <TextField
          size="small"
          placeholder="Ürün ara"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ minWidth: 240, bgcolor: '#fff' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          inputProps={{ 'aria-label': 'Ürün ara' }}
        />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {categories.map((c) => (
            <Chip
              key={c}
              label={c}
              clickable
              color={category === c ? 'primary' : 'default'}
              variant={category === c ? 'filled' : 'outlined'}
              onClick={() => setCategory(c)}
            />
          ))}
        </Box>
      </Box>

      {loading && (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && visible.length === 0 && (
        <Alert severity="info">Aramana uyan ürün yok. Başka bir kelime ya da kategori dene.</Alert>
      )}

      <Grid container spacing={3}>
        {visible.map((p) => (
          <Grid item xs={12} sm={6} md={3} key={p.id}>
            <ProductCard product={p} />
          </Grid>
        ))}
      </Grid>
    </>
  );
}
