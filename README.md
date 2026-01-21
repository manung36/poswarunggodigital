# Warung Go Digital - POS Kasir Modern

Aplikasi Point of Sale (POS) modern yang dirancang khusus untuk warung, toko kelontong, dan usaha retail kecil-menengah. Kelola transaksi, inventory, dan laporan bisnis dengan mudah melalui interface yang user-friendly.

## Fitur Utama

### 🏪 Dashboard
- Overview penjualan harian dengan statistik real-time
- Quick access ke fitur utama (Transaksi, Produk, Laporan)
- Monitoring stok produk yang hampir habis
- Informasi toko dan status kasir

### 💳 Modul Transaksi (POS)
- **Input Produk**: Pencarian produk, scan barcode, quick select
- **Keranjang Belanja**: Edit quantity, hapus produk, perhitungan real-time
- **Promo & Diskon**: Diskon per item atau total transaksi dengan fleksibilitas penuh
- **Metode Pembayaran**: Tunai, Transfer Bank, E-wallet, Kartu, Cicilan
- **Riwayat Transaksi**: Daftar lengkap semua transaksi dengan filter dan pencarian

### 📦 Manajemen Produk & Inventory
- CRUD lengkap untuk produk (Buat, Baca, Update, Hapus)
- Manajemen kategori produk
- Tracking stok real-time dengan indikator warning dan habis
- Riwayat perubahan stok dengan detail
- Barcode support untuk scanning
- Gambar produk (opsional)

### 📊 Laporan & Analytics
- **Laporan Penjualan**: Analisis detail penjualan dengan filter tanggal
- **Laporan Stok**: Monitoring stok dan nilai inventory
- **Dashboard Analytics**: Visualisasi data penjualan, metode pembayaran, produk terlaris
- **Export Data**: Download laporan dalam format Excel/PDF (siap diintegrasikan)

### 🖨️ Cetak Struk & PDF
- Cetak struk thermal printer real-time
- Format struk professional dengan detail lengkap
- Support untuk berbagai ukuran kertas (80mm, 58mm, A4)
- PDF export untuk arsip digital

### 👥 Manajemen User
- Sistem login aman dengan Supabase Auth
- Role-based access control (Kasir, Manager, Admin)
- Tracking aktivitas kasir
- Profile management

### 📱 Mobile & PWA
- Design fully responsive mobile-first
- Bottom navigation bar khusus mobile
- Progressive Web App (PWA) - installable di home screen
- Offline support dengan caching
- Push notification untuk alert

## Teknologi

### Frontend
- **Framework**: Next.js 16 + React 19
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **State Management**: SWR untuk data fetching
- **PWA**: Service Worker dan Web App Manifest

### Backend
- **API**: Next.js Route Handlers
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth dengan Email/Password
- **Security**: Row Level Security (RLS), bcrypt password hashing

### Deployment
- **Host**: Vercel (optimal untuk Next.js)
- **Database**: Supabase PostgreSQL
- **Storage**: Vercel Blob untuk gambar

## Instalasi & Setup

### Prerequisites
- Node.js 18+ dan npm/yarn
- Akun Supabase (gratis di supabase.com)
- Browser modern dengan support PWA

### Langkah-langkah Setup

1. **Clone Repository**
```bash
git clone <repository-url>
cd warung-go-digital
```

2. **Install Dependencies**
```bash
npm install
# atau
yarn install
```

3. **Setup Database dengan Supabase**
   - Buka [supabase.com](https://supabase.com) dan buat project baru
   - Copy `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Jalankan migration script di Supabase SQL Editor:
     ```sql
     -- Copy isi dari scripts/01-init-database.sql ke SQL Editor
     ```

4. **Konfigurasi Environment Variables**

Buat file `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

5. **Jalankan Development Server**
```bash
npm run dev
# atau
yarn dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

## Struktur Project

```
warung-go-digital/
├── app/
│   ├── auth/
│   │   ├── login/
│   │   ├── sign-up/
│   │   └── sign-up-success/
│   ├── dashboard/
│   │   ├── transaksi/
│   │   │   ├── baru/ (POS)
│   │   │   └── [id]/
│   │   ├── produk/
│   │   │   ├── tambah/
│   │   │   └── [id]/edit/
│   │   ├── laporan/
│   │   │   ├── penjualan/
│   │   │   └── stok/
│   │   ├── setting/
│   │   └── layout.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── forms/
│   │   └── product-form.tsx
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   └── mobile-nav.tsx
│   ├── receipt/
│   │   └── receipt-printer.tsx
│   └── ui/
│       └── (shadcn components)
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── proxy.ts
│   ├── types.ts
│   └── utils.ts
├── public/
│   ├── manifest.json
│   └── (icons, images)
├── scripts/
│   └── 01-init-database.sql
└── proxy.ts (middleware)
```

## Penggunaan

### 1. Login
- Buka aplikasi dan login dengan email + password
- Untuk demo, hubungi admin untuk mendapatkan akun test

### 2. Buat Transaksi
- Pilih menu "Transaksi" → "Transaksi Baru"
- Cari dan tambahkan produk ke keranjang
- Input diskon dan metode pembayaran
- Selesaikan transaksi dan cetak struk

### 3. Kelola Produk
- Menu "Produk" untuk melihat semua produk
- Klik "Tambah Produk" untuk menambah produk baru
- Edit/Hapus produk yang sudah ada
- Monitor stok dan warning

### 4. Lihat Laporan
- Menu "Laporan" untuk overview analytics
- "Laporan Penjualan" untuk detail transaksi
- "Laporan Stok" untuk monitoring inventory

### 5. Cetak Struk
- Dari detail transaksi, klik "Cetak Struk"
- Pilih printer thermal Anda
- Atau save sebagai PDF

## Database Schema Highlights

### Tabel Utama
- **kasir_profiles**: Data kasir (linked ke auth.users)
- **products**: Daftar produk dengan harga dan stok
- **categories**: Kategori produk
- **transactions**: Record setiap penjualan
- **transaction_items**: Detail item per transaksi
- **stock_history**: Riwayat perubahan stok
- **settings**: Konfigurasi sistem

### Row Level Security (RLS)
Semua tabel dilindungi dengan RLS policies:
- Kasir hanya bisa melihat transaksi mereka sendiri
- Manager bisa akses semua transaksi dan produk
- Admin memiliki akses penuh

## Security

- ✅ Password hashing dengan bcrypt
- ✅ Session management dengan cookies HTTP-only
- ✅ Row Level Security (RLS) di database
- ✅ Parameterized queries (prevent SQL injection)
- ✅ Input validation & sanitization
- ✅ HTTPS di production

## Performance Optimization

- ✅ SWR untuk smart caching dan revalidation
- ✅ Image optimization dengan Next.js Image
- ✅ Code splitting dan lazy loading
- ✅ Database indexing untuk query cepat
- ✅ Service Worker caching untuk PWA

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Installasi PWA

### Desktop
1. Buka aplikasi di browser modern
2. Klik icon "Install" di address bar
3. Klik "Install"
4. Aplikasi akan ditambahkan ke desktop/app drawer

### Mobile
1. Buka aplikasi di mobile browser
2. Tap menu "Bagikan" → "Tambahkan ke Layar Utama"
3. Aplikasi siap digunakan

## Troubleshooting

### Login tidak bekerja
- Pastikan email sudah terverifikasi di Supabase
- Cek environment variables sudah benar
- Pastikan koneksi internet stabil

### Data tidak tampil
- Refresh page (Ctrl+R)
- Cek RLS policies di Supabase
- Pastikan user sudah confirm email

### Printer tidak bisa print
- Cek koneksi printer
- Pastikan driver printer ter-install
- Try print dari aplikasi lain terlebih dahulu

## Roadmap Fitur

- [ ] Multi-store support
- [ ] Payment gateway integration (Stripe, Xendit)
- [ ] SMS/Email notification
- [ ] Customer loyalty program
- [ ] Advanced inventory forecasting
- [ ] Accounting integration
- [ ] Mobile app (React Native)

## Kontribusi

Kontribusi sangat diterima! Silakan:
1. Fork repository
2. Buat branch feature (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## Support

Jika ada pertanyaan atau menemukan bug:
- Buka issue di GitHub
- Email: support@warunggodigital.com
- WhatsApp: hubungi tim support

## License

Proyek ini dilisensikan di bawah MIT License - lihat file LICENSE untuk detail.

## Changelog

### v1.0.0 (2025-01-21)
- Initial release
- Fitur POS lengkap
- Manajemen produk & inventory
- Laporan & analytics
- Receipt printing
- PWA support
- Mobile responsive

---

Dibuat dengan ❤️ untuk UMKM Indonesia  
**Warung Go Digital** - Sistem POS Modern untuk Warung Anda
