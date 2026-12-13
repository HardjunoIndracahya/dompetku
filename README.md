# DompetKu

Aplikasi pencatat keuangan pribadi, mobile-first, dibuat dengan React (Vite), Tailwind CSS v4, lucide-react, dan Supabase.

## Tahap 1 (sudah ada)

- Masuk/daftar dengan email & kata sandi, logout lewat menu avatar
- Kartu ringkasan: total saldo semua dompet, tombol sembunyikan saldo, total Masuk/Keluar bulan ini
- Dompet: daftar geser horizontal, **Samakan saldo**, tambah dan hapus dompet (**Atur** / **+**)
- Transaksi: form Keluar/Masuk, saldo dompet otomatis ikut berubah saat transaksi ditambah atau dihapus
- 10 transaksi terbaru, dengan konfirmasi sebelum dihapus
- Skeleton saat memuat, tampilan kosong (empty state), dan toast untuk error

## Tahap 2 (sudah ada)

- **Pengeluaran [Bulan Tahun]**: rincian pengeluaran bulan ini per kategori, diurutkan dari yang terbesar, dengan persentase dan progress bar
- **6 bulan terakhir**: grafik batang Masuk vs Keluar (recharts). Grafik dimuat terpisah (lazy) supaya halaman awal tetap ringan
- **Riwayat**: semua transaksi dikelompokkan per tanggal, dengan filter Bulan, Dompet, dan Tipe, plus pencarian catatan
- **PWA**: bisa dipasang lewat "Add to Home Screen" (`vite-plugin-pwa`, mode standalone, warna tema `#10b981`)

## Tahap 3 (selesai)

- **Tabungan**: tab `Tabungan`, banner **Punya impian? / Buat** di Beranda, dan ringkasan `Ditabung` di kartu saldo
- **Target tabungan**: buat target (nama & target nominal), hapus target, dan **Tambah Tabungan** dari dompet pilihan (otomatis memotong saldo dompet dan menambah `current_amount`)
- **DompetKu AI**: tab `AI` & tombol **Tanya AI** di Beranda dengan chat interface, tombol cepat (quick prompts), indikator loading, dan rendering Markdown
- **Backend proxy**: Vercel Serverless Function di `api/chat.js` yang memanggil Gemini REST API (`gemini-2.5-flash`) menggunakan `process.env.GEMINI_API_KEY` dengan konteks ringkas dompet, saldo, tabungan, dan pengeluaran bulan ini

### Menjalankan AI di lokal / Vercel

- Di Vercel, tambahkan `GEMINI_API_KEY` di **Project Settings → Environment Variables**.
- Untuk mencoba `/api/chat` secara lokal, jalankan `vercel dev` dengan `GEMINI_API_KEY` di `.env` (perintah `npm run dev` hanya menjalankan frontend Vite tanpa serverless function).

### PWA

- Ikon ada di `public/`. Untuk membuat ulang, jalankan `node scripts/generate-icons.mjs`.
- Service worker hanya dibuat saat `npm run build`. Untuk mencobanya, jalankan `npm run build` lalu `npm run preview`.
- Agar bisa dipasang di HP, aplikasi harus diakses lewat **HTTPS**.

## Menjalankan

```bash
cp .env.example .env   # isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Kebutuhan Supabase

- Tabel `wallets`, `transactions`, dan `savings_goals` sesuai skema, dengan RLS yang mengizinkan `select/insert/update/delete` jika `user_id = auth.uid()`.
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
  services/     wallets.js, transactions.js, savings.js, ai.js
  context/      AuthContext, ToastContext
  hooks/        useFinanceData.js, useMonthTransactions.js, useTransactionDelete.jsx
  components/
    ui/           Modal, Button, Field, AmountInput, Skeleton, EmptyState, ConfirmDialog
    auth/         AuthScreen
    layout/       Header, BottomNav
    dashboard/    SummaryCard, QuickActions, CategoryBreakdown, MonthlyChart, MonthlyBarChart
    history/      HistoryFilters (MonthSwitcher)
    wallets/      WalletSection, WalletCard, SyncBalanceModal, ManageWalletsModal
    savings/      SavingsBanner, GoalCard, CreateGoalModal, AddSavingsModal
    transactions/ TransactionModal, TransactionItem, RecentTransactions
    ai/           MarkdownMessage
  pages/        Dashboard.jsx (tab shell + Beranda), HistoryPage.jsx, SavingsPage.jsx, AIPage.jsx
api/
  chat.js       Vercel Serverless Function (proxy ke Gemini REST API)
```
