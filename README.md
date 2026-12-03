# zdenaya (Z ∞ A)

İki kişiye özel anı ve fotoğraf albümü. Next.js (App Router), TypeScript, Tailwind CSS.

## Çalıştırma

1. `npm install`
2. `.env.example` dosyasını `.env.local` olarak kopyala ve doldur.
3. `npm run dev`, sonra http://localhost:3000

## Yol haritası

1. Proje iskeleti (tamam)
2. Logo, şifre ekranı, iki kullanıcılı sunucu taraflı oturum (tamam)
3. Neon ve Vercel Blob (private) kurulumu, tablo tanımı (tamam)
4. `fotolar` klasöründeki fotoğrafları sıkıştırıp aktarma (tamam: `npm run import:photos -- 2`)
5. Galeri ve lightbox (tamam)
6. Siteden fotoğraf ve not ekleme, düzenleme, silme (tamam)
7. GitHub ve Vercel'de yayın (tamam: https://zdenaya.vercel.app)
8. Piksel sahneler: giriş ekranı, üst menü ve Sarı ile Badem (tamam)
9. Zeynep'e özel çiçek buketi sekmesi (tamam)
10. Harita (`/harita`: Türkiye ve Dünya) ve ortak not defteri

## Harita verisi

Harita sınırları `src/features/map/data/` içinde hazır durur; sitede dış harita servisi yoktur. Yeniden üretmek için geoBoundaries TUR ADM1 sadeleştirilmiş GeoJSON dosyasını `design/kaynak/tur-adm1.geojson` olarak koyup `npm run build:map` çalıştırın. Lisans bilgisi `src/features/map/data/LICENSE.md` dosyasında.

## Kurallar

- `fotolar/`, `design/` ve `.env.local` GitHub'a gönderilmez.
- Logo referansı: `design/logo-referans.jpg`. Logo küçük bir imza olarak kullanılır, afiş gibi değil.
- Her adım sonunda dosyalar ve kararlar sade Türkçe ile anlatılır, onay beklenir.
