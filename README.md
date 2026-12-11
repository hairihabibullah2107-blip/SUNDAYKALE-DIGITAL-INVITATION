# SUNDAYKALE — Digital Invitation Studio

**Moments, Made Personal.** Platform undangan digital untuk pernikahan, ulang tahun, aqiqah, khitan, wisuda, dan acara keluarga.

## Fitur frontend

- Landing page dan katalog template responsif.
- Sample invitation dengan cover fotografi dan animasi editorial.
- Creator Studio dengan live mobile preview.
- Halaman undangan tamu di `/i/:slug`.
- Countdown, detail acara, galeri, peta, RSVP, ucapan, dan share link.
- Login/register customer dan dashboard admin.
- Akses API untuk menyimpan draft, memuat undangan publik, dan menerima RSVP.

## Teknologi

- React 18, Vite 6, React Router 6.
- PHP 8.2+ API, PDO, MySQL 8.
- Session authentication, CSRF token, role checks, prepared statements.

## Menjalankan frontend

```bash
npm install
npm run dev
npm run build
```

Default API base adalah `/backend/public`. Untuk lokasi backend lain, set `VITE_API_BASE` saat build, misalnya `https://domainanda.com/backend/public`.

## Routes

| Route | Fungsi |
|---|---|
| `/` | Website promosi |
| `/templates` | Katalog template |
| `/studio` | Creator Studio |
| `/i/:slug` | Halaman undangan |
| `/login` | Login/register customer |
| `/admin-login` | Login administrator |
| `/admin` | Dashboard admin |

## Status integrasi

- Customer account: API PHP/MySQL.
- Creator Studio: membuat draft undangan ke database setelah customer login.
- Draft preview: endpoint khusus pemilik undangan, memerlukan sesi login.
- Public invitation: memuat undangan yang berstatus published.
- RSVP: disimpan melalui API untuk undangan publik; sample lokal tetap menggunakan localStorage.
- Admin: ringkasan, daftar undangan, status, dan katalog template memakai API.

## Backend setup

Ikuti `backend/README.md` dan jalankan `database/schema.sql` pada database MySQL staging terlebih dahulu. Isi konfigurasi lokal di `backend/config/local.php` (jangan commit file tersebut), aktifkan HTTPS, lalu buat akun super admin melalui SSH/terminal hosting.

Endpoint penting:
- `GET /api/v1/health`
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`
- `GET /api/v1/templates`
- `POST /api/v1/me/invitations`, `PATCH /api/v1/me/invitations/{id}`
- `GET /api/v1/me/invitations/slug/{slug}` (preview draft pemilik)
- `POST /api/v1/me/invitations/{id}/publish`
- `GET /api/v1/invitations/{slug}`, `POST /api/v1/invitations/{slug}/rsvp`
- `GET /api/v1/admin/overview`, `GET /api/v1/admin/invitations`, `GET /api/v1/admin/templates`

## Belum siap produksi

Jangan menerima pembayaran atau menjual akses sebagai layanan otomatis sebelum semua poin ini selesai dan diuji di hosting:
- Upload foto/audio permanen dengan validasi MIME, ukuran, dan akses file.
- Pengelolaan template penuh dari admin (create/edit/delete + media upload).
- Manajemen tamu, personalisasi nama tamu, QR check-in.
- Payment gateway dan verifikasi webhook.
- Rate limiting login/RSVP, audit log, backup dan pemulihan database.
- Pengujian integrasi PHP/MySQL, session lintas frontend/backend, keamanan, dan alur end-to-end di domain HTTPS.

GitHub Pages hanya dipakai untuk preview frontend. API PHP membutuhkan hosting PHP/MySQL tersendiri; jangan menganggap preview Pages sebagai layanan produksi yang sudah terhubung ke database.
