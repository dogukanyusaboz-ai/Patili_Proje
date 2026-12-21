import axios from 'axios';

// Backend'in adresi. Yüklenen fotoğraflar da buradan (/uploads/...) gelir.
export const API_ORIGIN = 'http://localhost:8080';

const api = axios.create({ baseURL: `${API_ORIGIN}/api` });

// Her isteğe, giriş yapılmışsa JWT token'ı eklenir.
api.interceptors.request.use((config) => {
  try {
    const saved = JSON.parse(localStorage.getItem('patili_user'));
    if (saved?.token) config.headers.Authorization = `Bearer ${saved.token}`;
  } catch {
    /* bozuk kayıt: yok say */
  }
  return config;
});

export default api;
