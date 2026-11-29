// KasRumah — pengatur anggaran rumah tangga yang berjalan penuh offline.
// Rute hash: #/ dashboard, #/transaksi, #/anggaran, #/laporan.
// Data tersimpan di localStorage perangkat ini; tanpa akun, tanpa jaringan.
//
// window.__shotReady bernilai false saat halaman dirender dan true setelah tampil,
// supaya skrip screenshot tahu kapan halaman siap difoto.

import { SEED_TRANSACTIONS, SEED_BUDGETS } from './data.js';
import { dashboardView, transactionsView, budgetsView, reportView, missingView } from './views.js';

const STORAGE_KEY = 'kasrumah-v1';
const app = document.getElementById('app');

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch {
    // Penyimpanan tidak tersedia: pakai data contoh di memori saja.
  }
  return { transactions: [...SEED_TRANSACTIONS], budgets: { ...SEED_BUDGETS } };
}

const store = loadState();
const latestMonth = store.transactions.length
  ? store.transactions.map((t) => t.date.slice(0, 7)).sort().at(-1)
  : new Date().toISOString().slice(0, 7);

const ui = { month: latestMonth, filterCategory: '' };

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Abaikan: situs tetap berfungsi tanpa penyimpanan.
  }
}

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '').split('?')[0];
  return hash || '';
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const state = { transactions: store.transactions, budgets: store.budgets, month: ui.month, filterCategory: ui.filterCategory };
  let html;
  let title;
  if (route === '' || route === 'dashboard') {
    html = dashboardView(state);
    title = 'Dashboard';
  } else if (route === 'transaksi') {
    html = transactionsView(state);
    title = 'Transaksi';
  } else if (route === 'anggaran') {
    html = budgetsView(state);
    title = 'Anggaran';
  } else if (route === 'laporan') {
    html = reportView(state);
    title = 'Laporan';
  } else {
    html = missingView();
    title = 'Tidak ditemukan';
  }
  document.title = `${title} | KasRumah`;
  app.innerHTML = html;
  document.querySelectorAll('.nav a').forEach((a) => {
    const target = a.getAttribute('href').replace(/^#\/?/, '');
    a.classList.toggle('active', target === route || (target === '' && route === 'dashboard'));
  });
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Satu pendengar klik untuk semua tombol dinamis: hapus transaksi.
document.addEventListener('click', (event) => {
  const del = event.target.closest('[data-del]');
  if (del) {
    store.transactions = store.transactions.filter((t) => t.id !== del.dataset.del);
    save();
    render();
  }
});

// Perubahan pada pemilih bulan dan filter kategori (ada di beberapa halaman).
document.addEventListener('change', (event) => {
  if (event.target.matches('[data-month-select]')) {
    ui.month = event.target.value;
    render();
  } else if (event.target.id === 'f-filter') {
    ui.filterCategory = event.target.value;
    render();
  }
});

// Formulir tambah transaksi dan formulir atur batas anggaran.
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (form.id === 'tx-form') {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    const date = String(data.get('date') || '');
    const msg = document.getElementById('form-msg');
    if (!amount || amount <= 0 || !date) {
      if (msg) msg.textContent = 'Periksa lagi: jumlah harus lebih dari 0 dan tanggal harus diisi.';
      return;
    }
    store.transactions.push({
      id: `u${Date.now().toString(36)}`,
      type: String(data.get('type')),
      amount,
      category: String(data.get('category')),
      date,
      note: String(data.get('note') || '').trim(),
    });
    ui.month = date.slice(0, 7);
    save();
    render();
    const fresh = document.getElementById('form-msg');
    if (fresh) fresh.textContent = 'Transaksi tersimpan dan sudah masuk daftar di bawah.';
  } else if (form.matches('[data-budget-form]')) {
    event.preventDefault();
    const input = form.querySelector('input[type="number"]');
    const value = Number(input.value);
    if (Number.isFinite(value) && value >= 0) {
      store.budgets[form.dataset.budgetForm] = value;
      save();
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
