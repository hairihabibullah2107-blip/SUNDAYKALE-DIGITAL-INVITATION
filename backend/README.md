# SUNDAYKALE API — PHP + MySQL

Backend API awal untuk target hosting PHP 8.2+ dan MySQL 8. Ini fondasi implementasi; integrasi frontend React dan pengujian di hosting masih harus dilakukan.

## Setup hosting

1. Buat database MySQL dan user database dari panel Hostinger.
2. Jalankan SQL dari database/schema.sql melalui phpMyAdmin. Jika hosting tidak mengizinkan CREATE DATABASE/USE, pilih database yang sudah dibuat lalu jalankan bagian mulai dari CREATE TABLE; sesuaikan atau hapus dua baris pertama SQL.
3. Salin config/local.php.example menjadi config/local.php, lalu isi kredensial database. File local.php dikecualikan dari Git.
4. Arahkan document root domain ke folder backend/public atau pasang backend di subfolder domain dengan aturan rewrite yang sesuai.
5. Pastikan HTTPS aktif dan PHP memiliki ekstensi PDO MySQL serta mbstring.
6. Uji endpoint /api/v1/health. Hasil yang diharapkan adalah status ok dan database connected.
7. Buat super admin pertama melalui SSH/terminal hosting: php backend/bin/create-admin.php. Script hanya mengizinkan pembuatan admin jika belum ada admin.

Jangan pernah mengunggah file local.php, password database, atau kredensial pembayaran ke GitHub.

## Endpoint yang tersedia

- GET /api/v1/health — cek API dan koneksi MySQL.
- GET /api/v1/csrf — mengambil token CSRF sesi.
- POST /api/v1/auth/register — membuat akun customer.
- POST /api/v1/auth/login — login berbasis session.
- POST /api/v1/auth/logout — logout dengan CSRF.
- GET /api/v1/me — profil sesi aktif.
- GET /api/v1/me/invitations — daftar undangan milik customer.
- POST /api/v1/me/invitations — membuat draft undangan.
- PATCH /api/v1/me/invitations/{id} — memperbarui detail/konten undangan milik sendiri.
- POST /api/v1/me/invitations/{id}/publish — menerbitkan draft milik sendiri.
- GET /api/v1/templates?event_type=wedding — katalog template terbit.
- GET /api/v1/invitations/{slug} — undangan publik yang sudah diterbitkan.
- POST /api/v1/invitations/{slug}/rsvp — simpan RSVP.
- GET /api/v1/admin/overview — ringkasan khusus admin.
- GET /api/v1/admin/invitations — daftar undangan seluruh customer untuk admin.
- PATCH /api/v1/admin/invitations/{id} — ubah status atau detail undangan.
- DELETE /api/v1/admin/invitations/{id} — arsipkan undangan (super admin).
- GET /api/v1/admin/invitations/{id}/rsvps — daftar RSVP untuk satu undangan.
- GET /api/v1/admin/templates — daftar template untuk admin.
- POST /api/v1/admin/templates — membuat template oleh admin.
- PATCH /api/v1/admin/templates/{id} — memperbarui template.
- DELETE /api/v1/admin/templates/{id} — menyembunyikan template dari katalog (super admin).

## Keamanan

- Password disimpan dengan password_hash dan diverifikasi dengan password_verify.
- Query database menggunakan PDO prepared statements.
- Session cookie menggunakan HttpOnly, SameSite=Lax, dan Secure saat HTTPS.
- Login mengganti session ID; endpoint perubahan data admin memerlukan token CSRF.
- Endpoint admin memeriksa role pada server.
- Batasi akses folder config dan storage dari web; idealnya hanya folder public menjadi document root.
- Tambahkan rate limit login/RSVP, validasi upload, backup, dan audit logging sebelum layanan dibuka untuk umum.

## Batas implementasi saat ini

Frontend React belum terhubung ke API ini. Endpoint admin tambahan sudah tersedia di backend, tetapi belum diuji terhadap MySQL pada hosting. Upload media, payment gateway/webhook, guest check-in QR, rate limiting, audit log otomatis, dan automated integration tests masih belum tersedia. Jangan anggap dashboard demo browser sebagai panel admin produksi.
