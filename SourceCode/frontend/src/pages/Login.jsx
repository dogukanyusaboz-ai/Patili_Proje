import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Paper, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import api from '../api';
import { errorMessage } from '../format';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';

export default function Login() {
  const { login } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState(0); // 0: giriş, 1: kayıt
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const url = tab === 0 ? '/auth/login' : '/auth/register';
      const payload = tab === 0 ? { email: form.email, password: form.password } : form;
      const { data } = await api.post(url, payload);
      login(data);
      notify(tab === 0 ? `Hoş geldin, ${data.fullName}` : 'Hesabın oluşturuldu');
      navigate(data.role === 'ADMIN' ? '/admin' : location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 420, mx: 'auto' }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h5" component="h1" sx={{ mb: 2 }}>
          {tab === 0 ? 'Giriş yap' : 'Hesap oluştur'}
        </Typography>
        <Tabs value={tab} onChange={(_, v) => { setTab(v); setError(''); }} sx={{ mb: 2 }}>
          <Tab label="Giriş" />
          <Tab label="Kayıt" />
        </Tabs>
        <form onSubmit={submit}>
          <Stack spacing={2}>
            {tab === 1 && (
              <TextField label="Ad soyad" value={form.fullName} onChange={change('fullName')} required />
            )}
            <TextField label="E-posta" type="email" value={form.email} onChange={change('email')} required autoComplete="email" />
            <TextField
              label="Şifre"
              type="password"
              value={form.password}
              onChange={change('password')}
              required
              autoComplete={tab === 0 ? 'current-password' : 'new-password'}
              helperText={tab === 1 ? 'En az 6 karakter' : ''}
            />
            {error && <Alert severity="error">{error}</Alert>}
            <Button type="submit" variant="contained" size="large" disabled={busy}>
              {tab === 0 ? 'Giriş yap' : 'Kayıt ol'}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}
