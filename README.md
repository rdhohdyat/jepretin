# Jepretin

<img src="public/brand/jepretin.png" alt="Logo Jepretin" width="285" />

Jepretin adalah photobooth berbasis web. Ambil foto lewat kamera atau pilih dari galeri, susun dalam satu bingkai, lalu tambahkan filter, stiker, dan teks. Hasilnya bisa diunduh sebagai PNG tanpa membuat akun.

**Foto diproses di browser.** Jepretin tidak mengunggah foto ke server atau menyimpan draf setelah halaman dimuat ulang. Unduh hasilnya sebelum menutup tab.

## Menjalankan proyek

Siapkan Node.js 20.9 atau lebih baru dan npm. Dari direktori utama proyek, jalankan kedua perintah berikut.

```bash
npm ci
npm run dev
```

Buka [beranda](http://localhost:3000) atau langsung ke [pemilih layout](http://localhost:3000/booth). Untuk menjalankan aplikasi secara lokal, kamu tidak perlu menyiapkan berkas `.env`, API key, atau database.

## Memakai booth

1. Pilih layout sesuai jumlah pose. Tautan di bawah membuka sesi baru di server lokal.
2. Pilih **Kamera** dan izinkan akses, atau pilih **Galeri** untuk memasukkan satu atau beberapa foto.
3. Jika memakai kamera, ketuk timer untuk memilih 3, 5, atau 10 detik. Tekan **Jepret** untuk mengisi pose kosong secara berurutan. Angka hitung mundur muncul di lensa kamera 3D dan tidak ikut tersimpan dalam foto.
4. Untuk mengganti satu pose, pilih gambar kecilnya lalu ambil ulang atau pilih foto lain. Setelah semua pose terisi, pilih **Edit foto**.
5. Pilih **Cetak foto** untuk melihat animasi cetak digital, lalu **Unduh PNG**. Ikon unduh di editor langsung menyimpan PNG tanpa animasi. Menggeser atau memutar pratinjau cetak tidak mengubah berkas unduhan.

| Layout | Pose | Ukuran PNG |
| --- | ---: | ---: |
| [Classic Strip](http://localhost:3000/booth?layout=classic) | 4 | 1200 × 3504 px |
| [Trio Strip](http://localhost:3000/booth?layout=trio) | 3 | 1200 × 2646 px |
| [Grid 2 × 2](http://localhost:3000/booth?layout=grid) | 4 | 1200 × 942 px |
| [Polaroid](http://localhost:3000/booth?layout=polaroid) | 1 | 1200 × 1020 px |

Tulisan atau tanggal di bawah foto menambah tinggi PNG. Format **Story 9:16** di jendela hasil cetak menyimpan foto dengan latar berwarna berukuran 1080 × 1920 px.

Setiap pose dipotong dari tengah ke rasio 4:3. Sisakan ruang di sekitar wajah saat memilih foto potret dari galeri.

## Dukungan perangkat

- **Kamera** memerlukan izin browser dan akses melalui `localhost` atau HTTPS. Saat menguji dari ponsel lewat jaringan lokal, gunakan HTTPS jika kamera tidak tersedia di alamat IP komputer.
- **Bagikan** muncul jika browser mendukung berbagi berkas. Di perangkat lain, gunakan **Salin foto** jika tersedia atau unduh PNG.
- **Animasi** mengikuti pengaturan pengurangan gerakan di perangkat. Jika WebGL tidak tersedia, hitung mundur tetap muncul sebagai angka dan hasil foto tetap bisa diunduh.

## Pengembangan

Jepretin memakai Next.js 16 dengan App Router, React 19, TypeScript, dan Tailwind CSS 4. Canvas 2D menyusun foto dan hiasan. Three.js, React Three Fiber, dan Drei menampilkan kamera 3D. GSAP dan ScrollTrigger mengatur animasi, sementara Lenis menghaluskan gulir di beranda.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npm run build` | Membuat build produksi dan memeriksa tipe TypeScript |
| `npm start` | Menjalankan hasil build produksi |

### Panduan mengubah fitur

| Bagian | Berkas utama |
| --- | --- |
| Beranda dan animasi gulir | [app/page.tsx](app/page.tsx), [components/Motion.tsx](components/Motion.tsx) |
| Alur sesi dan pilihan layout | [app/booth/Booth.tsx](app/booth/Booth.tsx), [components/Print.tsx](components/Print.tsx) |
| Kamera, timer, dan galeri | [components/CameraCapture.tsx](components/CameraCapture.tsx) |
| Model 3D dan animasi rana | [components/InstantCamera.tsx](components/InstantCamera.tsx), [components/CameraScene.tsx](components/CameraScene.tsx) |
| Undo dan data desain | [lib/design.ts](lib/design.ts) |
| Suara kamera | [lib/sound.ts](lib/sound.ts) |
| Filter dan bingkai | [lib/filters.ts](lib/filters.ts), [lib/frames.ts](lib/frames.ts) |
| Editor, ukuran PNG, dan ekspor | [components/PhotoEditor.tsx](components/PhotoEditor.tsx), [lib/render.ts](lib/render.ts), [components/ExportButton.tsx](components/ExportButton.tsx) |

Panduan logo, warna, dan tipografi tersedia di [BRAND.md](BRAND.md). Model [jepretin.glb](public/jepretin.glb) sudah disertakan. Setelah mengubah bentuk atau material di [scripts/camera.mjs](scripts/camera.mjs), jalankan `node scripts/camera.mjs` untuk membuat ulang model tersebut.
