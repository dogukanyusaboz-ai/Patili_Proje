import { useEffect, useState } from 'react';
import { API_ORIGIN } from '../api';

// Ürün fotoğrafı yoksa kategoriye göre emoji ve renkli bir zemin gösterilir.
const map = {
  Kedi: { emoji: '🐱', bg: '#F9E4D2' },
  Köpek: { emoji: '🐶', bg: '#F3E6C8' },
  Kuş: { emoji: '🐦', bg: '#D6E8EE' },
  Balık: { emoji: '🐠', bg: '#D3E6F4' },
  Oyuncak: { emoji: '🧸', bg: '#EBDDF0' },
  Aksesuar: { emoji: '🦴', bg: '#DDE8DF' },
};

export const categoryVisual = (category) => map[category] || { emoji: '🐾', bg: '#E6EAE3' };

// "/uploads/..." ile başlayan adresler backend'den, diğerleri olduğu gibi yüklenir.
export const imageSrc = (url) => (url && url.startsWith('/') ? API_ORIGIN + url : url);

export function ProductVisual({ product, height = 150, iconSize = 64 }) {
  const [failed, setFailed] = useState(false);

  // Fotoğraf değişince tekrar denensin
  useEffect(() => setFailed(false), [product.imageUrl]);

  if (product.imageUrl && !failed) {
    return (
      <img
        src={imageSrc(product.imageUrl)}
        alt={product.name}
        onError={() => setFailed(true)} // dosya bulunamazsa emoji göster
        style={{ width: '100%', height, objectFit: 'contain', display: 'block', background: '#fff' }}
      />
    );
  }
  const { emoji, bg } = categoryVisual(product.category);
  return (
    <div
      role="img"
      aria-label={product.name}
      style={{ height, background: bg, display: 'grid', placeItems: 'center', fontSize: iconSize }}
    >
      {emoji}
    </div>
  );
}
