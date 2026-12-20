# Ruwang Promosi

Demo web katalog promo kuliner dengan halaman pengunjung dan panel admin. Next.js dan TypeScript menghasilkan situs statis. Interaksi demo berjalan di browser.

## Jalankan untuk review

Dari folder repo, gunakan Node.js 24 dan npm.

```powershell
npm ci
npm run build
npm run preview
```

Buka [katalog](http://127.0.0.1:3000/) atau [panel admin](http://127.0.0.1:3000/admin/). Perintah `npm run dev` tersedia untuk pengembangan. Demo review memakai build statis dan penyimpanan browser.

Katalog mengikuti kota atau kabupaten yang dipilih. Promo tersimpan, sesi member simulasi, dan perubahan admin tersimpan di browser. Gunakan alamat yang sama saat berpindah dari panel admin ke katalog demo.

Jika browser memiliki data demo dari penamaan sebelumnya dengan struktur katalog yang sesuai, data tersebut dipindahkan ke penyimpanan Ruwang Promosi saat halaman dibuka.

Periode promo contoh diperbarui otomatis saat kedaluwarsa, termasuk untuk data demo yang sudah tersimpan. Promo baru dari admin dan promo yang periode tanggalnya diubah manual mengikuti tanggal yang ditetapkan.

## Struktur repo

```text
src/
  app/
    page.tsx                         Katalog dan filter
    promo/page.tsx                   Detail, cabang, dan layar kasir
    tersimpan/page.tsx               Promo yang disimpan pengunjung
    admin/page.tsx                   Daftar, formulir, dan publikasi promo
  demo/                              Data fiktif, penyimpanan lokal, dan komponen
  server/
    routes/                          Handler dari template untuk tahap backend
    db.ts                            Klien Prisma untuk tahap backend
public/kuliner/                      Foto kuliner WebP
prisma/
  schema.prisma                      Skema data PostgreSQL
  migrations/                        Migrasi skema berversi
prisma.config.ts                     Konfigurasi CLI Prisma
```

## Alur demo

- Di katalog, pilih kota, buka detail, dan pilih cabang. **Lihat rute** membuka alamat contoh cabang di Google Maps.
- Tekan **Tunjukkan promo ke kasir** sebelum memesan pada cabang dan jadwal yang berlaku (waktu WIB). Promo umum langsung membuka layar kasir. Promo berlabel **Khusus member** meminta login demo jika pengunjung belum masuk. Tombol aktif otomatis sesuai jadwal. Promo tanpa pengaturan jam khusus berlaku sepanjang hari selama periodenya.
- Di admin, klik **Buat promo**, pilih menu, penawaran, dan akses promo, lalu lengkapi syarat yang berlaku. Pilih cabang peserta, cek pratinjau, lalu terbitkan atau jadwalkan. Promo tayang di kota cabang peserta jika periodenya sudah mulai.
- Status **Data promo simulasi** pada halaman publik dan **Admin demo** di panel menandai lingkungan ini. Semua brand, akun, alamat, dan penawaran adalah contoh.

Tampilan memakai Tailwind CSS dan CSS khusus. Dialog lokasi, member, dan layar kasir memakai Radix UI. Ikon berasal dari Lucide. Font Bricolage Grotesque dan Plus Jakarta Sans dimuat dari aset lokal. Foto dibuat dengan ImageGen untuk data demo.

[Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) · [Lucide React](https://lucide.dev/guide/react) · [Fontsource](https://fontsource.org/)

## Pemeriksaan

```powershell
npm run lint
npm run typecheck
npm run build
```

Hasil build statis berada di `out/` dan bisa dilayani oleh server file statis.

## Fondasi database

Skema PostgreSQL, migrasi awal, dan handler katalog dari tahap arsitektur tersimpan di `prisma/` dan `src/server/`. Folder `src/app/` hanya memuat halaman demo. Perintah `db:generate`, `db:validate`, `db:migrate`, `db:deploy`, dan `db:status` tersedia untuk tahap database.
