# DompetKu

Aplikasi pencatat keuangan pribadi, mobile-first, dibuat dengan React (Vite), Tailwind CSS v4, lucide-react, dan Supabase.

## Tahap 1 (sudah ada)

- Masuk/daftar dengan email & kata sandi, logout lewat menu avatar
- Kartu ringkasan: total saldo semua dompet, tombol sembunyikan saldo, total Masuk/Keluar bulan ini
- Dompet: daftar geser horizontal, **Samakan saldo**, tambah dan hapus dompet (**Atur** / **+**)
- Transaksi: form Keluar/Masuk, saldo dompet otomatis ikut berubah saat transaksi ditambah atau dihapus
- 10 transaksi terbaru, dengan konfirmasi sebelum dihapus
- Skeleton saat memuat, tampilan kosong (empty state), dan toast untuk error

Navigasi Riwayat, Tabungan, AI, dan tombol Tanya AI masih nonaktif. Fitur ini dikerjakan di Tahap 2.

## Menjalankan

```bash
cp .env.example .env   # isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Kebutuhan Supabase

- Tabel `wallets` dan `transactions` sesuai skema, dengan RLS yang mengizinkan `select/insert/update/delete` jika `user_id = auth.uid()`.
- `transactions.wallet_id` harus berupa **foreign key** ke `wallets.id`. Query `wallets(name)` di daftar transaksi bergantung pada relasi ini.
- Kalau FK diset `ON DELETE RESTRICT`, dompet yang masih punya transaksi tidak bisa dihapus. Aplikasi akan menampilkan pesan yang jelas.

## Sinkronisasi saldo

Sinkronisasi saldo dilakukan di sisi klien, di `src/services/transactions.js`:

- Saldo diubah dengan cara *compare-and-set*: update hanya jalan kalau saldo belum berubah sejak dibaca, dan dicoba ulang jika gagal. Ada di `adjustWalletBalance`.
- Kalau update saldo gagal setelah transaksi tersimpan, transaksi itu dihapus lagi. Begitu juga sebaliknya saat menghapus transaksi.

Untuk jaminan atomik penuh, logika ini bisa dipindah ke trigger atau RPC Postgres. **Jangan** menjalankan trigger dan logika klien bersamaan, karena saldo akan berubah dua kali.

## Struktur

```
src/
  lib/          supabase.js, format.js (Rupiah/tanggal), categories.js, walletIcons.js
  services/     wallets.js, transactions.js   (semua akses Supabase)
  context/      AuthContext, ToastContext
  hooks/        useFinanceData.js
  components/
    ui/           Modal, Button, Field, AmountInput, Skeleton, EmptyState, ConfirmDialog
    auth/         AuthScreen
    layout/       Header, BottomNav
    dashboard/    SummaryCard, QuickActions
    wallets/      WalletSection, WalletCard, SyncBalanceModal, ManageWalletsModal
    transactions/ TransactionModal, TransactionItem, RecentTransactions
  pages/        Dashboard.jsx
```
