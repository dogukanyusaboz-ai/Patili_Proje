# Patili — Evcil Hayvan Ürünleri E-ticaret Sitesi

Web Design and Programming dersi dönem projesi.
**Teknolojiler:** React + Material UI (Vite), Java 17 + Spring Boot 3, PostgreSQL, JWT ile Spring Security.

## Çalıştırma
1. `psql -U postgres -c "CREATE DATABASE patili;"`
2. `SourceCode/backend/src/main/resources/application.properties` içinde şifreyi yazın.
3. Backend: `cd SourceCode/backend` → `mvn spring-boot:run` (http://localhost:8080)
4. Frontend: `cd SourceCode/frontend` → `npm install` → `npm run dev` (http://localhost:5173)

## Demo hesaplar (ilk açılışta otomatik oluşur)
| Rol | E-posta | Şifre |
|---|---|---|
| Admin | admin@patili.com | Admin123! |
| Kullanıcı | user@patili.com | User1234 |

## Backend katmanları
`entity` · `repository` · `dto` · `service` · `controller` · `security` · `exception` · `config`

## Fotoğraflar
Admin panelinden yüklenen ürün fotoğrafları `SourceCode/backend/uploads` klasörüne kaydedilir. Teslim ederken bu klasörü de ZIP'e ve GitHub'a ekleyin.

## Ödeme (simülasyon)
Gerçek ödeme alınmaz. Test kartı: `4242 4242 4242 4242`, gelecekte bir tarih, herhangi bir CVV. `4000 0000 0000 0002` reddedilir.
Kart numarası ve CVV saklanmaz, sadece son 4 hane tutulur.

## Ürün fotoğrafları
30 örnek ürün her açılışta eksikse eklenir. `SourceCode/backend/uploads` klasörüne ürünün dosya adıyla (örn. `kedi-mamasi.png`) bir resim koyup backend'i yeniden başlatınca otomatik bağlanır. Dosya adları için `Gorsel_Rehberi.md`'ye bakın. Admin panelinden de fotoğraf değiştirilebilir.
