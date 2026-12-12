# Dokumen Desain Teknis & UI/UX (`DESAIN.md`) — POS UMKM Merchandise

> **Versi Dokumen:** v1.0  
> **Pendamping:** [PRD.md](./PRD.md)  
> **Tujuan Dokumen:** Menjadi panduan arsitektur sistem, struktur UI mobile, skema database, dan standar kode agar proyek mudah dipahami, dikembangkan bertahap, dan dilanjutkan oleh developer lain.

---

## 1. Pilihan Teknologi (Tech Stack) & Alasannya

| Lapisan | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework Full-Stack** | **Next.js 16 (App Router)** | Mendukung tampilan interaktif React sekaligus logika sisi server (*Server Actions / Route Handlers*) untuk integrasi sensitif (database & payment gateway) dalam 1 repo. |
| **Bahasa Pemrograman** | **TypeScript** | Mencegah bug umum aplikasi kasir (seperti harga `number` tertukar menjadi `string`) dan memudahkan kolaborasi/serah-terima kode karena struktur data terdefinisi jelas. |
| **Styling UI** | **Tailwind CSS v4** | Mempercepat pembuatan antarmuka *mobile-first* yang konsisten dan responsif tanpa file CSS terpisah yang rumit. |
| **Ikon** | **Lucide React / Inline SVG** | Ringan, konsisten, dan mudah dibaca di layar HP. |
| **Backend & Database** *(Fase 1+)* | **Supabase (PostgreSQL + Auth)** | Database relasional sangat cocok untuk relasi `products → product_variants` dan `transactions → transaction_items`, ditambah Auth & *Row Level Security* (RLS) siap pakai untuk multi-toko SaaS. |
| **Hosting** *(Fase 1+)* | **Vercel** | Integrasi native dengan Next.js dan gratis untuk tahap validasi awal. |

---

## 2. Arsitektur Sistem (Fase 0 vs Fase 1+)

Pada **Fase 0 (Prototype)**, seluruh data produk, stok, dan riwayat transaksi disimpan sementara di state React (`useState`) agar alur antarmuka di HP bisa langsung diuji tanpa setup database.

Pada **Fase 1 (Produksi UMKM)**, arsitekturnya menghubungkan browser HP ke Supabase melalui Next.js:

```mermaid
flowchart LR
  User["Kasir / Pemilik (Browser HP)"] --> UI["Next.js App Router (React Client UI)"]
  UI -->|"Auth Session"| SupaAuth["Supabase Auth"]
  UI -->|"Baca Katalog / Laporan"| SupaDB["Supabase PostgreSQL (RLS)"]
  UI -->|"Checkout Request"| ServerAction["Next.js Server Action / API"]
  ServerAction -->|"Atomic RPC Checkout"| SupaDB
  PaymentGW["Midtrans / Xendit (Fase 3)"] -->|"Webhook"| ServerAction
```

---

## 3. Desain UI/UX — Modern Dark Fantasy & Flat Architectural Ledger

Aplikasi POS menghindari gaya *card* generik (`rounded-2xl`, shadow tebal, badge bertumpuk) agar tampilan lebih tajam, modern, dan efisien untuk kasir cepat:

1. **Bahasa Visual (Modern Dark Fantasy):**
   * **Permukaan Obsidian & Arsitektur Garis Tipis (*Hairlines*):** Latar utama menggunakan obsidian gelap (`#0B0A0E`) dengan pembagian zona menggunakan perubahan nada warna tipis (`#121018` / `#16131F`) dan garis batas `1px` (`#241F2E`), tanpa *drop shadow* berat atau kotak kartu membulat.
   * **Aksen Molten Ember & Antique Gold:** Warna fokus utama adalah oranye tempa/emas hangat (`#D96B27` / `#E09B4B`) untuk tombol aksi (`Cari`, `Selesaikan Pembayaran`), dipadukan teks putih gading (`#F2ECE1`) dan abu-abu perak gelap (`#8E869D`).
   * **Tipografi Terukur:** Pairing *display serif* modern (`Cinzel`) untuk aksen judul merek toko, *geometric sans* (`Geist`) untuk keterbacaan antarmuka kasir, dan `Geist Mono` (`tabular-nums`) untuk harga dan SKU.
2. **Tata Letak Responsif (Referensi Split POS + Mobile-First HP):**
   * **Layar Tablet / Desktop (`>= lg`):** Mengadopsi tata letak 2-panel (*Split Workspace*):
     * **Panel Kiri:** Bilah pencarian datar yang menyatu dengan tombol `Cari`, tab kategori berikon sejajar, dan grid produk persegi tanpa *card* (bingkai karya/ikon merchandise tajam + nama produk dan harga langsung di bawahnya).
     * **Panel Kanan (Order Ledger):** Daftar pesanan bergaya buku kas (*ledger rows* dengan garis pemisah tipis, bukan kotak per item), nama pembeli yang dapat diedit, rincian *Subtotal / Metode Bayar / Kembalian / Total*, slot catatan/voucher bergaris putus-putus, dan tombol bayar penuh di bagian bawah.
   * **Layar Smartphone / HP (`< lg`):** Menampilkan grid katalog bersih tanpa *card*, ringkasan order ringkas di bawah layar yang dapat digeser naik menjadi *Order Ledger* penuh saat diketuk, serta **Bottom Dock Bar gelap** yang selalu menempel di bawah (`Kasir`, `Stok`, `Laporan`).
3. **Alur Cepat Varian Ukuran & Struk Digital:**
   * Mengetuk produk langsung membuka **Panel Pilihan Ukuran** dengan daftar varian datar (*size, SKU, sisa stok, harga*).
   * Pembayaran sukses menampilkan **Struk Digital** bertema *dark fantasy ledger* lengkap dengan tombol **Salin Struk WA**.

---

## 4. Desain Database Relasional (Target Fase 1 & SaaS Fase 3)

Desain skema disiapkan menggunakan PostgreSQL (Supabase) agar mendukung **banyak ukuran per produk** dan **siap multi-toko (`stores`)** sejak awal.

```mermaid
erDiagram
  stores ||--o{ products : owns
  stores ||--o{ transactions : records
  products ||--|{ product_variants : has
  transactions ||--|{ transaction_items : contains
  product_variants ||--o{ transaction_items : referenced_by

  stores {
    uuid id PK
    text name
    uuid owner_id
    text plan
    timestamptz created_at
  }

  products {
    uuid id PK
    uuid store_id FK
    text name
    text category
    boolean is_active
    timestamptz created_at
  }

  product_variants {
    uuid id PK
    uuid product_id FK
    text size_label
    text sku
    integer price
    integer cost_price
    integer stock
  }

  transactions {
    uuid id PK
    uuid store_id FK
    text invoice_number
    text payment_method
    integer total_amount
    integer cash_received
    integer change_amount
    timestamptz created_at
  }

  transaction_items {
    uuid id PK
    uuid transaction_id FK
    uuid variant_id FK
    text product_name_snapshot
    text size_label_snapshot
    integer unit_price
    integer quantity
    integer subtotal
  }
```

### Catatan Desain Database Penting
1. **Harga & Stok Ada di `product_variants` (Bukan di `products`):**
   * Di produk merchandise (misal *Action Figure 10cm vs 24cm* atau *Stiker A6 vs A5*), ukuran berbeda bisa memiliki harga, SKU, dan stok yang berbeda.
2. **Kolom `*_snapshot` di `transaction_items`:**
   * Nama produk, label ukuran, dan harga satuan saat transaksi terjadi **wajib disalin** ke `transaction_items`. Tujuannya agar jika di masa depan pemilik mengubah harga atau nama produk, riwayat nota transaksi lama tetap akurat sesuai kenyataan saat dibeli.
3. **Nilai Uang Menggunakan `integer` (Rupiah Penuh):**
   * Hindari tipe *floating point* untuk uang agar tidak terjadi error pembulatan desimal.
4. **Atomic Checkout (Mencegah Stok Minus):**
   * Saat checkout di Fase 1, aplikasi memanggil **PostgreSQL RPC Function** (`process_pos_checkout`) yang mengecek stok `FOR UPDATE`, mengurangi stok varian, dan menyimpan transaksi dalam **1 transaksi database atomik**. Jika salah satu stok tidak cukup, seluruh proses otomatis dibatalkan (*rollback*).
5. **Isolasi Multi-Tenant (Row Level Security):**
   * Setiap tabel bisnis memiliki kolom `store_id` (langsung di `products` & `transactions`, atau lewat relasi `product_id` / `transaction_id`), dilindungi oleh kebijakan RLS Supabase berdasarkan user yang login.

---

## 5. Struktur Direktori Kode (`web-dev/src`)

```text
web-dev/
├── PRD.md                    # Blueprint produk & roadmap bisnis
├── DESAIN.md                 # Dokumen arsitektur teknis & UI/UX ini
├── package.json              # Dependensi & script npm
└── src/
    ├── app/
    │   ├── globals.css       # Tailwind CSS v4 & token palet Dark Fantasy obsidian
    │   ├── layout.tsx        # Root layout, font Cinzel/Geist/Geist Mono, metadata
    │   └── page.tsx          # Entry point halaman POS
    ├── types/
    │   └── pos.ts            # Definisi tipe data TypeScript (Product, Variant, Cart, Transaction)
    ├── data/
    │   └── mock-products.ts  # Data contoh merchandise (Gantungan Kunci, Stiker, Action Figure)
    ├── lib/
    │   └── format.ts         # Helper format Rupiah, tanggal, & teks struk WhatsApp
    └── components/
        └── pos/
            ├── PosApp.tsx            # State utama & tata letak responsif split-pane / mobile dock
            ├── ProductArtwork.tsx    # Ilustrasi SVG dark-fantasy khusus tiap kategori merchandise
            ├── OrderLedgerPanel.tsx  # Panel buku kas pesanan (desktop side panel & mobile drawer)
            ├── VariantModal.tsx      # Modal datar pemilihan varian ukuran saat produk diketuk
            ├── ReceiptModal.tsx      # Tampilan struk digital & tombol salin WhatsApp
            ├── StockTab.tsx          # Daftar tabular stok per varian ukuran tanpa card
            └── ReportTab.tsx         # Rekap omzet harian & riwayat transaksi bergaya ledger
```

### Panduan Migrasi dari Prototype (Fase 0) ke Produksi (Fase 1)
Untuk melanjutkan proyek ini ke database nyata tanpa merombak ulang komponen UI:
1. Tambahkan package `@supabase/supabase-js` dan `@supabase/ssr`.
2. Buat tabel PostgreSQL sesuai bagian **4** dan aktifkan Supabase Auth.
3. Ganti sumber data `INITIAL_PRODUCTS` dari [mock-products.ts](./src/data/mock-products.ts) di `PosApp.tsx` dengan fetch dari Supabase.
4. Ganti fungsi `handleCompleteCheckout` lokal dengan pemanggilan Server Action / RPC `process_pos_checkout`.

---

## 6. Rencana Integrasi Lanjutan (Fase 2–3)

* **Printer Thermal Bluetooth:** Menggunakan *Web Bluetooth API* (Android Chrome) dengan perintah standar ESC/POS 58mm untuk mencetak struk dari objek `Transaction` yang sama.
* **Dukungan Semi-Offline (PWA):** Menambahkan *Service Worker* untuk cache aset UI dan *IndexedDB* untuk antrean transaksi saat sinyal booth acara hilang sementara.
* **Payment Gateway (Midtrans / Xendit):** Route Handler `/api/webhooks/payment` di Next.js App Router untuk memverifikasi signature webhook pembayaran langganan SaaS maupun status QRIS dinamis.
