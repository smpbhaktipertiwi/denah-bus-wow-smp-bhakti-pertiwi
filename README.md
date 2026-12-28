# Denah Duduk Bus WOW SMP Bhakti Pertiwi 2027

Dashboard denah duduk bus kegiatan WOW (Wonderful Observation Work) SMP Bhakti Pertiwi ke Bandung tahun 2027. Tujuan pertama Museum Asia Afrika, tujuan kedua Florawisata D'Castello.

## Akun yang dipakai

Semua memakai akun sekolah:

- Database: Google Spreadsheet akun sekolah smpbhaktipertiwirajeg@gmail.com
- Source code: GitHub sekolah smpbhaktipertiwi
- Hosting: Vercel sekolah
- Logo sekolah: https://raw.githubusercontent.com/Mrdaybee/kumpulan-logo/main/logo-sekolah-smp-tajam.png

## Cara pasang database spreadsheet sekolah

1. Login Google memakai akun sekolah, buat spreadsheet berjudul "Database Denah Bus WOW SMP Bhakti Pertiwi 2027".
2. Buat tab bernama Peserta, lalu impor file database-peserta.csv ke tab itu. Kolomnya Bus, Kursi, Nama, Kelas, Status, Tulisan Asli, Catatan. Isinya 300 baris data, yaitu 5 bus kali 59 kursi ditambah TL tiap bus.
3. Buat tab Petunjuk berisi cara edit, lihat petunjuk-database.txt.
4. Bagikan spreadsheet dengan akses anyone with link sebagai reader, supaya dashboard murid bisa membaca data hidup. Murid tetap tidak bisa mengubah.
5. Salin ID spreadsheet dari URL, lalu isi ke SPREADSHEET_ID di index.html, commit ke GitHub. Sesudah itu edit sheet langsung tampil di dashboard sesudah refresh, tanpa deploy ulang.
6. Bila spreadsheet belum tersambung atau gagal dibaca, dashboard memakai data cadangan tertanam dan menampilkannya pada indikator sumber data.

## Login admin dan edit dari dashboard

Murid hanya dapat melihat denah dan mencari nama. Admin dapat menekan tombol Login Admin, masuk dengan kode akses admin, lalu klik kursi mana pun termasuk TL untuk mengubah Nama, Kelas, Status, dan Catatan. Sesudah tombol Simpan berhasil, perubahan tersimpan ke Spreadsheet sekolah dan denah langsung diperbarui. Bila penyimpanan gagal, dashboard menampilkan pesan gagal dan data lokal tidak diubah.

Verifikasi login dilakukan di server oleh Google Apps Script Web App milik akun sekolah. Kata sandi admin tidak ditulis di index.html dan tidak dikirim ke GitHub.

## Cara pasang Apps Script backend admin di akun sekolah

1. Login Google memakai akun sekolah smpbhaktipertiwirajeg@gmail.com, buka spreadsheet database, lalu buka menu Extensions dan Apps Script. Cara ini membuat script terikat pada spreadsheet database. Bila membuat project Apps Script terpisah, Script Property SPREADSHEET_ID wajib diisi.
2. Hapus isi Code.gs bawaan, salin seluruh isi file apps-script/Code.gs dari repo ini, lalu simpan.
3. Buka Project Settings, bagian Script Properties, tambahkan properti berikut:
   - ADMIN_PASS_HASH: SHA-256 hex dari kode akses admin. Isi hasil hash-nya saja, jangan isi kode akses asli.
   - TOKEN_SECRET: teks acak panjang untuk menandatangani token sesi admin. Token berlaku 8 jam.
   - SPREADSHEET_ID: ID spreadsheet database sekolah. Wajib bila script tidak terikat pada spreadsheet, boleh tetap diisi juga bila script terikat.
4. Tekan Deploy, pilih New deployment, jenis Web app. Execute as pilih Me, yaitu akun sekolah pemilik script. Who has access pilih Anyone, supaya dashboard dapat memanggil backend. Akses Anyone di sini hanya membuka alamat Web App, edit data tetap wajib login admin dan token sesi yang valid.
5. Setujui izin akses spreadsheet bila Google memintanya, selesaikan deploy, lalu salin URL Web App yang berakhiran /exec.
6. Isi URL itu ke konstanta APPS_SCRIPT_URL di index.html. Isi juga ID spreadsheet database ke konstanta SPREADSHEET_ID di index.html.
7. Commit dan push perubahan index.html ke GitHub sekolah. Vercel sekolah akan deploy ulang otomatis dari branch main, link dashboard untuk murid tetap sama.
8. Uji dari dashboard: login admin, ubah satu kursi, periksa baris Bus dan Kursi yang sama di tab Peserta berubah pada kolom Nama, Kelas, Status, dan Catatan. Kolom Bus, Kursi, dan Tulisan Asli tidak diubah backend.
9. Bila Code.gs diubah sesudah deploy, buat deployment versi baru atau perbarui deployment yang ada supaya URL Web App memakai kode terbaru.

Selama APPS_SCRIPT_URL masih kosong, tombol Login Admin menampilkan pesan backend admin belum tersambung dan tidak ada data yang bisa diubah dari dashboard.

## Edit data lewat spreadsheet

Admin juga tetap dapat mengedit langsung tab Peserta di Spreadsheet sekolah. Status isi salah satu: Terisi, Guru, Perlu Dicek, Kosong. Jangan mengubah urutan baris, jangan mengubah judul kolom, dan jangan memasukkan NISN.

## Fitur

Dropdown Bus 1 sampai Bus 5, denah (2-3) 59 kursi dengan TL dan supir di depan serta balkon di belakang, pencarian nama yang menunjukkan bus dan kursi, statistik per bus, tanda perlu dicek, tombol cetak, dan login admin untuk edit kursi langsung dari dashboard.
