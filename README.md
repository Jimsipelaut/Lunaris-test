# Lunaris Teams — Company Profile

Website company profile Lunaris Teams, dibangun dengan Astro (HTML, CSS,
JavaScript/TypeScript) dan menghasilkan situs statis yang cepat dan mudah
di-index Google.

## Menjalankan lokal

```bash
npm install
npm run dev
```

## Build produksi

```bash
npm run build
```

Hasil build ada di folder `dist/`, siap di-deploy ke GitHub Pages.

## SEO yang sudah dipasang

- Title dan meta description per halaman
- Canonical URL, OpenGraph, Twitter card
- `sitemap-index.xml` otomatis dari `@astrojs/sitemap`
- `public/robots.txt`
- Structured data `ProfessionalService` (JSON-LD)

Setelah deploy, verifikasi domain di Google Search Console, submit
`sitemap-index.xml`, lalu request indexing halaman utama.

## Domain

Domain aktif saat ini: `www.lunaris1.com` (diatur di `astro.config.mjs`
pada nilai `site`, dan di `public/robots.txt`).

Kalau domain baru Lunaris Teams sudah dibeli, ganti kedua tempat itu,
sesuaikan CNAME di GitHub Pages dan DNS di registrar, lalu deploy ulang.
Domain lama sebaiknya diarahkan (redirect) ke domain baru selama masa transisi.

## Yang masih perlu diisi

- Nomor WhatsApp resmi tim untuk tombol kontak.
- Screenshot demo sistem dengan data dummy untuk halaman portofolio.
- Izin Owner toko material sebelum memakai nama/logo/testimoni klien.
