# Product Requirements Document (PRD) — POS UMKM Merchandise

> **Status Dokumen:** Draft v1.0 (Blueprint Awal & Pedoman Pengembangan)  
> **Target Perangkat Utama:** Smartphone / HP (Mobile-First Web App)  
> **Target Segmen Awal:** UMKM Produk Merchandise (Gantungan Kunci, Stiker, Action Figure, dan produk sejenis dengan varian ukuran)

---

## 1. Latar Belakang & Visi Produk

### 1.1 Masalah di Lapangan
Banyak pelaku UMKM produk merchandise di sekitar masih mengandalkan pencatatan manual (buku tulis, nota kertas, atau chat) saat melayani pembeli di toko maupun di booth acara (*pop-up / event*). Kondisi ini menimbulkan beberapa masalah berulang:
1. **Stok per varian ukuran sering selisih:** Produk seperti stiker, gantungan kunci, atau action figure memiliki beberapa ukuran dan harga berbeda. Penjualan manual sering lupa memotong stok ukuran tertentu.
2. **Rekap omzet harian lambat:** Pemilik toko harus menghitung ulang nota kertas di malam hari untuk mengetahui total penjualan, metode bayar, dan barang terlaris.
3. **Sulit mengukur keuntungan:** Tanpa pencatatan harga modal dan harga jual yang rapi per transaksi, pemilik hanya tahu uang masuk (omzet), bukan perkiraan untung bersih.

### 1.2 Visi & Rencana Monetisasi
Membangun aplikasi **Point of Sale (POS) berbasis web yang ringan di HP**, cepat digunakan kasir dalam hitungan detik, dan disesuaikan khusus untuk produk dengan **varian ukuran**.

Strategi peluncuran bertahap:
1. **Validasi Lapangan (1–2 UMKM Terdekat):** Fokus menyelesaikan alur kasir, manajemen stok varian, dan laporan harian tanpa biaya berlebih.
2. **Iterasi dari Masukan Nyata:** Menyempurnakan UX di HP dan fitur operasional yang paling sering diminta pedagang merchandise.
3. **Ekspansi SaaS Berlangganan:** Membuka pendaftaran multi-toko dengan model *Freemium* (fitur dasar gratis/terbatas) dan paket *Pro* berlangganan bulanan untuk fitur lanjutan (multi-kasir, ekspor laporan, printer thermal, pengingat stok menipis, dll.).

---

## 2. Target Pengguna (Persona)

| Persona | Peran | Kebutuhan Utama | Konteks Penggunaan |
| :--- | :--- | :--- | :--- |
| **Kasir / Penjaga Booth** | Melayani pembeli & input transaksi | Cari barang cepat, pilih ukuran dengan 1–2 ketukan, hitung kembalian tanpa salah, kirim nota digital. | Menggunakan HP dengan satu/dua tangan saat kondisi ramai. |
| **Pemilik UMKM** | Mengelola stok & memantau bisnis | Input produk + varian ukuran, update stok masuk, lihat total omzet harian, perbandingan tunai vs QRIS/transfer. | Menggunakan HP (utama) atau laptop di rumah/toko. |
| **Platform Admin** *(Fase 3)* | Mengelola sistem SaaS | Memantau toko terdaftar, paket aktif, dan status langganan. | Dashboard internal web. |

---

## 3. Tujuan & Metrik Keberhasilan (MVP)

1. **Kecepatan Checkout:** Kasir dapat menyelesaikan 1 transaksi normal (pilih produk, pilih ukuran, bayar, selesai) dalam waktu **< 15 detik** di layar HP.
2. **Akurasi Stok 100%:** Setiap transaksi yang berhasil diselesaikan wajib memotong stok pada **varian ukuran yang tepat** secara konsisten.
3. **Adopsi Rutin:** Minimal 1–2 UMKM mitra uji coba aktif mencatat transaksi harian secara penuh selama 2–4 minggu berturut-turut.

---

## 4. Roadmap & Ruang Lingkup Fitur

### Fase 0 — Prototype Interaktif Lokal *(Status: Saat Ini)*
Tujuan: Memvalidasi tata letak kasir di HP, alur pemilihan varian ukuran, dan kebutuhan antarmuka sebelum menyambungkan database.
* Katalog produk contoh (*Gantungan Kunci, Stiker, Action Figure*) dengan varian ukuran & harga berbeda per ukuran.
* Pencarian produk (nama / SKU) dan filter kategori.
* Pemilihan varian ukuran lewat modal/bottom sheet yang ramah jempol.
* Keranjang belanja melayang (*floating cart bar*) + laci checkout.
* Metode bayar **Tunai** (dengan tombol uang pas / nominal cepat & hitung kembalian) dan **QRIS / Transfer** (pencatatan kasir).
* Pengurangan stok otomatis di state lokal aplikasi + menu kelola/tambah stok cepat.
* Rekap omzet harian & struk digital yang bisa disalin format teksnya untuk WhatsApp.

### Fase 1 — MVP Produksi (Database & Login Nyata)
Tujuan: Siap dipakai harian oleh 1–2 UMKM mitra melalui internet.
* **Autentikasi Akun:** Login/register pemilik toko menggunakan email & password (Supabase Auth).
* **CRUD Produk & Varian:** Tambah/edit/arsip produk, banyak varian ukuran per produk, SKU, harga jual, harga modal (opsional), dan stok awal.
* **Transaksi Persisten & Aman:** Checkout disimpan ke PostgreSQL dan stok dipotong secara atomik di sisi server (mencegah stok minus/race condition).
* **Laporan Harian & Riwayat Nota:** Filter tanggal (hari ini, 7 hari terakhir, bulan ini), ringkasan metode pembayaran, serta detail struk per transaksi.

### Fase 2 — Peningkatan Operasional Merchandise
Tujuan: Mengurangi friksi operasional harian di toko maupun event.
* **Peringatan Stok Menipis (*Low Stock Alert*):** Indikator produk/ukuran yang stoknya di bawah batas aman.
* **Riwayat Pergerakan Stok (*Stock Movement Log*):** Mencatat alasan perubahan stok (terjual, restok masuk, barang rusak/hilang).
* **Diskon & Paket Bundling:** Mendukung promo khas merchandise (misal beli 3 stiker harga khusus) atau diskon nominal/persen di kasir.
* **Dukungan Printer Thermal Bluetooth & Mode Semi-Offline (PWA):** Cetak struk fisik ringkas dan antrean transaksi saat sinyal di event tidak stabil.

### Fase 3 — Monetisasi SaaS Multi-Tenant
Tujuan: Mengubah aplikasi menjadi produk komersial berlangganan.
* **Multi-Tenant (`store_id`):** Banyak UMKM bisa mendaftar mandiri dengan data toko yang terisolasi aman.
* **Multi-Kasir & Hak Akses:** Pemilik toko bisa membuat akun kasir dengan akses terbatas (kasir bisa transaksi, tidak bisa ubah harga modal atau hapus laporan).
* **Sistem Langganan & Billing:** Pembatasan kuota paket Gratis vs Pro serta integrasi payment gateway (Midtrans/Xendit) untuk pembayaran langganan otomatis.

---

## 5. Alur Pengguna Utama (User Flows)

### 5.1 Alur Transaksi Kasir (Mobile)
1. Kasir membuka tab **Kasir** di HP.
2. Kasir mencari barang lewat kotak pencarian atau memilih kategori (*Gantungan Kunci / Stiker / Action Figure*).
3. Kasir mengetuk kartu produk → muncul panel pilihan **Varian Ukuran** beserta harga dan sisa stok tiap ukuran.
4. Kasir memilih ukuran (varian stok `0` otomatis terkunci) → item masuk ke keranjang.
5. Bilah melayang di bawah layar menampilkan jumlah item dan total harga → kasir mengetuk **Bayar**.
6. Kasir menyesuaikan jumlah (*qty*), memilih metode pembayaran (**Tunai**, **QRIS**, atau **Transfer**). Jika Tunai, kasir memilih nominal cepat atau mengetik uang diterima dan melihat kembalian.
7. Kasir menekan **Selesaikan Pembayaran** → transaksi tersimpan, stok varian berkurang, dan muncul **Struk Digital** (bisa disalin untuk WhatsApp pembeli).

### 5.2 Alur Pengelolaan Stok Varian
1. Pemilik membuka tab **Stok**.
2. Pemilik melihat daftar seluruh produk beserta rincian setiap ukuran dan status stoknya (aman, menipis, habis).
3. Pemilik dapat menambah/mengurangi stok masuk secara cepat (pada MVP: termasuk form tambah produk & varian baru).

---

## 6. Persyaratan Non-Fungsional

1. **Mobile-First Usability:** Antarmuka didesain khusus untuk lebar layar smartphone (`360px–430px`), target sentuh tombol nyaman di jari (`>= 40–44px`), dan navigasi utama mudah dijangkau jempol di bagian bawah layar.
2. **Keamanan & Integritas Data:**
   * Perhitungan total transaksi dan pengurangan stok di versi produksi wajib divalidasi di server/database (*database transaction / RPC*), bukan hanya mengandalkan perhitungan browser.
   * Data antar toko pada fase multi-tenant wajib terisolasi dengan kebijakan akses (*Row Level Security*).
3. **Kinerja Ringan:** Halaman kasir tetap ringan dibuka pada jaringan seluler (4G/sinyal standar UMKM).

---

## 7. Batasan & Asumsi Awal
* Pada **Fase 0 & Fase 1**, aplikasi mengasumsikan perangkat HP kasir terhubung ke internet (belum mendukung sinkronisasi *full offline*).
* Metode pembayaran **QRIS / Transfer** pada Fase 1 berfungsi sebagai pencatatan kasir (verifikasi uang masuk tetap dicek dari notifikasi aplikasi QRIS/m-banking pemilik toko), belum terhubung ke webhook payment gateway otomatis.
