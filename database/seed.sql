USE heymate;

-- Password dummy untuk kedua akun di bawah: password123
INSERT INTO users (id, username, password_hash) VALUES
(1, 'aqsan', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(2, 'haikal', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

INSERT INTO wallets (id, user_id, nama, jenis, saldo_awal) VALUES
(1, 1, 'Tunai', 'tunai', 500000),
(2, 1, 'BNI', 'bank', 3000000),
(3, 1, 'GoPay', 'ewallet', 450000);

INSERT INTO categories (id, user_id, nama, ikon, tipe) VALUES
(1, 1, 'Gaji', '💰', 'pemasukan'),
(2, 1, 'Bonus', '🎁', 'pemasukan'),
(3, 1, 'Makan', '🍜', 'pengeluaran'),
(4, 1, 'Transport', '🛵', 'pengeluaran'),
(5, 1, 'Belanja', '🛒', 'pengeluaran');

INSERT INTO transactions (user_id, wallet_id, category_id, nominal, tanggal, catatan) VALUES
(1, 2, 1, 4500000, '2026-01-25', 'Gaji bulan Januari'),
(1, 1, 3, 45000, '2026-01-27', 'Makan siang warteg'),
(1, 3, 4, 28000, '2026-02-10', 'GoRide ke kampus'),
(1, 2, 5, 320000, '2026-02-18', 'Beli kebutuhan bulanan'),
(1, 2, 1, 4500000, '2026-03-25', 'Gaji bulan Maret'),
(1, 3, 3, 65000, '2026-03-28', 'Dimsum & es teh'),
(1, 1, 4, 50000, '2026-06-12', 'Isi bensin'),
(1, 2, 2, 750000, '2026-09-05', 'Fee project desain'),
(1, 3, 3, 85000, '2026-11-19', 'Makan malam bareng'),
(1, 1, 3, 25000, '2026-12-02', 'Kopi Kenangan'),
(1, 3, 4, 18000, '2026-12-05', 'Ojek online'),
(1, 2, 5, 210000, '2026-12-08', 'Beli perlengkapan kuliah');