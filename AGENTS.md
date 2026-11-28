# AGENTS.md — SkripLaris Studio

## Fokus Utama
Penyempurnaan akhir ruang kerja lokal SkripLaris Studio. Jangan menambahkan fitur baru di luar alur yang sudah ada.

## Cakupan Fitur Saat Ini
- Input: nama produk, harga/komisi, deskripsi singkat, audiens, saran aksi, dan **satu gaya bahasa aktif** per generate dari: Chill, Ngegas, Kepo, Fomo, Receh, Roasting. Kuota free tier adalah **maksimal 3 gaya berbeda** yang pernah dipakai; gaya yang sudah dipakai boleh diulang. Gaya tidak pernah digabungkan dalam satu skrip.
- "Saran aksi" adalah **panduan adegan/arah syuting video** berdasarkan produk (misal mug: air dituangkan, dibawa jalan/pindah tempat, shot detail). Ditampilkan di panel panduan **di luar preview 9:16**, bukan teks overlay, dan tidak dibacakan sebagai CTA dalam skrip.
- Upload foto produk (JPG, PNG, WEBP) disimpan sebagai data URL di `localStorage` dan dipakai sebagai pratinjau.
- Hasil: **hook** + **skrip 15 detik** dengan 4 shot. Bahasa terasa natural, santai, dan kekinian seperti obrolan kreator Gen Z, dengan karakter tiap gaya yang jelas. Hindari nada robot, iklan lama, dan pola pembuka yang sama berturut-turut.
- Pratinjau 9:16: posisi dan ukuran teks, gerakan foto, Play/Jeda, lompat ke shot, serta timecode 15 detik.
- Riwayat Terakhir: **maksimal 5 hasil generate terakhir** di `localStorage`; bisa dimuat ulang atau dihapus satu per satu/semua. Reset form tidak menghapus riwayat.
- Validasi singkat dan ramah jika nama produk, audiens, foto, atau gaya belum diisi saat generate.
- Tampilan Modern Studio Terang/Gelap yang rapi di layar HP maupun laptop.

## Aturan Inti
- Satu gaya aktif per generate; kuota 3 gaya free tier tetap berlaku.
- Saran aksi tetap sebagai panduan syuting di luar overlay video 9:16 dan tidak masuk skrip sebagai CTA.
- Preferensi dan data lokal tersimpan di `localStorage`: tema, pengaturan pratinjau, kuota gaya, form terakhir, hasil terakhir, dan riwayat maksimal 5.
- Gunakan teknologi yang sudah ada di proyek; jangan memperkenalkan dependency baru tanpa kebutuhan eksplisit.
- Utamakan kesederhanaan, kejelasan kode, konsistensi struktur folder, dan bebas error konsol.

## Batasan
- Dilarang menambahkan login, backend, API eksternal, pembayaran, multi-user, ekspor PDF, atau fitur lain di luar cakupan di atas.
- Jangan menggabungkan beberapa gaya dalam satu generate.
- Untuk tugas berjalan, ubah hanya file yang disepakati: `index.html`, `css/style.css`, `js/generator.js`, `js/app.js`, dan `AGENTS.md`.

## Gaya Hasil
- Hook menarik perhatian dalam 1–2 kalimat pertama.
- Skrip ±15 detik, terdengar seperti orang bicara alami, bukan teks robot atau iklan lama.
- Bedakan karakter: Chill santai, Ngegas langsung, Kepo penasaran, Fomo rame, Receh ringan, Roasting menggoda namun tidak kasar.
- Panduan arah video mengikuti produk dan adegan yang diminta, bukan kalimat penjualan tambahan.
