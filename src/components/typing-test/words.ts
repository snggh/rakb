/** Word pools for the typing test: common, lowercase, no punctuation. */

export const languages = [
  { id: "id", label: "ID", name: "Indonesia" },
  { id: "en", label: "EN", name: "English" },
] as const;

export type Lang = (typeof languages)[number]["id"];

const pools: Record<Lang, readonly string[]> = {
  id: `yang dan di ini itu dengan untuk tidak dari dalam akan pada juga saya ke karena ada mereka kita bisa
    kami sudah atau saat oleh menjadi orang lebih telah seperti banyak hanya dapat kamu dia tahun hari baru
    lain bahwa waktu satu dua tiga empat lima bagi masih harus setelah sebuah kepada anda anak lagi para
    sangat tetapi belum semua sama rumah kota jalan air makan minum pagi siang malam besar kecil panjang
    pendek tinggi rendah baik benar salah cepat lambat mudah sulit jauh dekat buka tutup masuk keluar naik
    turun datang pergi pulang tidur bangun kerja main belajar baca tulis dengar lihat bicara tanya jawab
    beli jual bayar uang harga barang toko pasar kantor sekolah guru teman keluarga ibu ayah kakak adik
    nama kata bahasa buku kertas meja kursi pintu jendela lampu kamar dapur taman pohon bunga daun buah
    nasi ikan ayam telur gula garam kopi teh susu roti hujan angin panas dingin matahari bulan bintang
    langit tanah laut gunung sungai pulau pantai desa negara dunia hidup cerita lagu musik gambar warna
    merah putih hitam hijau biru kuning suara tangan kaki mata kepala hati pikiran ingin suka senang
    sedih takut berani kuat lemah sehat mulai selesai lanjut tunggu cari temukan simpan bawa ambil beri
    terima kirim pakai coba ubah buat pilih ikut bantu jaga ingat lupa tahu paham kenal percaya harap
    mungkin pasti selalu sering kadang jarang pernah sekarang nanti kemarin besok minggu jam menit awal
    akhir tengah atas bawah depan belakang samping kiri kanan luar antara sampai sejak ketika jika kalau
    maka namun bukan setiap beberapa seluruh cukup hampir paling sendiri bersama begitu sangat mana siapa
    kenapa bagaimana berapa ruang aksara`.split(/\s+/),
  en: `the be of and to in that have it for not on with he as you do at this but his by from they we say her
    she or an will my one all would there their what so up out if about who get which go me when make can
    like time no just him know take people into year your good some could them see other than then now look
    only come its over think also back after use two how our work first well way even new want because any
    these give day most us great between need large often hand high place hold turn were help start might
    story saw far sea draw left late run while press close night real life few north open seem together
    next white children begin got walk example ease paper group always music those both mark book letter
    until mile river car feet care second enough plain girl usual young ready above ever red list though
    feel talk bird soon body dog family direct pose leave song measure door product black short number
    class wind question happen complete ship area half rock order fire south problem piece told knew pass
    since top whole king space heard best hour better during hundred five remember step early west ground
    interest reach fast listen six table travel less morning ten simple several toward war lay against
    pattern slow center love person money serve appear road map rain rule govern pull cold notice voice
    unit power town fine certain fly fall lead cry dark machine note wait plan figure star box noun field
    rest correct able pound done beauty drive stood contain front teach week final gave green quick
    develop ocean warm free minute strong special mind behind clear tail produce fact street inch
    nothing course stay wheel full force blue object decide surface deep moon island foot system busy test
    record boat common gold possible plane age dry wonder laugh thousand ago ran check game shape
    keyboard switch`.split(/\s+/),
};

/** Random words, never the same one twice in a row. */
export function pickWords(lang: Lang, count: number): string[] {
  const pool = pools[lang];
  const out: string[] = [];
  while (out.length < count) {
    const word = pool[Math.floor(Math.random() * pool.length)];
    if (word !== out[out.length - 1]) out.push(word);
  }
  return out;
}
