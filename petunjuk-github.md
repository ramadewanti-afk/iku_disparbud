# 3 Langkah Mengunggah Proyek ke GitHub

Berikut adalah panduan dasar untuk mengunggah kode proyek ini ke repositori baru di GitHub menggunakan baris perintah (command line).

### Pra-syarat:
- Anda sudah menginstal Git di komputer Anda.
- Anda memiliki akun GitHub.

---

### Langkah 1: Inisialisasi Git dan Tambahkan Semua File

Buka terminal atau command prompt di direktori utama proyek Anda, lalu jalankan perintah berikut secara berurutan.

1.  **Inisialisasi Git:** Perintah ini akan membuat repositori Git lokal di dalam folder proyek Anda.
    ```bash
    git init -b main
    ```

2.  **Tambahkan Semua File:** Perintah ini akan "mementaskan" (stage) semua file dalam proyek untuk persiapan commit. File yang tercantum di `.gitignore` (seperti `.env` yang berisi kunci rahasia) akan otomatis diabaikan.
    ```bash
    git add .
    ```

---

### Langkah 2: Buat "Commit" Pertama Anda

"Commit" adalah seperti mengambil "snapshot" dari perubahan Anda. Beri nama commit ini dengan pesan yang jelas.

```bash
git commit -m "Initial commit"
```

---

### Langkah 3: Hubungkan dan Unggah ke GitHub

1.  **Buat Repositori Baru di GitHub:**
    *   Buka situs web [GitHub](https://github.com) dan masuk.
    *   Klik tombol **"+"** di pojok kanan atas, lalu pilih **"New repository"**.
    *   Beri nama repositori Anda (misalnya, `iku-disparbud-app`).
    *   Pastikan repositori diatur sebagai **Public** atau **Private** sesuai kebutuhan Anda.
    *   **PENTING**: Jangan centang opsi "Add a README file", "Add .gitignore", atau "Choose a license". Kita sudah memiliki semua file ini.
    *   Klik **"Create repository"**.

2.  **Hubungkan dan Unggah:**
    *   Setelah membuat repositori, GitHub akan menampilkan halaman dengan beberapa perintah. Salin URL repositori Anda (yang berakhiran `.git`).
    *   Kembali ke terminal Anda dan jalankan perintah berikut, ganti `URL_REPOSITORI_ANDA` dengan URL yang baru saja Anda salin.

    ```bash
    # Menghubungkan repositori lokal Anda ke repositori di GitHub
    git remote add origin URL_REPOSITORI_ANDA.git

    # Mengunggah (push) commit Anda dari lokal ke GitHub
    git push -u origin main
    ```

Selesai! Proyek Anda sekarang sudah berhasil diunggah ke GitHub.