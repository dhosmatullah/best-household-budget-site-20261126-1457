// Data awal KasRumah: kategori berwarna, transaksi contoh bulan berjalan, dan batas anggaran per kategori.
// Semua angka dalam Rupiah. Data contoh ini hanya titik awal: perubahan dari UI disimpan di localStorage.

export const EXPENSE_CATEGORIES = [
  { name: 'Belanja Dapur', color: '#e07b39' },
  { name: 'Transportasi', color: '#3e7cb1' },
  { name: 'Listrik & Air', color: '#d9a404' },
  { name: 'Pulsa & Internet', color: '#7b5ea7' },
  { name: 'Kesehatan', color: '#d64550' },
  { name: 'Pendidikan', color: '#2a9d8f' },
  { name: 'Hiburan', color: '#9b5de5' },
  { name: 'Lainnya', color: '#8d99ae' },
];

export const INCOME_CATEGORIES = [
  { name: 'Gaji', color: '#2e9e5b' },
  { name: 'Usaha', color: '#7cb342' },
  { name: 'Lainnya', color: '#8d99ae' },
];

export function categoryColor(type, name) {
  const list = type === 'masuk' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const found = list.find((c) => c.name === name);
  return found ? found.color : '#8d99ae';
}

// Transaksi contoh: keluarga dengan gaji di awal bulan, belanja dapur mingguan, tagihan dan SPP.
// Dua bulan sebelumnya ikut dicontohkan ringkas agar laporan 6 bulan langsung terbaca polanya.
export const SEED_TRANSACTIONS = [
  { id: 't20', type: 'masuk', amount: 6500000, category: 'Gaji', date: '2026-09-01', note: 'Gaji bulanan' },
  { id: 't21', type: 'keluar', amount: 720000, category: 'Belanja Dapur', date: '2026-09-05', note: 'Belanja dapur awal bulan' },
  { id: 't22', type: 'keluar', amount: 480000, category: 'Transportasi', date: '2026-09-12', note: 'Bensin dan servis motor' },
  { id: 't23', type: 'keluar', amount: 355000, category: 'Listrik & Air', date: '2026-09-20', note: 'Token listrik dan tagihan PDAM' },
  { id: 't24', type: 'masuk', amount: 6500000, category: 'Gaji', date: '2026-10-01', note: 'Gaji bulanan' },
  { id: 't25', type: 'masuk', amount: 600000, category: 'Usaha', date: '2026-10-03', note: 'Hasil jualan kue pesanan tetangga' },
  { id: 't26', type: 'keluar', amount: 890000, category: 'Belanja Dapur', date: '2026-10-08', note: 'Belanja dapur dan kebutuhan rumah' },
  { id: 't27', type: 'keluar', amount: 450000, category: 'Pendidikan', date: '2026-10-15', note: 'SPP sekolah anak' },
  { id: 't28', type: 'keluar', amount: 210000, category: 'Kesehatan', date: '2026-10-22', note: 'Berobat dan obat keluarga' },  { id: 't01', type: 'masuk', amount: 6500000, category: 'Gaji', date: '2026-11-01', note: 'Gaji bulanan' },
  { id: 't02', type: 'keluar', amount: 685000, category: 'Belanja Dapur', date: '2026-11-02', note: 'Belanja mingguan pasar: beras, ayam, sayur' },
  { id: 't03', type: 'keluar', amount: 342000, category: 'Listrik & Air', date: '2026-11-03', note: 'Token listrik dan tagihan PDAM' },
  { id: 't04', type: 'keluar', amount: 150000, category: 'Transportasi', date: '2026-11-04', note: 'Bensin motor seminggu' },
  { id: 't05', type: 'keluar', amount: 199000, category: 'Pulsa & Internet', date: '2026-11-05', note: 'Paket data dan WiFi rumah' },
  { id: 't06', type: 'keluar', amount: 128500, category: 'Kesehatan', date: '2026-11-06', note: 'Obat dan vitamin anak di apotek' },
  { id: 't07', type: 'keluar', amount: 412000, category: 'Belanja Dapur', date: '2026-11-07', note: 'Belanja dapur: telur, susu, buah' },
  { id: 't08', type: 'keluar', amount: 450000, category: 'Pendidikan', date: '2026-11-09', note: 'SPP sekolah anak' },
  { id: 't09', type: 'masuk', amount: 850000, category: 'Usaha', date: '2026-11-10', note: 'Hasil jualan kue pesanan tetangga' },
  { id: 't10', type: 'keluar', amount: 120000, category: 'Hiburan', date: '2026-11-11', note: 'Nonton film sekeluarga' },
  { id: 't11', type: 'keluar', amount: 200000, category: 'Transportasi', date: '2026-11-12', note: 'Servis ringan motor dan bensin' },
  { id: 't12', type: 'keluar', amount: 538000, category: 'Belanja Dapur', date: '2026-11-14', note: 'Belanja mingguan plus daging' },
  { id: 't13', type: 'keluar', amount: 175000, category: 'Lainnya', date: '2026-11-16', note: 'Alat tulis dan kebutuhan rumah' },
  { id: 't14', type: 'keluar', amount: 95000, category: 'Kesehatan', date: '2026-11-18', note: 'Periksa gigi anak' },
  { id: 't15', type: 'keluar', amount: 55000, category: 'Pulsa & Internet', date: '2026-11-20', note: 'Pulsa darurat' },
  { id: 't16', type: 'keluar', amount: 465000, category: 'Belanja Dapur', date: '2026-11-21', note: 'Belanja dapur akhir pekan' },
  { id: 't17', type: 'keluar', amount: 85000, category: 'Hiburan', date: '2026-11-23', note: 'Jajan dan es krim anak' },
  { id: 't18', type: 'keluar', amount: 160000, category: 'Transportasi', date: '2026-11-25', note: 'Bensin dan parkir' },
  { id: 't19', type: 'keluar', amount: 210000, category: 'Pendidikan', date: '2026-11-27', note: 'Buku dan les anak' },
];

// Batas belanja bulanan per kategori pengeluaran.
export const SEED_BUDGETS = {
  'Belanja Dapur': 2200000,
  'Transportasi': 600000,
  'Listrik & Air': 400000,
  'Pulsa & Internet': 300000,
  'Kesehatan': 400000,
  'Pendidikan': 750000,
  'Hiburan': 300000,
  'Lainnya': 300000,
};
