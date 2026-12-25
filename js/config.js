/* ==========================================================
   GANTI DATA TOKO DI SINI. Yang dikosongkan tampil sebagai "belum diisi".
   ========================================================== */
window.VN_STORE = {
  whatsapp: "",        // contoh format: "628123456789" (tanpa + dan spasi)
  instagram: "",       // nama akun tanpa @
  email: "",
  alamat: "",          // alamat lengkap toko
  jam: "",             // contoh: "Senin sampai Sabtu, 10.00 - 20.00"
  mapsUrl: ""          // link Google Maps toko
};

/* Ulasan: isi HANYA dengan ulasan asli pembeli. Kosongkan "teks" = tampil slot contoh. */
window.VN_REVIEWS = [
  { nama: "", varian: "Vanilla", teks: "" },
  { nama: "", varian: "Fresh",   teks: "" },
  { nama: "", varian: "Wood",    teks: "" }
];

/* Data varian. Aroma dan bahan di bawah ini CONTOH, sesuaikan dengan produkmu. */
window.VN_VARIANTS = [
  {
    id: "vanilla", nama: "Vanilla",
    bg: ["#a2833d", "#3d2b0e"], liquid: "#e3ab3c",
    lead: "Hangat, lembut, dan manis yang tenang. Terasa dekat di kulit tanpa memenuhi ruangan.",
    notes: [["Awal", "Susu hangat"], ["Tengah", "Bunga vanila"], ["Akhir", "Polong vanila dan musk"]],
    wear: "Enak dipakai sore sampai malam, atau saat ruangan ber-AC.",
    callout: { varian: "Manis hangat", tutup: "Kristal bersegi, bening", botol: "Kaca tebal dengan alas berat" },
    anchor: { tutup: [.62, .085], varian: [.25, .47], botol: [.14, .80] }
  },
  {
    id: "fresh", nama: "Fresh",
    bg: ["#68884a", "#1d2c12"], liquid: "#9dbb4e",
    lead: "Jeruk nipis dan daun mint yang terasa seperti percikan air dingin. Ringan dan bersih.",
    notes: [["Awal", "Jeruk nipis"], ["Tengah", "Daun mint"], ["Akhir", "Akord air dan musk putih"]],
    wear: "Cocok untuk pagi, cuaca panas, dan setelah olahraga.",
    callout: { varian: "Jeruk nipis dan mint", tutup: "Kristal bersegi, bening", botol: "Kaca tebal dengan alas berat" },
    anchor: { tutup: [.62, .085], varian: [.26, .47], botol: [.19, .80] }
  },
  {
    id: "wood", nama: "Wood",
    bg: ["#99561a", "#311705"], liquid: "#b86410",
    lead: "Kayu kering, amber, dan sedikit asap. Karakternya dalam dan bertahan lama.",
    notes: [["Awal", "Rempah halus"], ["Tengah", "Cendana"], ["Akhir", "Gaharu dan amber"]],
    wear: "Untuk acara malam, rapat penting, atau udara sejuk.",
    callout: { varian: "Kayu dan amber", tutup: "Kristal bersegi, bening", botol: "Kaca tebal dengan alas berat" },
    anchor: { tutup: [.62, .083], varian: [.26, .47], botol: [.19, .81] }
  }
];

/* Kemasan (contoh spesifikasi) */
window.VN_BOXES = [
  { id: "wood", nama: "Wood", bahan: "Karton art 350 gsm, laminasi doff cokelat tua, foil emas pada bingkai dan logo.",
    cara: ["Botol dibungkus kertas tisu", "Dimasukkan ke dudukan karton", "Kotak ditutup lalu disegel stiker emas"] },
  { id: "vanilla", nama: "Vanilla", bahan: "Karton art 350 gsm, laminasi doff krem, foil emas dan emboss pada logo.",
    cara: ["Botol dibungkus kertas tisu", "Dimasukkan ke dudukan karton", "Kotak ditutup lalu disegel stiker emas"] },
  { id: "fresh", nama: "Fresh", bahan: "Karton art 350 gsm, laminasi glossy biru muda, foil emas pada bingkai.",
    cara: ["Botol dibungkus kertas tisu", "Dimasukkan ke dudukan karton", "Kotak ditutup lalu disegel stiker emas"] }
];
