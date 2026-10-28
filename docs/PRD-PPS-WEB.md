# Product Requirements Document (PRD)
# PPS Web — Plastic Production System

| Informasi | Nilai |
| --- | --- |
| Versi dokumen | 1.0 — Draft untuk review |
| Tanggal | 24 Oktober 2026 |
| Produk | PPS Web / Plastic Production System |
| Basis penyusunan | Peninjauan source code frontend pada repository `pps_web` |
| Versi aplikasi dalam package | 0.1.0 |
| Pemilik produk dan pemberi persetujuan | Belum ditetapkan |
| Cakupan validasi | Halaman, komponen, server actions, dan kontrak pemanggilan API; belum mencakup pengujian aplikasi berjalan, backend, database, atau perangkat fisik |

## 1. Ringkasan produk

PPS Web adalah aplikasi operasional berbasis web untuk mengelola pencatatan produksi plastik dan pergerakan persediaan. Cakupannya meliputi penerimaan bahan baku, bahan pendukung dan barang dagang; pengolahan dan perakitan; pengelolaan label; penyimpanan dan transfer gudang; pemenuhan penjualan; retur; stock opname; serta pelaporan.

Identitas label menjadi penghubung antara material yang diterima, input dan output proses, pemakaian sebagian, lokasi penyimpanan, dan transaksi keluar. Pengguna dapat menelusuri data sampai tingkat label, serta pallet dan sak pada kategori yang mendukungnya.

Dokumen ini mendeskripsikan kebutuhan produk berdasarkan aplikasi yang sudah dikembangkan, sekaligus mengidentifikasi kebutuhan penyempurnaan. Keberadaan implementasi frontend tidak berarti fitur tersebut sudah lolos pengujian operasional.

### 1.1 Penanda status dan prioritas

| Penanda | Arti |
| --- | --- |
| Terlihat di kode | Halaman/komponen dan pemanggilan API terkait ditemukan; keberhasilan integrasi belum diverifikasi |
| Sebagian | Sebagian alur tersedia, tetapi terdapat batasan, data contoh, atau kebutuhan yang belum terbukti |
| Placeholder | Menu ada, tetapi belum menunjuk halaman fitur tersendiri |
| Usulan | Kebutuhan/target yang ditambahkan dalam PRD dan perlu persetujuan pemilik produk |
| P0 | Wajib untuk integritas transaksi dan kesiapan operasional |
| P1 | Dibutuhkan untuk monitoring, efisiensi kerja, dan kelengkapan produk |
| P2 | Pengembangan lanjutan setelah alur utama stabil |

Prioritas di dokumen ini adalah usulan urutan validasi dan penyempurnaan, bukan pernyataan bahwa seluruh fitur harus dibangun ulang.

## 2. Masalah dan tujuan

### 2.1 Masalah yang hendak diselesaikan

Berikut hipotesis kebutuhan bisnis yang disimpulkan dari struktur produk dan perlu divalidasi bersama pengguna operasional:

1. Pencatatan penerimaan dan hasil produksi perlu konsisten antara tim, mesin, shift, dan gudang.
2. Pemakaian material perlu terlacak sampai tingkat label agar sisa stok dan asal hasil produksi dapat ditelusuri.
3. Perpindahan fisik barang perlu sesuai dengan data gudang, blok, dan lokasi.
4. Pemenuhan penjualan, transfer, dan penggantian retur perlu dicocokkan dengan label yang benar.
5. Stock opname dan laporan perlu memudahkan identifikasi barang yang belum diperiksa serta selisih lokasi.

Dokumen ini belum memiliki baseline pengukuran kesalahan stok, waktu input, atau beban administrasi.

### 2.2 Tujuan produk

| ID | Tujuan | Hasil yang diharapkan |
| --- | --- | --- |
| G-01 | Menyatukan pencatatan proses | Dokumen penerimaan, produksi, dan gudang menggunakan referensi yang konsisten |
| G-02 | Menjaga akurasi persediaan | Pemakaian penuh maupun sebagian tidak menyebabkan stok terhitung ganda |
| G-03 | Menyediakan keterlacakan | Label dapat dihubungkan dengan sumber, pemakaian, dan riwayat perubahan yang tersedia |
| G-04 | Mempercepat pekerjaan lapangan | Operator dapat menggunakan pencarian label, pemindaian pada modul yang mendukung, dan timbangan pada penerimaan bahan baku |
| G-05 | Membantu pengambilan keputusan | Supervisor dan manajemen memperoleh laporan stok, produksi, umur stok, dan produktivitas |
| G-06 | Mengendalikan akses | Pengguna menjalankan tindakan sesuai kewenangan yang ditetapkan |

### 2.3 Indikator keberhasilan — usulan

| Metrik | Definisi pengukuran | Target awal |
| --- | --- | --- |
| Keterlacakan transaksi | Transaksi label yang memiliki referensi dokumen sumber / seluruh transaksi label yang wajib memiliki sumber | 100% pada skenario UAT yang disepakati |
| Konsistensi stok | Kasus uji saldo awal + masuk − keluar = saldo akhir, dihitung per kategori dan satuan | 100% sesuai pada data uji terkontrol |
| Integritas scan | Scan duplikat/tidak valid yang mengubah stok secara keliru | 0 pada pengujian negatif |
| Rekonsiliasi laporan | Selisih laporan terhadap transaksi sumber dengan filter yang sama | 0 selisih yang tidak dapat dijelaskan |
| Kelulusan alur utama | Skenario P0 yang lulus / seluruh skenario P0 | 100% sebelum rilis operasional |
| Efisiensi input | Median waktu penyelesaian transaksi dibanding baseline proses sebelumnya | Target ditetapkan setelah baseline tersedia |

Target di atas belum merupakan hasil pengukuran aplikasi saat ini.

## 3. Pengguna dan kewenangan

Persona berikut adalah usulan kelompok pengguna. Nama role dan pembagian izin final mengikuti organisasi; persona ini belum terbukti identik dengan grup yang tersimpan di backend.

| Pengguna | Tugas utama | Kewenangan yang diusulkan |
| --- | --- | --- |
| Admin sistem | Mengelola akun, grup, dan permission | Administrasi pengguna dan akses |
| Admin master data | Menyiapkan barang, mesin, formula, cetakan, operator, regu, dan lokasi | Kelola master sesuai bagian |
| Petugas penerimaan | Mencatat kedatangan dan kuantitas barang | Buat penerimaan, input rincian, cetak label, selesaikan dokumen |
| Operator produksi | Mencatat input dan output proses | Kelola transaksi pada proses/mesin yang menjadi tanggung jawabnya |
| QC | Mengisi parameter kualitas material | Baca label dan ubah data QC sesuai izin |
| Petugas gudang | Mengelola pemenuhan barang dan penerimaan transfer | Scan, alokasi lokasi, penjualan, retur, dan transfer sesuai izin |
| Supervisor/kepala regu | Memeriksa proses dan menangani koreksi | Monitoring, penyelesaian, dan pembukaan kembali hanya jika diberikan hak |
| PPIC/perencana produksi | Memantau kebutuhan stok dan membuat SPK | Monitoring rekomendasi serta pembuatan SPK barang jadi |
| Petugas stock opname | Menghitung barang pada lokasi penugasan | Akses lokasi yang ditugaskan dan pencatatan hasil melalui kanal scan yang ditetapkan |
| Manajemen | Memantau hasil dan persediaan | Baca dashboard dan laporan sesuai lingkup |

Hak baca, tambah, ubah, hapus, cetak ulang, keputusan retur, penyelesaian, dan pembukaan kembali perlu dibedakan. Penyembunyian menu di frontend harus dilengkapi otorisasi pada backend.

## 4. Ruang lingkup dan kondisi saat ini

### 4.1 Inventaris fitur

| Area | Cakupan yang ditemukan | Status |
| --- | --- | --- |
| Autentikasi | Username/password, alur NIK bersyarat, konfirmasi identitas, logout, profil ringkas, permission pengguna | Terlihat di kode |
| Dashboard utama | Kartu ringkasan dan tabel aktivitas produksi | Sebagian — data contoh |
| Notifikasi header | Daftar notifikasi | Sebagian — data contoh |
| Penerimaan | Bahan baku, bahan pendukung, dan barang dagang | Terlihat di kode |
| Produksi | Washing, Broker, Crusher, Mixer, Inject, Gilingan, Stamping, Pasang Kunci, Packing Spanner, dan Packing | Terlihat di kode |
| Label | Bahan Baku, Washing, Bonggolan, Broker, Crusher, Furniture WIP, Gilingan, Mixer, Packing, Reject, Barang Dagang | Terlihat di kode |
| Label Bahan Pendukung | Entri menu kategori label tersendiri | Placeholder; pencetakan label ada pada alur penerimaannya |
| Warehouse | Penjualan, Good Transfer, In Transit, Retur v3, Retur Old, dan Trade In | Terlihat di kode |
| Operasional | Stock, Bongkar Susun, Sortir Reject, Stock Opname, dan Stock Opname Old | Terlihat di kode |
| SPK | Monitoring stok barang jadi, rekomendasi, pembuatan, detail, riwayat, dan cetak SPK | Terlihat di kode |
| Mapping | Blok/lokasi, isi lokasi, riwayat lokasi label, dan editor layout | Terlihat di kode |
| Laporan | Katalog, parameter, tabel, PDF, dan ekspor XLSX sesuai jenis laporan | Terlihat di kode; beberapa item katalog belum memiliki kode laporan |
| Master | Operator/regu, mesin, barang, cetakan/warna, formula, blok/lokasi | Terlihat di kode |
| Sistem | User dan Role/Permission Group; pengelolaan item permission pada modul grup | Terlihat di kode |
| History dan Permission mandiri | Menu tersendiri | Placeholder; riwayat audit kontekstual dan pengelolaan permission sudah ditemukan di modul lain |

### 4.2 Di luar cakupan baseline

Belum ditemukan sebagai modul lengkap dalam repository yang ditinjau: akuntansi/GL, perpajakan, payroll, pembayaran, pengadaan/PO lengkap, CRM, perencanaan kapasitas otomatis, aplikasi mobile native, sinkronisasi offline, serta integrasi otomatis seluruh mesin pabrik.

Keberadaan field `invoiceType` pada penjualan tidak menetapkan cakupan penerbitan faktur keuangan. Panel Inject realtime juga tidak menjadi bukti adanya pengambilan data otomatis dari mesin.

## 5. Alur pengguna utama

| ID | Alur | Langkah utama dan hasil |
| --- | --- | --- |
| J-01 | Masuk ke aplikasi | Masukkan kredensial → lengkapi/konfirmasi NIK bila diminta → terima sesi valid → akses menu sesuai kewenangan |
| J-02 | Penerimaan bahan baku | Pilih tim → buat dokumen → pilih batch/supplier → tambahkan pallet dan sak → catat berat aktual serta potongan → lengkapi QC sesuai kebutuhan → cetak label → selesaikan penerimaan |
| J-03 | Pelaksanaan produksi | Pilih proses/mesin → tetapkan tanggal, shift, regu/operator dan waktu → input label material yang diperbolehkan → catat hasil → buat/cetak label output → periksa → tandai selesai |
| J-04 | Pemenuhan penjualan | Buat dokumen dan item kebutuhan → scan label → konfirmasi pemakaian sebagian bila diperlukan → pantau pemenuhan per item sampai selesai |
| J-05 | Transfer gudang | Buka dokumen transfer → scan kebutuhan → kirim → tampil di In Transit → pilih lokasi gudang tujuan → scan penerimaan → pantau status sampai diterima |
| J-06 | Retur | Buat dokumen dan item → tentukan keputusan penggantian per item → buat label hasil sesuai aturan → scan barang pengganti bila diperlukan → periksa pemenuhan → selesaikan |
| J-07 | Stock opname | Pilih periode/kategori → preview dan generate → tugaskan petugas ke lokasi → pantau hasil scan → tinjau label belum discan dan selisih lokasi → koreksi sesuai izin → selesaikan → cetak laporan |
| J-08 | Monitoring | Pilih stok, mapping, SPK, atau laporan → terapkan parameter → telusuri rincian → unduh/cetak hasil bila tersedia |

Urutan proses manufaktur bergantung pada jenis produk dan formula. Semua barang tidak wajib melewati seluruh proses. Kanal input scan stock opname perlu dikonfirmasi karena frontend web yang ditinjau terutama menyediakan penugasan, monitoring, koreksi hasil, dan penyelesaian.

## 6. Kebutuhan fungsional

Kriteria penerimaan berikut merupakan target UAT. Kriteria ini tidak menyatakan bahwa seluruh perilaku sudah terverifikasi.

### FR-01 — Autentikasi dan sesi [P0; Terlihat di kode]

**Kebutuhan:** Pengguna masuk dengan username/password. Jika backend meminta NIK, pengguna memasukkan NIK, meninjau identitas karyawan, lalu mengonfirmasi atau menggantinya. Logout mengakhiri sesi aplikasi.

**Kriteria penerimaan:**

- Kredensial kosong, salah, akun tidak aktif, dan NIK tidak ditemukan menghasilkan pesan yang sesuai tanpa membuat sesi sukses.
- Konfirmasi NIK yang berhasil menghasilkan sesi dan membuka halaman utama; token kosong tidak dianggap login berhasil.
- Halaman operasional mengarahkan pengguna tanpa sesi ke login. Logout menghapus sesi.
- Masa cookie saat ini 12 jam; perilaku token kedaluwarsa harus diuji terhadap backend.

### FR-02 — User, role, dan permission [P0; Sebagian]

**Kebutuhan:** Admin mengelola pengguna, keterkaitan karyawan/grup, grup permission, dan daftar izin. Akses menu dan tindakan mengikuti kewenangan pengguna.

**Kriteria penerimaan:**

- Perubahan grup dan izin tersimpan serta diterapkan pada akses berikutnya sesuai kebijakan sesi yang disepakati.
- Akun tanpa hak tidak dapat melakukan tindakan melalui URL langsung maupun request API.
- Kegagalan pemuatan permission menampilkan keadaan yang jelas dan tidak memberikan kewenangan tambahan.

**Catatan saat ini:** Filter sidebar tersedia, tetapi ketika pengambilan permission gagal, layout menggunakan `null` agar menu tetap tampil. Otorisasi backend perlu diverifikasi sebelum menyatakan pengendalian akses lengkap.

### FR-03 — Master data [P0; Terlihat di kode]

**Kebutuhan:** Pengguna berwenang mengelola operator/regu, mesin produksi, kategori barang, cetakan/warna, formula, serta blok/lokasi. Master Barang mendukung form dinamis berdasarkan metadata backend.

**Kriteria penerimaan:**

- Field wajib, tipe angka, panjang teks, dan relasi pilihan mengikuti metadata/aturan kategori.
- Data nonaktif tidak ditawarkan untuk transaksi baru sesuai kebijakan; transaksi historis tetap dapat dibaca.
- Perubahan master yang sudah direferensikan tidak merusak keterlacakan dokumen lama.
- Formula dan pasangan cetakan/warna dapat ditampilkan kembali sesuai hasil penyimpanan.

### FR-04 — Penerimaan bahan baku [P0; Terlihat di kode]

**Kebutuhan:** Petugas mengelola penerimaan per tim, batch bahan baku/supplier, nomor kendaraan jika tersedia, pallet, sak, jenis plastik, berat, dan status penyelesaian.

**Kriteria penerimaan:**

- Dokumen memiliki nomor unik, tim, tanggal, dan rincian pallet/sak yang dapat ditelusuri.
- Berat aktual dan berat setelah potongan tersimpan sebagai nilai yang berbeda jika keduanya tersedia.
- Total berat dan jumlah pallet/sak sesuai rincian dokumen.
- Penghapusan rincian yang sudah dipakai proses lain ditolak atau mengikuti prosedur koreksi resmi.
- Penyelesaian dokumen hanya berhasil setelah prasyarat backend terpenuhi dan status tersimpan terlihat pada riwayat.

### FR-05 — Timbangan dan display penerimaan [P0 untuk stasiun timbang; Terlihat di kode]

**Kebutuhan:** Petugas menghubungkan timbangan serial, menerima pembacaan berat, dan membuka display timbang terpisah yang menunjukkan konteks penerimaan serta ringkasan sak.

**Kriteria penerimaan:**

- Perangkat uji yang disepakati menghasilkan angka berat yang benar tanpa menggandakan pencatatan satu pembacaan.
- Port tidak tersedia, sedang digunakan, terputus, atau akses browser ditolak menghasilkan pesan yang dapat ditindaklanjuti.
- Display mengikuti data penerimaan aktif dan menangani penutupan/koneksi putus.
- Browser yang tidak mendukung menampilkan informasi keterbatasan.

**Batasan implementasi:** Pembaca memakai Web Serial dengan konfigurasi 9600 baud, 8N1 dan jeda pembacaan 3 detik. Display menggunakan komunikasi `BroadcastChannel` antarjendela pada origin yang sama. Dukungan display lintas perangkat belum terbukti.

### FR-06 — Penerimaan bahan pendukung dan barang dagang [P0; Terlihat di kode]

**Kebutuhan:** Petugas membuat penerimaan per tim, memilih supplier dan material/barang, mencatat item, mengelola label, melihat riwayat, dan menyelesaikan dokumen.

**Kriteria penerimaan:**

- Item wajib mengacu pada master yang benar dan memiliki jumlah positif sesuai satuan.
- Rincian, total, status cetak, dan status selesai sesuai respons penyimpanan.
- Hapus dokumen/label mengikuti status pemakaian dan kewenangan pengguna.
- Label PDF dapat dimuat dan status cetaknya diperbarui melalui alur yang ditentukan.

### FR-07 — Pengelolaan transaksi produksi [P0; Terlihat di kode]

**Kebutuhan:** Operator mengelola transaksi Washing, Broker, Crusher, Mixer, Inject, Gilingan, Stamping, Pasang Kunci, Packing Spanner, dan Packing melalui daftar mesin, daftar produksi, serta detail input/output.

**Kriteria penerimaan:**

- Header mencatat nomor produksi, tanggal, mesin, waktu/shift, operator/regu, dan atribut khusus proses yang berlaku.
- Jadwal bentrok ditangani sesuai aturan mesin dan proses; konflik yang ditolak menampilkan referensi yang membantu koreksi.
- Data produksi selesai atau terkunci tidak dapat diubah tanpa kewenangan dan prosedur yang disetujui.
- Penyelesaian, pembukaan kembali, pembagian waktu, dan penghapusan hanya tersedia pada proses serta status yang mendukungnya.

### FR-08 — Input material dan pemakaian sebagian [P0; Terlihat di kode]

**Kebutuhan:** Operator menambahkan input melalui label dan memilih stok yang tersedia. Kategori input mengikuti aturan proses/formula; pemakaian sebagian hanya berlaku pada kategori yang mendukung.

**Kriteria penerimaan:**

- Label tidak dikenal, jenis tidak sesuai, sudah habis, atau jumlah melebihi sisa ditolak tanpa perubahan stok.
- Pemakaian penuh mengurangi saldo yang benar; pemakaian sebagian mempertahankan sisa yang dapat ditelusuri.
- Request ulang dan pemakaian bersamaan tidak menyebabkan saldo negatif atau konsumsi ganda.
- Penghapusan input yang diizinkan mengembalikan saldo sesuai sumbernya dan tercatat dalam riwayat yang relevan.

### FR-09 — Output produksi dan label hasil [P0; Terlihat di kode]

**Kebutuhan:** Operator mencatat output sesuai proses: material hasil, Furniture WIP, barang jadi, bonggolan, atau reject. Sistem menghubungkan output dengan dokumen produksi.

**Kriteria penerimaan:**

- Jenis dan satuan output sesuai proses; berat/jumlah positif dan rincian sak tersedia jika diwajibkan.
- Label hasil dapat ditelusuri ke nomor produksi dan ditampilkan di modul label terkait.
- Pembuatan dan penghapusan output mengubah persediaan satu kali secara konsisten.
- Output yang sudah digunakan transaksi berikutnya tidak dapat dihapus tanpa penanganan ketergantungan.

### FR-10 — Inject realtime [P0 bila mode realtime digunakan; Terlihat di kode]

**Kebutuhan:** Operator mencatat hasil dalam slot waktu per jam dengan batas waktu input, target pcs per label, sisa antarjam, downtime, batch hasil, dan penghentian/pergantian produksi.

**Kriteria penerimaan:**

- Slot menampilkan status Tersimpan, Input, Belum waktunya, atau Terlewat sesuai aturan waktu.
- Sisa kuantitas antarjam dan keputusan melanjutkan/reset sisa produksi sebelumnya menghasilkan jumlah label yang benar.
- Batch tersimpan tidak dibuat ganda ketika operator mengirim ulang.
- Pergantian, penghentian, dan shift melewati tengah malam menjaga urutan waktu serta jumlah hasil.

**Batasan:** Istilah realtime mengacu pada alur input berdasarkan waktu. Pengambilan output otomatis dari mesin belum dapat dinyatakan tersedia.

### FR-11 — Pengelolaan label, QC, dan audit [P0; Terlihat di kode]

**Kebutuhan:** Pengguna mencari label per kategori, membuka rincian, meninjau penggunaan/sisa, mengelola label jika diizinkan, serta membuka riwayat audit. QC tersedia untuk kategori yang mendukungnya, antara lain Bahan Baku, Washing, Broker, dan Mixer.

**Kriteria penerimaan:**

- Nomor label, jenis, rincian kuantitas, penggunaan, dan lokasi ditampilkan sesuai kategori.
- Parameter QC seperti moisture, melting index, elasticity, tenggelam, dan density hanya ditampilkan/disimpan pada kategori yang mendukung.
- Riwayat yang tersedia memuat pelaku, waktu, dan perubahan sebelum/sesudah; cakupan event harus diverifikasi pada backend.
- Mengubah data QC atau jenis tidak menghapus hubungan transaksi yang sudah terbentuk.

### FR-12 — Pencetakan dan cetak ulang label [P0; Terlihat di kode]

**Kebutuhan:** Sistem menyediakan PDF label, status/jumlah cetak sesuai kategori, serta penguncian cetak untuk mencegah proses bersamaan. Hak reset atau cetak ulang perlu ditetapkan.

**Kriteria penerimaan:**

- Dua pengguna yang mencetak label sama secara bersamaan ditangani oleh mekanisme lock backend.
- Kegagalan memperoleh PDF tidak dianggap pencetakan berhasil dan lock dapat dipulihkan.
- Nomor serta jumlah label pada PDF sesuai data sumber.
- Status cetak merupakan catatan alur aplikasi; sistem tidak mengklaim mengetahui hasil fisik printer tanpa konfirmasi/integrasi yang mendukung.

### FR-13 — Monitoring stok [P0; Terlihat di kode]

**Kebutuhan:** Pengguna melihat stok per kategori/jenis dan menelusuri label tersisa. Bahan baku membedakan sumber stok proses dan pakai.

**Kriteria penerimaan:**

- Nilai ditampilkan dengan satuan yang benar: kg untuk kategori berbasis berat, pcs untuk Furniture WIP dan barang jadi.
- Total jenis dapat direkonsiliasi dengan rincian label pada lingkup data yang sama.
- Kegagalan salah satu sumber data ditandai sebagai kegagalan, bukan ditampilkan sebagai stok nol yang sah.

### FR-14 — Penjualan dan pemenuhan label [P0; Terlihat di kode]

**Kebutuhan:** Petugas membuat dokumen pembeli dan item Furniture WIP/barang jadi/barang dagang, kemudian memenuhi kebutuhan melalui scan label. Dokumen mendukung tanggal, tipe invoice, dan catatan.

**Kriteria penerimaan:**

- Kebutuhan pcs, pcs hasil scan, dan status pemenuhan terlihat per item.
- Label harus cocok dengan kategori dan jenis item serta memiliki saldo cukup.
- Jika jumlah label melebihi kebutuhan, sistem meminta konfirmasi pemakaian sebagian sesuai dukungan backend.
- Pengiriman ulang scan tidak menggandakan pemenuhan; perubahan/hapus mengikuti kondisi dokumen.

### FR-15 — Good Transfer dan In Transit [P0; Terlihat di kode]

**Kebutuhan:** Gudang asal memenuhi dokumen transfer melalui scan, dapat membatalkan scan yang diizinkan, lalu menandai pengiriman. Gudang tujuan memproses dokumen terkirim melalui In Transit dan mencatat lokasi penerimaan.

**Kriteria penerimaan:**

- Gudang asal/tujuan, kebutuhan, hasil scan, dan status pemenuhan tersaji jelas.
- Barang yang dikirim dapat ditelusuri sampai penerimaan tanpa terhitung sebagai stok tersedia di dua gudang sekaligus.
- Lokasi penerimaan aktif dan berada di gudang tujuan.
- Penerimaan parsial, scan ulang, dan label berlebih ditangani tanpa duplikasi.

**Batasan:** Frontend menunjukkan daftar/detail, scan, kirim, dan terima. Pembuatan dokumen transfer serta tindakan batal/tolak belum terbukti tersedia di web meskipun status terkait ada pada kontrak data.

### FR-16 — Retur v3 dan trade in [P0; Terlihat di kode]

**Kebutuhan:** Retur mendukung item, keputusan DIGANTI/TIDAK_DIGANTI, label hasil, pemenuhan barang pengganti, undo scan, dan penyelesaian. Trade in mencatat supplier, salesperson, tanggal, jenis reject, berat, dan referensi label reject.

**Kriteria penerimaan:**

- Item retur menunjukkan keputusan dan sisa kewajiban penggantian secara benar, termasuk keputusan campuran dalam satu dokumen.
- Barang pengganti sesuai kebutuhan; pemenuhan sebagian dan undo tidak merusak saldo.
- Penyelesaian mengikuti keputusan, status lock, dan prasyarat pemenuhan backend.
- Penerimaan trade in memiliki berat positif dan label reject yang dapat ditelusuri; kebijakan pembatalan perlu disepakati.

### FR-17 — Bongkar Susun dan Sortir Reject [P0; Terlihat di kode]

**Kebutuhan:** Petugas mengubah pengelompokan material melalui Bongkar Susun dan memilah hasil melalui Sortir Reject. Input/output harus tetap dapat ditelusuri dan menggunakan satuan kategori yang benar.

**Kriteria penerimaan:**

- Bongkar Susun mendukung rincian sak atau pemakaian sebagian hanya pada kategori yang diizinkan.
- Sortir Reject menampilkan input, output barang jadi/reject, serta ringkasan keseimbangan kuantitas.
- Ketidakseimbangan mengikuti toleransi yang disetujui; aplikasi tidak menyamakan kg dengan pcs.
- Label hasil, penghapusan/koreksi, dan PDF dapat direkonsiliasi dengan transaksi sumber.

### FR-18 — Stock opname [P0; Terlihat di kode untuk pengelolaan web]

**Kebutuhan:** Supervisor memilih periode/kategori, meninjau preview, membuat sesi opname, menugaskan pengguna per lokasi, memantau hasil scan, meninjau mismatch, menyelesaikan, dan mencetak laporan.

**Kriteria penerimaan:**

- Preview dan hasil generate memakai lingkup periode/kategori yang sama.
- Status mengikuti `not_started`, `in_progress`, dan `completed`.
- Label belum discan dan scan dari lokasi berbeda terlihat terpisah; label tanpa lokasi tetap dapat diidentifikasi.
- Hasil mismatch dapat dihapus oleh pengguna berwenang untuk scan ulang, dengan pengaruh saldo/status yang benar.
- Ringkasan per jenis, blok, dan pengguna sesuai rincian. Setelah selesai, kanal scan menolak perubahan baru sesuai aturan backend.

**Ketergantungan:** Endpoint/proses scan dan perangkat yang dipakai petugas perlu dikonfirmasi bersama sistem terkait. Kehadiran status hasil scan di web tidak membuktikan web menyediakan seluruh alur scan lapangan.

### FR-19 — Mapping gudang [P1; Terlihat di kode]

**Kebutuhan:** Pengguna melihat blok dan lokasi, isi label, jenis yang diperbolehkan, total kuantitas, serta riwayat perpindahan lokasi label. Pengguna berwenang mengatur layout grid.

**Kriteria penerimaan:**

- Lokasi terhubung ke blok dan gudang yang benar.
- Pasangan kategori/jenis, status aktif, dan layout yang disimpan tampil kembali secara konsisten.
- Riwayat menunjukkan waktu, pelaku, lokasi sebelum, dan lokasi sesudah jika data tersedia.
- Total kuantitas dan berat disajikan dengan satuan serta kategori yang jelas.

### FR-20 — SPK produksi barang jadi [P1; Terlihat di kode]

**Kebutuhan:** PPIC memantau stock, min/max stock, MPQ, kuantitas rekomendasi, dan status kebutuhan; memilih item dan kuantitas SPK; lalu meninjau detail, riwayat, dan hasil cetak.

**Kriteria penerimaan:**

- Pencarian, filter status, urutan, dan pagination menjaga kecocokan item serta ringkasan.
- SPK menyimpan kuantitas diminta dan snapshot informasi yang disediakan backend, termasuk stok/rekomendasi saat pembuatan.
- Kuantitas produksi/selesai dan status dapat ditelusuri pada detail/riwayat.
- Rumus rekomendasi, arti MPQ, dan hubungan SPK dengan realisasi produksi dikonfirmasi; frontend tidak mengarang rumus.

### FR-21 — Laporan dan ekspor [P1; Sebagian]

**Kebutuhan:** Pengguna membuka laporan sesuai kategori dan parameter. Kelompok laporan meliputi stok, mutasi, penerimaan/kartu stok bahan baku, umur stok, produksi, rekap proses/harian, produktivitas, semua label, Bongkar Susun, Sortir Reject, dan QC Broker.

**Kriteria penerimaan:**

- Tanggal, rentang tanggal, warehouse, jenis rekap, dan batas umur stok diterapkan sesuai definisi laporan.
- Hasil tabel, PDF, dan XLSX menggunakan parameter yang sama pada jenis laporan yang mendukung format tersebut.
- Data kosong, parameter tidak valid, akses ditolak, dan kegagalan API memiliki pesan jelas.
- Item katalog tanpa konfigurasi laporan tidak dianggap sebagai fitur yang sudah selesai.

### FR-22 — Dashboard dan notifikasi [P1; Usulan integrasi]

**Kebutuhan:** Dashboard menampilkan ringkasan produksi dan persediaan dari sumber aktual. Notifikasi menampilkan kejadian operasional yang relevan bagi pengguna jika layanan pendukung telah tersedia.

**Kriteria penerimaan:**

- Angka dashboard memiliki definisi, periode, satuan, cakupan gudang, dan waktu pembaruan yang jelas.
- Nilai dapat direkonsiliasi ke laporan yang menggunakan definisi sama.
- Data contoh tidak ditampilkan sebagai informasi operasional aktual.
- Jenis kejadian, penerima, status baca, dan masa simpan notifikasi disepakati sebelum implementasi.

## 7. Aturan bisnis dan konsistensi data

| ID | Aturan | Status/keputusan |
| --- | --- | --- |
| BR-01 | Nomor dokumen dan label unik dalam ruang identitasnya; nomor historis tidak digunakan ulang untuk transaksi berbeda | Target P0; mekanisme backend perlu diverifikasi |
| BR-02 | Nilai kg dan pcs dihitung terpisah; konversi hanya dengan aturan eksplisit per jenis barang | Target P0 |
| BR-03 | Saldo label tidak boleh negatif; satu kuantitas tidak boleh dikonsumsi dua transaksi pada waktu bersamaan | Target P0; perlu uji konkurensi |
| BR-04 | Pemakaian sebagian menyimpan referensi label asal dan sisa yang dapat digunakan kembali sesuai kategori | Terlihat di kontrak beberapa modul |
| BR-05 | Berat penerimaan tersimpan = berat aktual × (1 − persentase potongan/100), dibulatkan 2 desimal; jenis dalam daftar pengecualian melewati potongan | Terlihat di kode penerimaan |
| BR-06 | Potongan mendukung mode tetap dan mode rentang; mode rentang saat ini memilih persentase secara acak dari batas konfigurasi | Perlu persetujuan pemilik proses serta keputusan penyimpanan nilai/rule yang dipakai agar dapat diaudit |
| BR-07 | Status selesai dan lock membatasi koreksi; pembukaan kembali memerlukan otorisasi dan pencatatan perubahan | Target P0; matriks per modul belum disepakati |
| BR-08 | Penghapusan dokumen/label mempertimbangkan penggunaan pada transaksi berikutnya | Target P0 |
| BR-09 | Status dokumen transfer dibedakan dari status pemenuhan; In Transit web mengambil dokumen berstatus `SHIPPED` | Terlihat di kode |
| BR-10 | Keputusan retur per item dipisahkan dari status selesai dokumen dan kewajiban penggantian | Terlihat di kontrak Retur v3 |
| BR-11 | Hasil opname selesai tidak menerima scan baru; prosedur koreksi sesudah selesai perlu ditetapkan | Target didukung pesan UI; perlu uji backend |
| BR-12 | Jadwal shift dan bucket Inject mempertimbangkan batas hari dan sumber waktu yang disepakati | Target P0; zona waktu operasional perlu konfirmasi |
| BR-13 | Pembaruan stok, pembuatan label, serta status dokumen yang saling terkait harus berhasil bersama atau dibatalkan bersama | Target P0; transaksi atomik pada backend belum diverifikasi |
| BR-14 | Cetak ulang tidak menciptakan stok baru; status cetak aplikasi dibedakan dari keberhasilan printer fisik | Target P0 |

### 7.1 Status yang sudah terlihat

| Objek | Representasi dalam kontrak frontend | Implikasi |
| --- | --- | --- |
| Penerimaan | `isComplete`, waktu selesai, status tim aktif | Bedakan dokumen berjalan dan selesai |
| Produksi | `isComplete`, `isLocked`, `produksiStatus`; mesin `active/pending/inactive` | Status mesin dan dokumen tidak disamakan |
| Transfer | Dokumen `IN_TRANSIT/SHIPPED/RECEIVED/REJECTED/CANCELLED`; pemenuhan juga mengenal `OPEN/PARTIAL/READY` | Jangan menganggap seluruh transisi tersedia di UI |
| Retur | `PENDING/DIGANTI/TIDAK_DIGANTI`, keputusan per item, `isComplete`, `isLocked` | Keputusan dan penyelesaian adalah dimensi berbeda |
| Stock opname | `not_started/in_progress/completed` | Transisi mengikuti generate dan complete |
| SPK | Status dari backend pada header/baris | Enumerasi dan transisi final perlu dikonfirmasi |

## 8. Entitas dan hubungan data utama

Daftar ini adalah model konseptual berdasarkan kontrak frontend, bukan skema database final.

| Entitas | Informasi inti | Hubungan |
| --- | --- | --- |
| User/karyawan/grup | Username, identitas, status, grup, permission | Pelaku transaksi dan kewenangan |
| Operator/regu/mesin | Identitas, bagian, status aktif, target/jadwal yang tersedia | Header produksi |
| Master barang/jenis | Kategori, item code, nama, satuan, atribut dinamis | Input, output, persediaan, SPK |
| Formula/cetakan/warna | Komposisi atau pemetaan jenis dan pilihan proses | Validasi produksi sesuai modul |
| Penerimaan | Nomor, tanggal, tim, supplier, status | Batch, pallet, sak atau item |
| Produksi | Nomor, proses, mesin, tanggal/shift, operator, waktu, status | Label input dan output |
| Label/partial | Nomor, kategori/jenis, kuantitas, sisa, penggunaan, cetak, QC jika berlaku | Sumber, pemakaian, dan lokasi |
| Warehouse/blok/lokasi/layout | Gudang, blok, lokasi aktif, jenis yang diperbolehkan, posisi grid | Penyimpanan, mapping, penerimaan transfer |
| Penjualan/transfer/retur | Header, kebutuhan item, hasil scan, status | Pergerakan stok dan pemenuhan |
| Stock opname | Periode, kategori, lokasi, penugasan, scan dan ringkasan | Snapshot/lingkup label perlu konfirmasi |
| SPK | Nomor, tanggal, item, target, rekomendasi, realisasi, status | Barang jadi dan realisasi produksi |
| Audit | Pelaku, waktu, referensi, perubahan sebelum/sesudah | Label dan transaksi sesuai dukungan backend |

## 9. Kebutuhan nonfungsional

Seluruh angka berikut adalah target usulan untuk disepakati dan diukur; belum menjadi hasil benchmark.

| ID | Area | Target/kriteria |
| --- | --- | --- |
| NFR-01 | Keamanan sesi | Token tetap di sisi server/cookie HttpOnly; gunakan HTTPS dan konfigurasi cookie secure pada deployment produksi |
| NFR-02 | Otorisasi | Semua operasi data divalidasi backend; URL langsung dan request buatan tidak melewati permission |
| NFR-03 | Integritas | Konkurensi, request ulang, dan kegagalan sebagian tidak menyebabkan label ganda, saldo negatif, atau status tidak sesuai |
| NFR-04 | Waktu respons | Pada jaringan dan dataset uji yang disepakati: p95 daftar/detail ≤3 detik dan hasil aksi input/scan ≤2 detik di luar waktu cetak/perangkat |
| NFR-05 | Ketersediaan | Usulan ≥99,5% selama jam operasi terjadwal; jam operasi dan pengecualian pemeliharaan harus ditetapkan |
| NFR-06 | Pemulihan kesalahan | Pesan mudah dipahami, retry tersedia untuk pembacaan, dan retry mutasi aman terhadap duplikasi |
| NFR-07 | Kompatibilitas | UAT pada desktop/tablet dan browser yang dipakai pabrik; stasiun Web Serial mengikuti browser serta secure context yang didukung implementasi |
| NFR-08 | Kemudahan penggunaan | Status memuat, kosong, berhasil, gagal, dan terkunci terlihat jelas; tugas utama dapat dilakukan dengan keyboard dan perangkat input yang disepakati |
| NFR-09 | Aksesibilitas | Label form dan fokus dapat dikenali; status tidak hanya dibedakan dengan warna; dialog tidak menghilangkan konteks kerja |
| NFR-10 | Audit | Mutasi kritis menyimpan pelaku, waktu, objek, dan perubahan; cakupan, akses, dan retensi audit disepakati |
| NFR-11 | Lokal dan waktu | Format angka konsisten untuk pengguna Indonesia; zona waktu transaksi, browser, dan server disepakati dan diuji termasuk shift lintas hari |
| NFR-12 | Pemulihan data | Backup, retensi, RPO, RTO, dan uji restore ditetapkan bersama pengelola backend/infrastruktur sebelum rilis |
| NFR-13 | Kapasitas | Jumlah pengguna bersamaan, label aktif, pertumbuhan transaksi, dan batas ekspor ditentukan sebelum uji beban |

## 10. Integrasi dan batas sistem

| Integrasi | Yang terlihat | Ketergantungan/validasi |
| --- | --- | --- |
| Backend PPS | Service frontend memanggil API melalui `BACKEND_API_URL` dengan awalan `/api`; operasi terautentikasi memakai bearer token di sisi server | Ketersediaan API, kontrak error, permission, transaksi stok, dan versi endpoint |
| Identitas karyawan | Login2 mendukung NIK dan konfirmasi identitas; pengelolaan user mengambil pilihan karyawan/grup | Sumber karyawan, kecocokan identitas, akun nonaktif |
| Timbangan | Web Serial pada penerimaan bahan baku | Port/driver, protokol, format pembacaan, browser, secure context, dan izin pengguna |
| Kamera/scanner | Komponen kamera barcode ditemukan pada beberapa modul, antara lain penjualan, transfer, retur, Crusher, Bongkar Susun, dan Sortir Reject | Format barcode, izin kamera, kualitas cetak, dan perangkat target |
| PDF/printer | Pengambilan PDF backend dan pembuatan PDF pada modul tertentu; print lock/status cetak | Ukuran label, template, printer, konfirmasi cetak, dan aturan cetak ulang |
| Display timbang | Jendela display tersendiri, komunikasi antartab/jendela | Origin/browser yang sama, izin popup dan penempatan monitor |
| Ekspor XLSX | Ekspor laporan pada frontend | Kesesuaian kolom, filter, total, dan batas volume |
| Deployment | Next.js 16.3.5, React 19.2.8, TypeScript, konfigurasi Docker | Deployment berjalan, kapasitas, monitoring, dan konfigurasi lingkungan belum divalidasi |

Database dan implementasi backend tidak berada dalam cakupan review dokumen ini. Detail skema, teknologi penyimpanan, jaminan transaksi atomik, dan cakupan audit tidak boleh dianggap sudah terkonfirmasi.

## 11. Gap dan risiko produk

| ID | Temuan/risiko | Dampak | Tindak lanjut |
| --- | --- | --- | --- |
| GAP-01 | Dashboard dan notifikasi menggunakan data contoh | Pengguna dapat salah menganggap angka aktual | Tentukan definisi KPI dan sumber API; beri status demo sampai integrasi selesai |
| GAP-02 | Beberapa menu/katalog masih placeholder | Ekspektasi fitur tidak sesuai | Tetapkan cakupan rilis dan perlakuan item belum tersedia |
| GAP-03 | Menu dapat tetap terlihat ketika permission gagal dimuat | Tampilan akses membingungkan; perlindungan bergantung backend | Uji otorisasi setiap tindakan dan sepakati perilaku saat gagal |
| GAP-04 | Retur dan stock opname memiliki versi baru serta old | Potensi penggunaan alur berbeda untuk tujuan sama | Tetapkan modul aktif, akses arsip, dan batas tanggal migrasi |
| GAP-05 | Beberapa operasi memakai lock, partial, dan request bertahap | Risiko konsumsi/cetak ganda saat konkurensi atau jaringan putus | Uji multiuser, request ulang, dan pemulihan lock |
| GAP-06 | Aturan potongan rentang menggunakan pemilihan acak di frontend | Hasil penghitungan tidak dapat direproduksi hanya dari batas konfigurasi | Konfirmasi kebijakan dan audit nilai/rule yang diterapkan |
| GAP-07 | Integrasi perangkat belum diuji pada review ini | Penerimaan/scan/cetak dapat gagal pada perangkat pabrik | Lakukan UAT perangkat dan template cetak |
| GAP-08 | Cakupan scan stock opname web serta pembuatan transfer belum lengkap terbukti | Alur dapat bergantung aplikasi/kanal lain | Petakan tanggung jawab lintas aplikasi sebelum rilis |
| GAP-09 | Rumus rekomendasi SPK dan definisi laporan berasal dari backend | KPI/rekomendasi dapat ditafsirkan berbeda | Dokumentasikan rumus, satuan, filter, dan sumber perhitungan |

## 12. Prioritas penyelesaian dan rencana rilis

Tahapan berikut merupakan usulan. Durasi dan tanggal ditetapkan setelah pemilik proses, gap backend, dan kapasitas tim diketahui.

| Tahap | Fokus | Syarat selesai |
| --- | --- | --- |
| A — Validasi baseline | Sepakati persona, alur, satuan, potongan, status, izin, definisi laporan, dan modul aktif/old | Keputusan kritis terdokumentasi; skenario UAT serta data uji disetujui |
| B — Kesiapan operasional P0 | Validasi autentikasi, master, penerimaan, produksi, label, stok, penjualan/transfer/retur, opname, serta perangkat yang digunakan | Seluruh UAT P0 lulus; tidak ada masalah kritis stok atau akses |
| C — Kelengkapan P1 | Rekonsiliasi laporan/SPK/mapping, integrasi dashboard, perilaku notifikasi dan placeholder | KPI/laporan konsisten; scope fitur aktif jelas bagi pengguna |
| D — Pengembangan P2 | History terpusat, peningkatan notifikasi, pengurangan langkah input, atau integrasi mesin tambahan bila dibutuhkan | Masalah dan manfaat terukur; scope disetujui terpisah |

Rilis bertahap dapat dilakukan per area operasional dengan data dan dependensi yang terkendali. Tidak ada tanggal atau komitmen biaya yang ditetapkan oleh dokumen ini.

## 13. Skenario UAT prioritas

| ID | Skenario | Hasil yang diharapkan | Referensi |
| --- | --- | --- | --- |
| UAT-01 | Login valid, salah, NIK wajib/tidak ditemukan/ditolak/dikonfirmasi, token kosong, logout, sesi kedaluwarsa | Identitas dan akses sesuai; tidak terbentuk sesi palsu | FR-01 |
| UAT-02 | Pengguna tanpa izin membuka URL dan menjalankan request mutasi; permission gagal dimuat | Akses data/tindakan tetap ditolak dan status jelas | FR-02 |
| UAT-03 | Penerimaan beberapa pallet/sak dengan potongan tetap, rentang, dan jenis pengecualian | Berat aktual, berat tersimpan, total, dan referensi sesuai | FR-04, BR-05/06 |
| UAT-04 | Timbangan tersambung, port sibuk, koneksi putus, pembacaan berulang, dan display monitor | Pesan tepat dan tidak tercatat ganda | FR-05 |
| UAT-05 | Penerimaan bahan pendukung/barang dagang sampai cetak dan selesai | Item, label, jumlah, dan status konsisten | FR-06 |
| UAT-06 | Jalankan transaksi contoh untuk setiap proses produksi yang dipakai pabrik | Header, input/output, label, dan laporan sesuai proses | FR-07/08/09 |
| UAT-07 | Dua operator menggunakan saldo label yang sama; submit diulang setelah koneksi terputus | Tidak terjadi konsumsi ganda atau saldo negatif | FR-08, BR-03/13 |
| UAT-08 | Inject realtime melewati batas jam/hari, carry-over, reset sisa, downtime, ganti/terminate | Waktu, batch, dan jumlah label konsisten | FR-10 |
| UAT-09 | Dua pengguna mencetak bersamaan; PDF gagal; cetak ulang | Lock bekerja; tidak menambah stok; status dapat dipulihkan | FR-12 |
| UAT-10 | Penjualan dengan label cocok, salah jenis, duplikat, dan kuantitas berlebih | Pemenuhan dan partial benar | FR-14 |
| UAT-11 | Transfer parsial hingga dikirim dan diterima di lokasi gudang tujuan | Saldo asal/transit/tujuan dapat direkonsiliasi | FR-15 |
| UAT-12 | Retur keputusan campuran, penggantian parsial, undo, dan penyelesaian; trade in | Kewajiban dan label hasil benar | FR-16 |
| UAT-13 | Bongkar Susun serta Sortir Reject dengan input penuh/partial dan output seimbang/tidak seimbang | Validasi sesuai kategori dan toleransi | FR-17 |
| UAT-14 | Opname dengan penugasan, belum discan, mismatch, tanpa lokasi, koreksi, dan complete | Ringkasan sesuai; scan setelah selesai ditolak | FR-18 |
| UAT-15 | Simpan layout/lokasi, lihat isi dan riwayat; buat SPK dari rekomendasi | Data tampil konsisten; riwayat SPK dan lokasi sesuai | FR-19/20 |
| UAT-16 | Laporan dengan rentang/warehouse sama diekspor ke format tersedia | Filter, rincian, satuan, dan total konsisten | FR-21 |
| UAT-17 | Koreksi/hapus dokumen yang memiliki transaksi turunan dan periode terkunci | Ditolak atau mengikuti prosedur sah tanpa merusak stok | FR-07/09/11, BR-07/08 |

### 13.1 Kriteria kesiapan rilis

- Semua skenario P0 yang berlaku untuk area rilis telah lulus dan memiliki bukti hasil.
- Tidak ada masalah terbuka yang menyebabkan transaksi hilang, stok salah, akses tanpa izin, atau alur utama terhenti tanpa pemulihan.
- Setiap kategori stok yang dirilis telah direkonsiliasi menggunakan dataset terkontrol.
- Pengguna, perangkat, printer, barcode, browser, jaringan, dan jam operasi target telah divalidasi.
- Scope modul old, prosedur koreksi, dukungan insiden, backup, serta pemulihan data telah ditetapkan.
- Pemilik proses operasional dan pemilik produk menyetujui cakupan yang dirilis.

## 14. Keputusan yang masih terbuka

| ID | Keputusan yang dibutuhkan | Pihak yang diusulkan | Menghambat |
| --- | --- | --- | --- |
| Q-01 | Siapa pemilik produk, penanggung jawab tiap proses, dan pemberi persetujuan UAT? | Manajemen/operasional | Finalisasi scope dan penerimaan |
| Q-02 | Gudang/pabrik dan kategori produk apa yang masuk rilis pertama? | Operasional/PPIC | Scope dan data uji |
| Q-03 | Bagaimana matriks izin baca, mutasi, QC, cetak ulang, keputusan retur, complete, dan uncomplete? | Operasional/admin sistem | P0 akses dan koreksi |
| Q-04 | Apakah mode potongan rentang acak memang kebijakan resmi; bagaimana bukti perhitungannya disimpan? | Penerimaan/QC/pemilik proses | P0 penerimaan |
| Q-05 | Apa prasyarat complete/lock dan pembukaan kembali untuk setiap modul, termasuk periode tertutup? | Produksi/gudang/backend | P0 integritas |
| Q-06 | Berapa toleransi selisih berat/pcs pada produksi, Bongkar Susun, dan Sortir Reject? | Produksi/QC | P0 validasi |
| Q-07 | Di aplikasi/perangkat mana scan stock opname dan pembuatan dokumen transfer dilakukan? | Gudang/IT | P0 alur lintas aplikasi |
| Q-08 | Kapan Retur Old dan Stock Opname Old digunakan, dibatasi, atau dijadikan arsip? | Gudang/IT | Scope rilis dan migrasi |
| Q-09 | Apa definisi MPQ, rumus rekomendasi SPK, dan kaitan realisasinya dengan dokumen produksi? | PPIC/backend | P1 SPK |
| Q-10 | Apa definisi KPI dashboard, cakupan laporan, serta kebutuhan notifikasi aktual? | Manajemen/operasional | P1 monitoring |
| Q-11 | Apa zona waktu, batas shift, standar pembulatan, dan sumber waktu resmi? | Produksi/IT | P0 jadwal dan perhitungan |
| Q-12 | Perangkat/browser/printer apa yang digunakan; berapa pengguna bersamaan, volume data, retensi, RPO/RTO, dan target layanan? | IT/infrastruktur/operasional | NFR dan validasi rilis |

## 15. Referensi implementasi

Path berikut relatif terhadap root repository agar dokumen dapat ditelusuri bersama source code.

| Referensi | Sumber utama | Dasar kebutuhan |
| --- | --- | --- |
| S-01 | `components/dashboard/nav-items.ts` dan `app/(app)/**/page.tsx` | Struktur modul dan menu placeholder |
| S-02 | `app/login/actions.ts`, `services/auth-service.ts`, `app/(app)/layout.tsx`, `services/api.ts` | Login/NIK, sesi, permission, batas frontend/backend |
| S-03 | `components/dashboard/dummy-data.ts`, `components/dashboard/notifications-menu.tsx`, `app/(app)/page.tsx` | Dashboard dan notifikasi masih menggunakan data contoh |
| S-04 | `services/penerimaan-bahan-baku-service.ts`, `components/production/penerimaan-bahan-baku/pbb-potongan.ts`, `pbb-scale.ts`, `pbb-display.ts`, `app/display-timbangan/page.tsx` | Penerimaan, potongan, timbangan, display |
| S-05 | `services/penerimaan-bahan-pendukung-service.ts`, `services/penerimaan-barang-dagang-service.ts` dan komponen penerimaan terkait | Penerimaan pendukung/barang dagang dan label |
| S-06 | `services/production-form-service.ts`, service masing-masing proses, `components/production/**` | Mesin, shift, overlap, transaksi, input/output |
| S-07 | `services/inject-service.ts`, `components/production/inject/inject-realtime-panel.tsx`, `inject-realtime-utils.ts` | Batch Inject, slot waktu, carry-over, terminate |
| S-08 | `services/label-*-service.ts`, `services/audit-service.ts`, `components/label/**` | Label, QC, partial, print lock, audit |
| S-09 | `services/stock-proses-service.ts`, `services/stok-service.ts`, `components/operasional/stock/**` | Kategori, satuan, sumber stok, rincian label |
| S-10 | `services/penjualan-service.ts`, `services/good-transfer-service.ts`, `app/(app)/warehouse/in-transit/actions.ts` | Pemenuhan, partial, kirim/terima, lokasi tujuan |
| S-11 | `services/retur-v3-service.ts`, `services/retur-old-service.ts`, `services/trade-in-service.ts` | Keputusan retur, penggantian, versi lama, trade in |
| S-12 | `services/bongkar-susun-service.ts`, `services/sortir-reject-service.ts` | Kategori input, satuan, output, balance |
| S-13 | `services/stock-opname-v2-service.ts`, `services/stock-opname-service.ts`, `components/operasional/stock-opname/**` | Periode, generate, lokasi, penugasan, mismatch, complete |
| S-14 | `services/mapping-service.ts`, `components/mapping/**` | Lokasi, jenis, layout, riwayat |
| S-15 | `services/spk-barang-jadi-service.ts`, `components/production/spk-barang-jadi/**` | Monitoring, rekomendasi, SPK, detail, riwayat |
| S-16 | `components/laporan/laporan-catalog.ts`, `laporan-viewer.tsx`, `export-xlsx.ts`, `services/laporan-service.ts`, `app/api/laporan-pdf/[kode]/route.ts` | Katalog, parameter, tabel, PDF, XLSX |
| S-17 | `services/master-*-service.ts`, `services/mst-user-service.ts`, `components/master/**` | Master, metadata dinamis, user, permission group |
| S-18 | `package.json`, `Dockerfile`, `docker-compose.yml` | Stack dan artefak deployment yang tersedia |

## 16. Batas kesimpulan dan riwayat dokumen

Dokumen disusun dari pembacaan repository. Belum dilakukan wawancara pengguna, eksekusi transaksi pada sistem berjalan, audit backend/database, benchmark performa, atau pengujian timbangan/kamera/printer. Temuan implementasi, usulan kebutuhan, dan keputusan terbuka telah dibedakan agar review dapat dilakukan tanpa menganggap seluruh target sudah tercapai.

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0 | 24 Oktober 2026 | Draft awal berdasarkan implementasi PPS Web; mencakup scope, kebutuhan, acceptance criteria, aturan bisnis, gap, UAT, dan keputusan terbuka |
