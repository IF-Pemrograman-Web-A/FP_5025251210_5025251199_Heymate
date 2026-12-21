# FP_5025251210_5025251199_Heymate

| NRP | Nama |
| --- | --- |
|5025251210     | Fany Haikal Ahmad      |
|5025251199     | Muhammad Aqsan         |

# Heymate a Financial Tracker Web

Sebuah web untuk mencatat pemasukan dan pengeluaran dari beberapa dompet. Setiap pengguna mendaftar, mengelola, dan melihat datanya sendiri.

## Link

https://heymate.infinityfree.io/

## Daftar fitur

| Fitur | Penjelasan |
|---|---|
| Registrasi dan login | Daftar dengan username dan password lalu login dan logout |
| Dompet | berisikan nama, jenis (tunai, bank, e-money), dan saldo awal|
| Kategori | berisikan ikon, nama, dan tipe (pemasukan atau pengeluaran) |
| Transaksi | berisikan nominal, tanggal, dompet, kategori, dan catatan |
| Lampiran foto | dapat menambahkan foto misalnya struk pembelanjaan |
| Ringkasan | Total pemasukan, total pengeluaran, dan total saldo semua dompet |
| Grafik | menunjukkan grafik pengeluaran per bulan |
| Filter | memfilter berdasarkan dompet, tanggal, kategori, dan jenis transaksi |

## Tahapan pengguna

1. **Daftar** dengan username, password, dan konfirmasi password.
2. **Login.**
3. **Tambah dompet** pertama beserta saldo awalnya, misalnya Tunai, BNI, atau GoPay.
4. **Tambah kategori**, misalnya Makan, Transport, atau Gaji.
5. **Catat transaksi:** pilih jenis, nominal, tanggal, dompet, dan kategori, lalu lampirkan foto kalau ada.
6. **Cari transaksi** berdasarkan tanggal ataupun kategori.
7. **Logout.**

## Aturan aplikasi

- Username tidak boleh sama dengan yang sudah terdaftar.
- Transaksi baru bisa dicatat setelah ada minimal satu dompet dan satu kategori.
- Nominal harus angka lebih dari 0.
- Saldo boleh negatif.
- Tidak ada transfer antar dompet.

## Struktur Folder

```

    FP_5025251210_5025251199_Heymate/
    ├── frontend/
    │   ├── public/                          manifest, ikon, service worker   [A]
    │   ├── src/
    │   │   ├── pages/
    │   │   │   ├── Login.jsx                                                 [H]
    │   │   │   ├── Register.jsx                                              [H]
    │   │   │   ├── Wallets.jsx                                               [H]
    │   │   │   ├── Categories.jsx                                            [H]
    │   │   │   ├── Transactions.jsx         daftar + tombol tambah           [H]
    │   │   │   ├── Home.jsx                 beranda                          [A]
    │   │   │   └── Reports.jsx              grafik                           [A]
    │   │   ├── components/
    │   │   │   ├── layout/
    │   │   │   │   ├── Navbar.jsx                                            [H]
    │   │   │   │   └── Layout.jsx           kerangka halaman                 [A]
    │   │   │   ├── common/                  tombol, modal, loading, alert,
    │   │   │   │                            konfirmasi, ikon                 [A]
    │   │   │   ├── wallets/                 WalletForm, WalletCard           [H]
    │   │   │   ├── categories/              CategoryForm, CategoryList       [H]
    │   │   │   ├── transactions/
    │   │   │   │   ├── TransactionForm.jsx  termasuk unggah foto             [H]
    │   │   │   │   ├── TransactionList.jsx                                   [H]
    │   │   │   │   └── TransactionFilter.jsx                                 [A]
    │   │   │   └── dashboard/
    │   │   │       ├── SummaryCards.jsx     kartu total                      [A]
    │   │   │       ├── RecentTransactions.jsx                                [A]
    │   │   │       └── MonthlyChart.jsx                                      [A]
    │   │   ├── services/
    │   │   │   ├── api.js                   pengirim umum                    [A]
    │   │   │   ├── auth.js                                                   [H]
    │   │   │   ├── master.js                dompet + kategori                [H]
    │   │   │   ├── transactions.js                                           [H]
    │   │   │   └── reports.js                                                [A]
    │   │   ├── App.jsx                      routing                          [A]
    │   │   ├── main.jsx                                                      [A]
    │   │   └── index.css                    Tailwind / tema                  [A]
    │   ├── vite.config.js                                                    [A]
    │   └── package.json
    ├── backend/
    │   ├── api/
    │   │   ├── auth.php                                                      [H]
    │   │   ├── wallets.php                                                   [H]
    │   │   ├── categories.php                                                [H]
    │   │   ├── transactions.php             CRUD + terima filter             [H]
    │   │   ├── photos.php                                                    [H]
    │   │   └── reports.php                  ringkasan + data grafik          [A]
    │   ├── includes/
    │   │   ├── database.php                                                  [H]
    │   │   ├── auth_check.php                                                [H]
    │   │   ├── helpers.php                  validasi, respons JSON           [A]
    │   │   ├── upload.php                   simpan & hapus foto              [H]
    │   │   └── query_filter.php             susun kondisi WHERE              [A]
    │   ├── uploads/
    │   ├── .env                             tidak di-commit
    │   └── .env.example
    ├── database/
    │   ├── schema.sql                       berdua
    │   └── seed.sql                                                          [A]
    ├── tests/                               masing-masing ≥ 5                berdua
    ├── docs/                                laporan, hasil tes, Postman      berdua
    ├── .htaccess                            arahkan URL ke index.html        [A]
    ├── .gitignore
    └── README.md                            berdua, termasuk catatan AI
```

## Struktur Database

### users

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT AUTO_INCREMENT | Primary key |
| username | VARCHAR(50) | Wajib, unik |
| password_hash | VARCHAR(255) | Hash bcrypt |
| created_at | TIMESTAMP | Otomatis |

### wallets

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT AUTO_INCREMENT | Primary key |
| user_id | INT | FK ke `users.id`, ON DELETE CASCADE |
| nama | VARCHAR(50) | Wajib, unik per user |
| jenis | ENUM | tunai, bank, ewallet |
| saldo_awal | BIGINT | Rupiah penuh, default 0 |
| created_at | TIMESTAMP | Otomatis |

### categories

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT AUTO_INCREMENT | Primary key |
| user_id | INT | FK ke `users.id`, ON DELETE CASCADE |
| nama | VARCHAR(50) | Wajib, unik per user dan tipe |
| ikon | VARCHAR(20) | Emoji |
| tipe | ENUM | pemasukan, pengeluaran |
| created_at | TIMESTAMP | Otomatis |

### transactions

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INT AUTO_INCREMENT | Primary key |
| user_id | INT | FK ke `users.id`, ON DELETE CASCADE |
| wallet_id | INT | FK ke `wallets.id`, ON DELETE RESTRICT |
| category_id | INT | FK ke `categories.id`, ON DELETE RESTRICT |
| nominal | BIGINT | Selalu positif, arah uang dari tipe kategori |
| tanggal | DATE | Wajib |
| catatan | VARCHAR(255) | Opsional |
| foto | VARCHAR(255) | Opsional, nama file saja |
| created_at | TIMESTAMP | Otomatis |

Index gabungan `(user_id, tanggal, wallet_id, category_id)` untuk mempercepat filter.

### Relasi

| Dari | Ke | Sifat |
|---|---|---|
| users | wallets | 1 ke banyak, ikut terhapus |
| users | categories | 1 ke banyak, ikut terhapus |
| users | transactions | 1 ke banyak, ikut terhapus |
| wallets | transactions | 1 ke banyak, dompet tidak bisa dihapus jika masih dipakai |
| categories | transactions | 1 ke banyak, kategori tidak bisa dihapus jika masih dipakai |

### Yang dihitung, bukan disimpan

| Nilai | Rumus |
|---|---|
| Saldo dompet | saldo_awal + pemasukan − pengeluaran |
| Total saldo | Jumlah saldo semua dompet |
| Jenis transaksi | Diambil dari `categories.tipe` |


## Endpoint API

Semua endpoint membutuhkan sesi login, kecuali `register` dan `login`.
Format respons selalu mengandung `success`.

### Auth

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth.php?action=register` | Daftar akun baru |
| POST | `/api/auth.php?action=login` | Masuk, membuat sesi |
| POST | `/api/auth.php?action=logout` | Keluar, menghapus sesi |
| GET | `/api/auth.php?action=me` | Cek sesi yang sedang aktif |

### Dompet

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/wallets.php` | Daftar dompet beserta saldo berjalan |
| POST | `/api/wallets.php` | Tambah dompet |
| PUT | `/api/wallets.php?id=1` | Ubah dompet |
| DELETE | `/api/wallets.php?id=1` | Hapus dompet |

### Kategori

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/categories.php` | Daftar kategori, opsional `?tipe=pengeluaran` |
| POST | `/api/categories.php` | Tambah kategori |
| PUT | `/api/categories.php?id=1` | Ubah kategori |
| DELETE | `/api/categories.php?id=1` | Hapus kategori |

### Transaksi

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/transactions.php` | Daftar transaksi dengan filter |
| POST | `/api/transactions.php` | Tambah transaksi, kiriman FormData |
| POST | `/api/transactions.php?id=1&_method=PUT` | Ubah transaksi, kiriman FormData |
| DELETE | `/api/transactions.php?id=1` | Hapus transaksi |
| GET | `/api/photos.php?id=1` | Tampilkan foto struk |

Parameter filter untuk `GET /api/transactions.php`:

| Parameter | Isi | Contoh |
|---|---|---|
| `wallet_id` | ID dompet | `2` |
| `category_id` | ID kategori | `1` |
| `tipe` | pemasukan, pengeluaran | `pengeluaran` |
| `dari` | Tanggal awal | `2026-12-01` |
| `sampai` | Tanggal akhir | `2026-12-31` |
| `page` | Halaman, default 1 | `2` |

### Laporan

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/reports.php?action=summary` | Total saldo, pemasukan, pengeluaran |
| GET | `/api/reports.php?action=monthly&tahun=2026` | Pengeluaran per bulan untuk grafik |


## Bentuk Pesan JSON

### Berhasil:

```
{ "success": true, "data": { "id": 12, "nominal": 25000 } }
```

### Daftar dengan halaman:

```
{
  "success": true,
  "data": [ { "id": 12, "tanggal": "2026-12-08", "nominal": 25000,
              "tipe": "pengeluaran", "kategori": "Makan", "ikon": "🍜",
              "dompet": "Tunai", "catatan": "", "foto_url": "/api/photos.php?id=12" } ],
  "meta": { "page": 1, "per_page": 20, "total": 134 }
}
```

### Gagal:

```
{
  "success": false,
  "message": "Data tidak valid",
  "errors": { "nominal": "Nominal harus lebih dari 0" }
}
```


## Pembagian Tugas 

|Bagian|	Haikal| 	Aqsan|
|---|---|---|
|Fitur|	Auth, dompet, kategori, transaksi, foto|	filter, ringkasan, grafik|
|Tampilan| navbar, komponen khusus (form add transaksi dll)|	komponen umum , layout ,icon, grafik|



## Penggunaan AI

Haikal
* Tools: meta.ai
* Link: https://www.meta.ai/share/c/du4E27JvBo

Aqsan
* Tools: gemini
* Link: https://share.gemini.google/qycQdpHSIFTh

## Demo

[![Tonton di YouTube](https://img.youtube.com/vi/G9tDT3m2oDM/hqdefault.jpg)](https://www.youtube.com/watch?v=G9tDT3m2oDM)
