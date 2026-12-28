# Denah Duduk Bus WoW SMP Bhakti Pertiwi 2027

Dashboard denah duduk bus kegiatan WoW (Wonderful Observation Work) SMP Bhakti Pertiwi ke Bandung tahun 2027. Tujuan pertama Museum Asia Afrika, tujuan kedua The Great Asia Afrika.

## Akun yang dipakai

Semua memakai akun sekolah:

- Database: Google Spreadsheet akun sekolah smpbhaktipertiwirajeg@gmail.com
- Source code: GitHub sekolah smpbhaktipertiwi
- Hosting: Vercel sekolah
- Logo sekolah: https://raw.githubusercontent.com/Mrdaybee/kumpulan-logo/main/logo-sekolah-smp-tajam.png

## Cara pasang database spreadsheet sekolah

1. Login Google memakai akun sekolah, buat spreadsheet berjudul "Database Denah Bus WoW SMP Bhakti Pertiwi 2027".
2. Buat tab bernama Peserta, lalu impor file database-peserta.csv ke tab itu. Kolomnya Bus, Kursi, Nama, Kelas, Status, Tulisan Asli, Catatan. Isinya 300 baris data, yaitu 5 bus kali 59 kursi ditambah TL tiap bus.
3. Buat tab Petunjuk berisi cara edit, lihat petunjuk-database.txt.
4. Bagikan spreadsheet dengan akses anyone with link sebagai reader, supaya dashboard murid bisa membaca data hidup. Murid tetap tidak bisa mengubah.
5. Salin ID spreadsheet dari URL, lalu isi ke SPREADSHEET_ID di index.html, commit ke GitHub. Sesudah itu edit sheet langsung tampil di dashboard sesudah refresh, tanpa deploy ulang.
6. Bila spreadsheet belum tersambung atau gagal dibaca, dashboard memakai data cadangan tertanam dan menampilkannya pada indikator sumber data.

## Edit data

Edit hanya tab Peserta. Status isi salah satu: Terisi, Guru, Perlu Dicek, Kosong. Jangan mengubah urutan baris dan jangan memasukkan NISN.

## Fitur

Dropdown Bus 1 sampai Bus 5, denah (2-3) 59 kursi dengan TL dan supir di depan serta balkon di belakang, pencarian nama yang menunjukkan bus dan kursi, statistik per bus, tanda perlu dicek, dan tombol cetak.
