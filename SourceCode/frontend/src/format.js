const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });

export const formatPrice = (value) => money.format(Number(value));

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });

// Backend'in ErrorResponse mesajını, yoksa genel bir mesajı döndürür.
export const errorMessage = (err) =>
  err?.response?.data?.message ||
  (err?.response?.status === 401 ? 'Bu işlem için giriş yapmalısın' : 'Sunucuya ulaşılamadı. Backend çalışıyor mu?');
