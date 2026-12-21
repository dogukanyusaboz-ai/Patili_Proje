import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Divider, FormControlLabel, Grid, Paper, Radio, RadioGroup, Stack, TextField, Typography,
} from '@mui/material';
import api from '../api';
import { errorMessage, formatPrice } from '../format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';

/* ---------- yardımcı fonksiyonlar ---------- */
const onlyDigits = (s) => s.replace(/\D/g, '');
const formatCard = (s) => onlyDigits(s).slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); // 4242 4242 ...
const formatExpiry = (s) => {
  const d = onlyDigits(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; // AA/YY
};
const formatPhone = (s) => {
  const d = onlyDigits(s).slice(0, 11); // 0555 123 45 67
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).join(' ');
};

// Luhn algoritması: kart numarasında yazım hatası var mı?
function luhn(number) {
  let sum = 0;
  let double = false;
  for (let i = number.length - 1; i >= 0; i--) {
    let digit = Number(number[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Teslim alacak kişinin adı zorunlu';
  if (!/^(\+?90|0)?5\d{9}$/.test(onlyDigits(f.phone))) e.phone = 'Geçerli bir cep telefonu yaz (örn. 0555 123 45 67)';
  if (!f.city.trim()) e.city = 'İl zorunlu';
  if (!f.district.trim()) e.district = 'İlçe zorunlu';
  if (f.address.trim().length < 10) e.address = 'Adres en az 10 karakter olmalı';

  if (f.method === 'CARD') {
    const number = onlyDigits(f.cardNumber);
    if (number.length < 13 || !luhn(number)) e.cardNumber = 'Kart numarası geçerli değil';
    if (!f.cardHolder.trim()) e.cardHolder = 'Kart üzerindeki isim zorunlu';

    const [mm, yy] = f.expiry.split('/');
    const month = Number(mm);
    const year = 2000 + Number(yy);
    const now = new Date();
    if (!mm || !yy || yy.length !== 2 || month < 1 || month > 12) {
      e.expiry = 'AA/YY şeklinde yaz';
    } else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      e.expiry = 'Kartın süresi dolmuş';
    }
    if (!/^\d{3,4}$/.test(f.cvv)) e.cvv = '3 veya 4 hane';
  }
  return e;
}

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, clear } = useCart();
  const notify = useNotify();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.fullName || '',
    phone: '',
    city: '',
    district: '',
    address: '',
    method: 'CARD',
    cardNumber: '',
    cardHolder: '',
    expiry: '',
    cvv: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field, transform = (v) => v) => (e) => setForm({ ...form, [field]: transform(e.target.value) });

  if (items.length === 0) {
    return (
      <Box>
        <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Sepetin boş</Typography>
        <Button variant="contained" component={RouterLink} to="/">Ürünlere göz at</Button>
      </Box>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      notify('Lütfen işaretli alanları düzelt', 'error');
      return;
    }

    const body = {
      items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      shippingName: form.name.trim(),
      phone: onlyDigits(form.phone),
      city: form.city.trim(),
      district: form.district.trim(),
      address: form.address.trim(),
      paymentMethod: form.method,
    };
    if (form.method === 'CARD') {
      const [mm, yy] = form.expiry.split('/');
      body.card = {
        cardNumber: onlyDigits(form.cardNumber),
        cardHolder: form.cardHolder.trim(),
        expiryMonth: Number(mm),
        expiryYear: 2000 + Number(yy),
        cvv: form.cvv,
      };
    }

    setBusy(true);
    setServerError('');
    try {
      await api.post('/orders', body);
      clear();
      notify('Siparişin alındı. Teşekkürler!');
      navigate('/orders');
    } catch (err) {
      setServerError(errorMessage(err));
      notify(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, extra = {}) => ({
    label,
    value: form[name],
    error: Boolean(errors[name]),
    helperText: errors[name] || extra.helper || ' ',
    fullWidth: true,
    ...extra.props,
  });

  return (
    <form onSubmit={submit} noValidate>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>Teslimat ve ödeme</Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {/* ---- Teslimat bilgileri ---- */}
          <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>1. Teslimat bilgileri</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField {...field('name', 'Ad soyad')} onChange={set('name')} autoComplete="name" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  {...field('phone', 'Telefon', { helper: 'Siparişle ilgili aranabilmek için' })}
                  onChange={set('phone', formatPhone)}
                  placeholder="0555 123 45 67"
                  autoComplete="tel"
                  inputProps={{ inputMode: 'tel' }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField {...field('city', 'İl')} onChange={set('city')} autoComplete="address-level1" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField {...field('district', 'İlçe')} onChange={set('district')} autoComplete="address-level2" />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  {...field('address', 'Açık adres', { helper: 'Mahalle, sokak, bina ve daire no' })}
                  onChange={set('address')}
                  multiline
                  minRows={2}
                  autoComplete="street-address"
                />
              </Grid>
            </Grid>
          </Paper>

          {/* ---- Ödeme ---- */}
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>2. Ödeme yöntemi</Typography>
            <RadioGroup value={form.method} onChange={set('method')} sx={{ mb: 2 }}>
              <FormControlLabel value="CARD" control={<Radio />} label="Kredi / banka kartı" />
              <FormControlLabel value="COD" control={<Radio />} label="Kapıda ödeme" />
            </RadioGroup>

            {form.method === 'CARD' ? (
              <>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Bu bir ders projesi, gerçek ödeme alınmaz. <b>Gerçek kart bilgisi girme.</b> Test kartı: 4242 4242 4242 4242,
                  gelecekte bir tarih ve herhangi bir CVV. Reddedilme denemesi için: 4000 0000 0000 0002.
                  Kart numarası ve CVV kaydedilmez, sadece kartın son 4 hanesi tutulur.
                </Alert>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      {...field('cardNumber', 'Kart numarası')}
                      onChange={set('cardNumber', formatCard)}
                      placeholder="0000 0000 0000 0000"
                      autoComplete="cc-number"
                      inputProps={{ inputMode: 'numeric' }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField {...field('cardHolder', 'Kart üzerindeki isim')} onChange={set('cardHolder')} autoComplete="cc-name" />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      {...field('expiry', 'Son kullanma (AA/YY)')}
                      onChange={set('expiry', formatExpiry)}
                      placeholder="08/29"
                      autoComplete="cc-exp"
                      inputProps={{ inputMode: 'numeric' }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      {...field('cvv', 'CVV')}
                      onChange={set('cvv', (v) => onlyDigits(v).slice(0, 4))}
                      autoComplete="cc-csc"
                      type="password"
                      inputProps={{ inputMode: 'numeric' }}
                    />
                  </Grid>
                </Grid>
              </>
            ) : (
              <Alert severity="info">Ödemeyi ürünler adresine geldiğinde kuryeye yapacaksın.</Alert>
            )}
          </Paper>
        </Grid>

        {/* ---- Sipariş özeti ---- */}
        <Grid item xs={12} md={4}>
          <Paper variant="outlined" sx={{ p: 3, position: { md: 'sticky' }, top: { md: 88 } }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Sipariş özeti</Typography>
            <Stack spacing={1} divider={<Divider flexItem />}>
              {items.map(({ product, quantity }) => (
                <Box key={product.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Typography variant="body2">{quantity} × {product.name}</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{formatPrice(product.price * quantity)}</Typography>
                </Box>
              ))}
            </Stack>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, mb: 2 }}>
              <Typography variant="h6">Toplam</Typography>
              <Typography variant="h6">{formatPrice(total)}</Typography>
            </Box>
            {serverError && <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>}
            <Button type="submit" fullWidth variant="contained" color="secondary" size="large" disabled={busy}>
              {busy ? 'İşleniyor...' : form.method === 'CARD' ? 'Öde ve siparişi tamamla' : 'Siparişi tamamla'}
            </Button>
            <Button fullWidth component={RouterLink} to="/cart" sx={{ mt: 1 }}>Sepete dön</Button>
          </Paper>
        </Grid>
      </Grid>
    </form>
  );
}
