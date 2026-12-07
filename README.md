# FP_5025251210_5025251199_Heymate

| NRP | Nama |
| --- | --- |
|5025251210     | Fany Haikal Ahmad      |
|5025251199     | Muhammad Aqsan         |

# Heymate a Financial Tracker Web

Sebuah web untuk mencatat pemasukan dan pengeluaran dari beberapa dompet. Setiap pengguna mendaftar, mengelola, dan melihat datanya sendiri.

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

## Struktur Valid

```

financial-tracker/
├── config/
│   └── database.php        
├── includes/
│   ├── auth.php            
│   ├── functions.php       
│   ├── header.php          
│   └── footer.php          
├── auth/
│   ├── register.php
│   ├── login.php
│   └── logout.php
├── wallets/
│   ├── index.php           
│   ├── create.php
│   ├── edit.php
│   └── delete.php
├── categories/
│   ├── index.php
│   ├── create.php
│   ├── edit.php
│   └── delete.php
├── transactions/
│   ├── index.php           
│   ├── create.php          
│   ├── edit.php
│   ├── delete.php
│   └── photo.php           
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── validation.js   
│       └── chart.js        
├── uploads/
│   └── .htaccess           
├── database.sql            
└── index.php               

```

## Penggunaan AI

Haikal
* Tools: meta.ai
* Link: https://www.meta.ai/share/c/du4E27JvBo

Aqsan
* Tools: gemini
* Link: 
