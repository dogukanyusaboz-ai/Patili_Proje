import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, Paper, Stack, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Typography,
} from '@mui/material';
import api from '../api';
import { errorMessage, formatDate, formatPrice } from '../format';
import { useNotify } from '../context/NotifyContext';
import { ProductVisual } from '../components/categoryVisual';

const MAX_MB = 5;

// Dosya seçilmeden önce tür ve boyut kontrolü (sunucu da ayrıca kontrol eder).
function checkImage(file, notify) {
  if (!file) return false;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    notify('Sadece JPG, PNG veya WEBP seçebilirsin', 'error');
    return false;
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    notify(`Fotoğraf en fazla ${MAX_MB} MB olabilir`, 'error');
    return false;
  }
  return true;
}

// Fotoğrafı sunucuya yükler ve güncel ürünü döndürür.
async function uploadImage(productId, file) {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post(`/admin/products/${productId}/image`, formData);
  return data;
}

export default function Admin() {
  const [tab, setTab] = useState(0);
  return (
    <>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Yönetim paneli</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }} variant="scrollable">
        <Tab label="Ürün ekle" />
        <Tab label="Stok ve fotoğraf" />
        <Tab label="Müşteri soruları" />
      </Tabs>
      {tab === 0 && <AddProduct />}
      {tab === 1 && <StockTab />}
      {tab === 2 && <QuestionsTab />}
    </>
  );
}

/* ---------- 1. Ürün ekleme ---------- */
const emptyForm = { name: '', description: '', price: '', stock: '', category: '' };

function AddProduct() {
  const notify = useNotify();
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const change = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const pickFile = (e) => {
    const f = e.target.files[0];
    e.target.value = ''; // aynı dosya tekrar seçilebilsin
    if (checkImage(f, notify)) setFile(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data: created } = await api.post('/admin/products', {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
      if (file) await uploadImage(created.id, file); // önce ürün, sonra fotoğraf
      notify('Ürün eklendi');
      setForm(emptyForm);
      setFile(null);
    } catch (err) {
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 560 }}>
      <form onSubmit={submit}>
        <Stack spacing={2}>
          <TextField label="Ürün adı" value={form.name} onChange={change('name')} required />
          <TextField label="Açıklama" value={form.description} onChange={change('description')} multiline minRows={2} />
          <Stack direction="row" spacing={2}>
            <TextField label="Fiyat (TL)" type="number" value={form.price} onChange={change('price')} required inputProps={{ min: 0.01, step: 0.01 }} fullWidth />
            <TextField label="Stok" type="number" value={form.stock} onChange={change('stock')} required inputProps={{ min: 0 }} fullWidth />
          </Stack>
          <TextField label="Kategori" value={form.category} onChange={change('category')} helperText="Örn: Kedi, Köpek, Kuş, Balık, Oyuncak, Aksesuar" />
          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="outlined" component="label">
              Fotoğraf seç
              <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} />
            </Button>
            <Typography variant="body2" color="text.secondary">
              {file ? file.name : 'İsteğe bağlı (JPG, PNG, WEBP, en fazla 5 MB)'}
            </Typography>
          </Stack>
          <Button type="submit" variant="contained" disabled={busy}>Ürünü ekle</Button>
        </Stack>
      </form>
    </Paper>
  );
}

/* ---------- 2. Stok ve fotoğraf güncelleme ---------- */
function StockTab() {
  const notify = useNotify();
  const [products, setProducts] = useState([]);
  const [values, setValues] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/products')
      .then((r) => {
        setProducts(r.data);
        setValues(Object.fromEntries(r.data.map((p) => [p.id, p.stock])));
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const replaceProduct = (updated) =>
    setProducts((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));

  const save = async (p) => {
    try {
      const { data } = await api.patch(`/admin/products/${p.id}/stock`, { stock: Number(values[p.id]) });
      replaceProduct(data);
      notify(`${p.name} stoğu güncellendi`);
    } catch (e) {
      notify(errorMessage(e), 'error');
    }
  };

  const changeImage = async (p, e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!checkImage(file, notify)) return;
    try {
      replaceProduct(await uploadImage(p.id, file));
      notify(`${p.name} fotoğrafı güncellendi`);
    } catch (err) {
      notify(errorMessage(err), 'error');
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell width={90}>Fotoğraf</TableCell>
            <TableCell>Ürün</TableCell>
            <TableCell align="right">Fiyat</TableCell>
            <TableCell align="center">Mevcut stok</TableCell>
            <TableCell width={140}>Yeni stok</TableCell>
            <TableCell width={110} />
            <TableCell width={170} />
          </TableRow>
        </TableHead>
        <TableBody>
          {products.map((p) => (
            <TableRow key={p.id}>
              <TableCell>
                <Box sx={{ width: 64, borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                  <ProductVisual product={p} height={48} iconSize={26} />
                </Box>
              </TableCell>
              <TableCell>{p.name}</TableCell>
              <TableCell align="right">{formatPrice(p.price)}</TableCell>
              <TableCell align="center">
                <Chip size="small" label={p.stock} color={p.stock === 0 ? 'error' : p.stock <= 5 ? 'warning' : 'default'} />
              </TableCell>
              <TableCell>
                <TextField
                  type="number"
                  size="small"
                  value={values[p.id] ?? ''}
                  onChange={(e) => setValues({ ...values, [p.id]: e.target.value })}
                  inputProps={{ min: 0, 'aria-label': `${p.name} yeni stok` }}
                />
              </TableCell>
              <TableCell>
                <Button variant="contained" size="small" onClick={() => save(p)} disabled={Number(values[p.id]) === p.stock}>
                  Kaydet
                </Button>
              </TableCell>
              <TableCell>
                <Button variant="outlined" size="small" component="label">
                  Fotoğrafı değiştir
                  <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => changeImage(p, e)} />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

/* ---------- 3. Kullanıcı sorularını cevaplama ---------- */
function QuestionsTab() {
  const notify = useNotify();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/questions').then((r) => setQuestions(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  const send = async (q) => {
    try {
      const { data } = await api.put(`/admin/questions/${q.id}/answer`, { answer: answers[q.id] });
      setQuestions((prev) => prev.map((x) => (x.id === q.id ? data : x)));
      notify('Cevap gönderildi');
    } catch (e) {
      notify(errorMessage(e), 'error');
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (questions.length === 0) return <Typography>Henüz müşteri sorusu yok.</Typography>;

  // Cevap bekleyenler üstte
  const sorted = [...questions].sort((a, b) => Number(Boolean(a.answer)) - Number(Boolean(b.answer)));

  return (
    <Stack spacing={2} sx={{ maxWidth: 760 }}>
      {sorted.map((q) => (
        <Paper key={q.id} variant="outlined" sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontWeight: 600 }}>{q.productName}</Typography>
            <Chip size="small" label={q.answer ? 'Cevaplandı' : 'Cevap bekliyor'} color={q.answer ? 'success' : 'warning'} />
          </Box>
          <Typography variant="body2" color="text.secondary">{q.userName} · {formatDate(q.createdAt)}</Typography>
          <Typography sx={{ my: 1 }}>{q.text}</Typography>
          {q.answer ? (
            <Alert severity="success" icon={false}>{q.answer}</Alert>
          ) : (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <TextField
                fullWidth
                size="small"
                label="Cevabın"
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
              />
              <Button variant="contained" onClick={() => send(q)} disabled={!answers[q.id]?.trim()}>
                Cevapla
              </Button>
            </Stack>
          )}
        </Paper>
      ))}
    </Stack>
  );
}
