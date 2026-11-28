# AGENTS.md — SkripLaris Studio

## Fokus Utama
Kerjakan **hanya Tahap 1** website SkripLaris Studio. Jangan menambahkan fitur di luar cakupan Tahap 1.

## Cakupan Tahap 1
- Input: nama produk, audiens, dan **satu gaya bahasa aktif** per generate dari: Chill, Ngegas, Kepo, Fomo, Receh, Roasting. Kuota free tier adalah **maksimal 3 gaya berbeda** yang pernah dipakai; gaya yang sudah dipakai boleh diulang. Gaya tidak pernah digabungkan dalam satu skrip.
- "Saran aksi" adalah **panduan adegan/arah syuting video** berdasarkan produk (misal mug: air dituangkan, dibawa jalan/pindah tempat, shot detail). Ditampilkan sebagai panduan arah video, **bukan teks overlay di dalam preview 9:16**, dan tidak dibacakan sebagai CTA dalam skrip.
- Upload foto produk (disimpan sebagai data URL di localStorage).
- Hasil: **hook** + **skrip 15 detik** yang terasa **natural dan elegan**, tidak kaku seperti robot, dengan satu gaya aktif tersebut.
- Simpan data ke `localStorage` (termasuk riwayat hasil, preferensi tampilan, dan kuota gaya).

## Batasan
- Dilarang menambahkan fitur di luar Tahap 1 (contoh: login, backend, API eksternal, pembayaran, multi-user, ekspor PDF, dll).
- Jangan menggabungkan beberapa gaya dalam satu generate; satu gaya aktif saja.
- Gunakan teknologi yang sudah ada di proyek; jangan memperkenalkan dependency baru tanpa kebutuhan eksplisit.
- Utamakan kesederhanaan, kejelasan kode, dan konsistensi dengan struktur folder yang sudah ada.

## Gaya Hasil
- Skrip harus terdengar seperti orang bicara alami, bukan teks robot.
- Hook harus menarik perhatian dalam 1–2 kalimat pertama.
- Durasi skrip disesuaikan untuk ±15 detik dibacakan.
- Panduan arah video mengikuti produk dan adegan yang diminta, bukan kalimat penjualan tambahan.
