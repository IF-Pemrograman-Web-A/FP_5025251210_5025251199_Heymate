<?php
/**
 * upload.php — penyimpanan foto struk.
 * Pemilik: Haikal
 *
 * Aturan yang dijaga di sini:
 *   - hanya JPG
 *   - maksimal 2 MB
 *   - nama file diacak, nama asli dari pengguna tidak pernah dipakai
 */

declare(strict_types=1);

const FOLDER_UPLOAD   = __DIR__ . '/../uploads/';
const UKURAN_MAKS_FOTO = 2 * 1024 * 1024; // 2 MB dalam byte

/**
 * Memeriksa dan menyimpan satu berkas foto.
 *
 * @param  array|null $file isi $_FILES['foto']
 * @return string|null nama file yang tersimpan, atau null bila tidak ada foto
 * @throws InvalidArgumentException bila berkas ditolak
 */
function simpan_foto(?array $file): ?string
{
    // tidak ada berkas dikirim, dan itu boleh karena foto bersifat opsional
    if ($file === null || ($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    if ($file['error'] !== UPLOAD_ERR_OK) {
        // termasuk saat ukuran melebihi batas php.ini
        throw new InvalidArgumentException('Foto gagal diunggah');
    }

    if ($file['size'] > UKURAN_MAKS_FOTO) {
        throw new InvalidArgumentException('Ukuran foto maksimal 2 MB');
    }

    // is_uploaded_file memastikan berkas benar-benar datang dari form,
    // bukan path yang disisipkan penyerang
    if (!is_uploaded_file($file['tmp_name'])) {
        throw new InvalidArgumentException('Berkas tidak sah');
    }

    // jenis berkas diperiksa dari isinya, bukan dari ekstensi nama,
    // karena nama file gampang dipalsukan
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime  = $finfo->file($file['tmp_name']);

    if (!in_array($mime, ['image/jpeg', 'image/jpg'], true)) {
        throw new InvalidArgumentException('Foto harus berformat JPG');
    }

    // pemeriksaan kedua: pastikan berkas benar-benar gambar yang bisa dibaca
    if (getimagesize($file['tmp_name']) === false) {
        throw new InvalidArgumentException('Berkas bukan gambar yang sah');
    }

    if (!is_dir(FOLDER_UPLOAD)) {
        mkdir(FOLDER_UPLOAD, 0755, true);
    }

    // nama acak 32 karakter, supaya tidak bisa ditebak dan tidak saling menimpa
    $namaBaru = bin2hex(random_bytes(16)) . '.jpg';
    $tujuan   = FOLDER_UPLOAD . $namaBaru;

    if (!move_uploaded_file($file['tmp_name'], $tujuan)) {
        throw new InvalidArgumentException('Foto gagal disimpan');
    }

    return $namaBaru;
}

/**
 * Menghapus berkas foto dari folder uploads.
 * Dipakai saat transaksi dihapus atau fotonya diganti.
 */
function hapus_foto(?string $nama): void
{
    if ($nama === null || $nama === '') {
        return;
    }

    // basename memotong bagian folder, menangkal path traversal
    // seperti "../../index.php"
    $path = FOLDER_UPLOAD . basename($nama);

    if (is_file($path)) {
        unlink($path);
    }
}
