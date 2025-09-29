# Panduan Mengunggah Proyek ke GitHub

Berikut adalah panduan dasar untuk mengunggah kode proyek ini ke GitHub menggunakan baris perintah (command line).

---

## Skenario 1: Mengunggah Proyek untuk Pertama Kali

Gunakan langkah-langkah ini jika Anda membuat repositori **baru** di GitHub.

### Pra-syarat:
- Anda sudah menginstal Git di komputer Anda.
- Anda memiliki akun GitHub.

### Langkah 1: Inisialisasi Git dan Tambahkan Semua File

Buka terminal atau command prompt di direktori utama proyek Anda, lalu jalankan perintah berikut secara berurutan.

1.  **Inisialisasi Git:**
    ```bash
    git init -b main
    ```

2.  **Tambahkan Semua File:** Perintah ini akan "mementaskan" (stage) semua file dalam proyek untuk persiapan commit. File yang tercantum di `.gitignore` (seperti `.env`) akan otomatis diabaikan.
    ```bash
    git add .
    ```

### Langkah 2: Buat "Commit" Pertama Anda

"Commit" adalah seperti mengambil "snapshot" dari perubahan Anda. Beri nama commit ini dengan pesan yang jelas.

```bash
git commit -m "Initial commit"
```

### Langkah 3: Hubungkan dan Unggah ke GitHub

1.  **Buat Repositori Baru di GitHub:**
    *   Buka situs web [GitHub](https://github.com/new) dan masuk.
    *   Beri nama repositori Anda.
    *   **PENTING**: Jangan centang opsi "Add a README file", "Add .gitignore", atau "Choose a license". Kita sudah memiliki semua file ini.
    *   Klik **"Create repository"**.

2.  **Hubungkan dan Unggah:**
    *   Setelah membuat repositori, GitHub akan menampilkan URL repositori Anda (yang berakhiran `.git`). Salin URL tersebut.
    *   Kembali ke terminal Anda dan jalankan perintah berikut, ganti `URL_REPOSITORI_ANDA.git` dengan URL yang baru saja Anda salin.

    ```bash
    # Menghubungkan repositori lokal Anda ke repositori di GitHub
    git remote add origin URL_REPOSITORI_ANDA.git

    # Mengunggah (push) commit Anda dari lokal ke GitHub
    git push -u origin main
    ```

---

## Skenario 2: Mengunggah Pembaruan ke Repositori yang Sudah Ada

Gunakan langkah-langkah ini setiap kali Anda ingin menyimpan dan mengunggah perubahan baru ke repositori yang sudah ada.

### Langkah 1: Tambahkan Perubahan Terbaru

Perintah ini akan menyiapkan semua file yang telah Anda ubah untuk di-commit.

```bash
git add .
```

### Langkah 2: Buat "Commit" untuk Perubahan Anda

Beri nama "commit" ini dengan pesan yang menjelaskan perubahan yang Anda buat.

```bash
# Ganti "Pesan commit Anda" dengan deskripsi perubahan, misalnya: "Memperbaiki bug di halaman login"
git commit -m "Pesan commit Anda"
```

### Langkah 3: Unggah Perubahan ke GitHub

Perintah ini akan mengirimkan "commit" Anda dari komputer lokal ke repositori di GitHub.

```bash
git push
```

Selesai! Perubahan Anda kini sudah tersimpan di GitHub. Ulangi 3 langkah ini setiap kali Anda ingin mengunggah pembaruan.
