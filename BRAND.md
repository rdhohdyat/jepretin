# Jepretin

Kamera miring dengan lensa yang mengedip mengajak orang berpose. Kilat kuning menandai momen jepret. Huruf tebal yang sedikit condong membuat nama Jepretin tetap terbaca di ruang sempit.

![Logo dan palet Jepretin](public/brand/jepretin-palette.png)

## Palet

| Warna | HEX | Token Tailwind | Penggunaan |
|---|---|---|---|
| Kobalt | `#3046CE` | `cobalt` | Aksi utama dengan teks putih, pilihan aktif |
| Tinta | `#172448` | `ink` | Nama merek, teks utama, garis dan bayangan |
| Kilat | `#FFDA46` | `flash` | Kilat kamera, aksen dan tombol sekunder dengan teks Tinta |
| Kabut | `#E0E6FF` | `mist` | Latar pratinjau dan alat sekunder |
| Kertas | `#FFFAEE` | `paper` | Latar halaman |

Rasio kontras teks putih pada Kobalt sebesar 7,26:1. Tinta pada Kilat mencapai 11,12:1 dan Tinta pada Kertas 14,58:1. Gunakan Kilat sebagai aksen di atas Kertas karena keduanya terang.

## Aset

- [Logo SVG](public/brand/jepretin.svg) dan [PNG transparan 1824 × 384](public/brand/jepretin.png). Pertahankan proporsi 19:4. Huruf berupa kurva vektor sehingga logo tidak memerlukan berkas font.
- [Ikon SVG](public/brand/jepretin-icon.svg) dan [PNG transparan 512 × 512](public/brand/jepretin-icon.png). Gunakan ikon kamera untuk avatar dan ruang persegi.
- Judul memakai Bricolage Grotesque, isi dan kontrol memakai Plus Jakarta Sans, dan catatan pendek memakai Caveat. Ketiga font disajikan secara lokal. Warna dan gaya tombol utama ada di [app/globals.css](app/globals.css).
- [Contoh pose](public/poses.png) dibuat dengan ImageGen. Susunan tiga kolom dan empat baris dipakai bersama oleh beranda dan pemilih layout. Kolom kiri berisi dua sahabat, kolom tengah pasangan hitam putih, dan kolom kanan berbagai pose berlatar merah muda.
- GSAP dan ScrollTrigger menggerakkan strip, pita, dan bagian beranda saat digulir dengan Lenis. Booth memakai gulir bawaan agar kontrol sentuh tetap langsung merespons. Pengaturan perangkat untuk mengurangi gerakan menonaktifkan animasi dan Lenis.
- Hasil foto di semua layout tidak memakai logo atau watermark. Polaroid mempertahankan ruang kosong di bawah foto.
- [Kamera 3D](public/jepretin.glb) dipakai di beranda, saat memotret, dan dalam animasi cetak. Jalankan `node scripts/camera.mjs` dari direktori proyek untuk membuat ulang model setelah mengubah bentuk atau materialnya. [CameraScene](components/CameraScene.tsx) menambahkan logo, hitung mundur pada lensa, dan kertas foto sesuai tahap. Tombol rana memakai nama objek `Shutter`.
