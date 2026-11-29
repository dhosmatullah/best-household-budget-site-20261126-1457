// Semua tampilan KasRumah sebagai string HTML: Dashboard, Transaksi, Anggaran, Laporan.
// Grafik digambar sebagai SVG inline (donat dan batang) tanpa library apa pun.

import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, categoryColor } from './data.js';

export const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function monthLabel(month) {
  const d = new Date(`${month}-01T00:00:00`);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function dateLabel(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function availableMonths(transactions, selected) {
  const set = new Set(transactions.map((t) => t.date.slice(0, 7)));
  if (selected) set.add(selected);
  return [...set].sort().reverse();
}

export function monthTotals(transactions, month) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (!t.date.startsWith(month)) continue;
    if (t.type === 'masuk') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

export function spentByCategory(transactions, month) {
  const totals = new Map();
  for (const t of transactions) {
    if (t.type !== 'keluar' || !t.date.startsWith(month)) continue;
    totals.set(t.category, (totals.get(t.category) || 0) + t.amount);
  }
  return EXPENSE_CATEGORIES
    .map((c) => ({ name: c.name, color: c.color, total: totals.get(c.name) || 0 }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
}

function monthSelect(state, id) {
  const options = availableMonths(state.transactions, state.month)
    .map((m) => `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
  return `<label class="month-pick">Bulan
    <select id="${id}" data-month-select>${options}</select>
  </label>`;
}

function progressBar(pct, level) {
  const width = Math.min(100, Math.max(0, pct));
  return `<div class="bar"><div class="bar-fill ${level || ''}" style="width:${width.toFixed(1)}%"></div></div>`;
}

function budgetLevel(pct) {
  if (pct > 100) return 'danger';
  if (pct > 80) return 'warn';
  return '';
}

// Donat SVG pengeluaran per kategori: tiap irisan adalah busur lingkaran dengan warna kategori.
export function donutChart(parts, total) {
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const arcs = parts
    .map((p) => {
      const frac = total > 0 ? p.total / total : 0;
      const seg = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${p.color}" stroke-width="26"
        stroke-dasharray="${(frac * c).toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"
        transform="rotate(-90 90 90)"><title>${escapeHtml(p.name)}: ${rupiah(p.total)}</title></circle>`;
      offset += frac * c;
      return seg;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 180 180" role="img" aria-label="Grafik donat pengeluaran per kategori">
    ${arcs}
    <text x="90" y="84" text-anchor="middle" class="donut-top">Total Keluar</text>
    <text x="90" y="106" text-anchor="middle" class="donut-num">${rupiah(total)}</text>
  </svg>`;
}

export function dashboardView(state) {
  const { income, expense, balance } = monthTotals(state.transactions, state.month);
  const usedPct = income > 0 ? Math.round((expense / income) * 100) : 0;
  const parts = spentByCategory(state.transactions, state.month);
  const legend = parts
    .map((p) => `<li><span class="dot" style="background:${p.color}"></span>${escapeHtml(p.name)}
      <b>${rupiah(p.total)}</b><span class="pct">${expense > 0 ? Math.round((p.total / expense) * 100) : 0}%</span></li>`)
    .join('');
  const budgetRows = EXPENSE_CATEGORIES.map((c) => {
    const limit = state.budgets[c.name] || 0;
    const spent = parts.find((p) => p.name === c.name)?.total || 0;
    const pct = limit > 0 ? (spent / limit) * 100 : 0;
    return { name: c.name, color: c.color, limit, spent, pct };
  })
    .filter((b) => b.limit > 0)
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4)
    .map((b) => `<li>
        <div class="row-head"><span><span class="dot" style="background:${b.color}"></span>${escapeHtml(b.name)}</span>
        <span>${rupiah(b.spent)} / ${rupiah(b.limit)}</span></div>
        ${progressBar(b.pct, budgetLevel(b.pct))}
        ${b.pct > 80 ? `<p class="warn-text">${b.pct > 100 ? 'Melebihi batas!' : 'Hampir habis'} — sudah terpakai ${Math.round(b.pct)}%</p>` : ''}
      </li>`)
    .join('');
  const recent = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
    .map((t) => transactionRow(t))
    .join('');
  return `<section class="page-head">
      <div><h1>Dashboard</h1><p class="sub">Ringkasan keuangan keluarga — ${monthLabel(state.month)}</p></div>
      <div class="head-actions">${monthSelect(state, 'month-dashboard')}
      <a class="btn" href="#/transaksi">+ Tambah Transaksi</a></div>
    </section>
    <section class="cards">
      <article class="card stat"><span class="stat-label">Total Pemasukan</span><strong class="in">${rupiah(income)}</strong></article>
      <article class="card stat"><span class="stat-label">Total Pengeluaran</span><strong class="out">${rupiah(expense)}</strong></article>
      <article class="card stat"><span class="stat-label">Sisa Saldo</span><strong>${rupiah(balance)}</strong></article>
      <article class="card stat"><span class="stat-label">Pengeluaran Terpakai</span><strong>${usedPct}%</strong>
        ${progressBar(usedPct, budgetLevel(usedPct))}</article>
    </section>
    <section class="grid-2">
      <article class="card">
        <h2>Pengeluaran per Kategori</h2>
        <div class="donut-wrap">${donutChart(parts, expense)}
          <ul class="legend">${legend}</ul>
        </div>
      </article>
      <article class="card">
        <h2>Anggaran Teratas</h2>
        <ul class="budget-mini">${budgetRows}</ul>
        <p><a href="#/anggaran">Lihat semua anggaran &rarr;</a></p>
      </article>
    </section>
    <section class="card">
      <h2>Transaksi Terbaru</h2>
      <ul class="tx-list">${recent}</ul>
      <p><a href="#/transaksi">Lihat semua transaksi &rarr;</a></p>
    </section>`;
}

export function transactionRow(t) {
  const color = categoryColor(t.type, t.category);
  const sign = t.type === 'masuk' ? '+' : '−';
  return `<li class="tx">
    <span class="dot big" style="background:${color}"></span>
    <span class="tx-main"><b>${escapeHtml(t.category)}</b><small>${escapeHtml(t.note || '—')}</small></span>
    <span class="tx-date">${dateLabel(t.date)}</span>
    <span class="tx-amount ${t.type === 'masuk' ? 'in' : 'out'}">${sign} ${rupiah(t.amount)}</span>
    <button class="del" data-del="${escapeHtml(t.id)}" title="Hapus transaksi" aria-label="Hapus transaksi ${escapeHtml(t.category)}">×</button>
  </li>`;
}

export function transactionsView(state) {
  const catOptions = (list) => list.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
  const filterOptions = ['Semua Kategori', ...EXPENSE_CATEGORIES.map((c) => c.name), ...INCOME_CATEGORIES.map((c) => c.name)]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((name) => {
      const value = name === 'Semua Kategori' ? '' : name;
      return `<option value="${escapeHtml(value)}"${state.filterCategory === value ? ' selected' : ''}>${escapeHtml(name)}</option>`;
    })
    .join('');
  const filtered = state.transactions
    .filter((t) => t.date.startsWith(state.month))
    .filter((t) => !state.filterCategory || t.category === state.filterCategory)
    .sort((a, b) => b.date.localeCompare(a.date));
  const sumOut = filtered.filter((t) => t.type === 'keluar').reduce((s, t) => s + t.amount, 0);
  const sumIn = filtered.filter((t) => t.type === 'masuk').reduce((s, t) => s + t.amount, 0);
  const rows = filtered.length
    ? filtered.map((t) => transactionRow(t)).join('')
    : '<li class="empty">Belum ada transaksi pada filter ini. Tambahkan lewat formulir di atas.</li>';
  const today = new Date().toISOString().slice(0, 10);
  return `<section class="page-head">
      <div><h1>Transaksi</h1><p class="sub">Catat pemasukan dan pengeluaran keluarga</p></div>
      ${monthSelect(state, 'month-transaksi')}
    </section>
    <section class="card">
      <h2>Tambah Transaksi</h2>
      <form id="tx-form" class="tx-form">
        <label>Jenis
          <select id="f-type" name="type">
            <option value="keluar" selected>Pengeluaran</option>
            <option value="masuk">Pemasukan</option>
          </select>
        </label>
        <label>Jumlah (Rp)
          <input id="f-amount" name="amount" type="number" min="1" required placeholder="cth. 50000">
        </label>
        <label>Kategori
          <select id="f-category" name="category">
            <optgroup label="Pengeluaran">${catOptions(EXPENSE_CATEGORIES)}</optgroup>
            <optgroup label="Pemasukan">${catOptions(INCOME_CATEGORIES)}</optgroup>
          </select>
        </label>
        <label>Tanggal
          <input id="f-date" name="date" type="date" required value="${today}">
        </label>
        <label class="wide">Catatan
          <input id="f-note" name="note" type="text" maxlength="80" placeholder="cth. Belanja sayur di pasar">
        </label>
        <button class="btn" type="submit">Simpan Transaksi</button>
      </form>
      <p id="form-msg" class="form-msg" role="status"></p>
    </section>
    <section class="card">
      <div class="row-head wrap">
        <h2>Daftar Transaksi — ${monthLabel(state.month)}</h2>
        <label class="filter-pick">Kategori
          <select id="f-filter">${filterOptions}</select>
        </label>
      </div>
      <p class="summary-line">Menampilkan <b>${filtered.length}</b> transaksi • Masuk <b class="in">${rupiah(sumIn)}</b> • Keluar <b class="out">${rupiah(sumOut)}</b></p>
      <ul class="tx-list">${rows}</ul>
    </section>`;
}

export function budgetsView(state) {
  const parts = spentByCategory(state.transactions, state.month);
  const spentOf = (name) => parts.find((p) => p.name === name)?.total || 0;
  let totalLimit = 0;
  let totalSpent = 0;
  const cards = EXPENSE_CATEGORIES.map((c) => {
    const limit = state.budgets[c.name] || 0;
    const spent = spentOf(c.name);
    totalLimit += limit;
    totalSpent += spent;
    const pct = limit > 0 ? (spent / limit) * 100 : 0;
    const left = limit - spent;
    const badge = pct > 100
      ? '<span class="badge danger">Melebihi batas</span>'
      : pct > 80
        ? '<span class="badge warn">Hampir habis</span>'
        : '<span class="badge ok">Aman</span>';
    return `<article class="card budget-card">
      <div class="row-head"><h3><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.name)}</h3>${badge}</div>
      <p class="budget-num">${rupiah(spent)} <span class="muted">dari ${rupiah(limit)}</span></p>
      ${progressBar(pct, budgetLevel(pct))}
      <p class="muted">${left >= 0 ? `Sisa ${rupiah(left)}` : `Kelebihan ${rupiah(-left)}`} • Terpakai ${Math.round(pct)}%</p>
      <form class="budget-form" data-budget-form="${escapeHtml(c.name)}">
        <input type="number" min="0" value="${limit}" aria-label="Batas bulanan ${escapeHtml(c.name)}">
        <button class="btn small" type="submit">Atur Batas</button>
      </form>
    </article>`;
  }).join('');
  const totalPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
  return `<section class="page-head">
      <div><h1>Anggaran per Kategori</h1><p class="sub">Batas belanja bulanan — ${monthLabel(state.month)}</p></div>
      ${monthSelect(state, 'month-anggaran')}
    </section>
    <section class="card">
      <div class="row-head wrap"><h2>Total Anggaran</h2><span>${rupiah(totalSpent)} dari ${rupiah(totalLimit)} (${Math.round(totalPct)}%)</span></div>
      ${progressBar(totalPct, budgetLevel(totalPct))}
      <p class="muted">Bilah berubah kuning setelah 80% dan merah bila melewati batas. Ubah batas lewat formulir pada tiap kartu kategori.</p>
    </section>
    <section class="budget-grid">${cards}</section>`;
}

// Grafik batang SVG: pemasukan vs pengeluaran 6 bulan terakhir.
export function barChart(months) {
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const w = 660;
  const h = 250;
  const base = 215;
  const groupW = w / months.length;
  const barW = 30;
  const bars = months
    .map((m, i) => {
      const x = i * groupW + groupW / 2;
      const hi = (m.income / max) * 180;
      const he = (m.expense / max) * 180;
      const label = new Date(`${m.month}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'short' });
      return `<rect x="${(x - barW - 3).toFixed(1)}" y="${(base - hi).toFixed(1)}" width="${barW}" height="${hi.toFixed(1)}" rx="4" fill="#2e9e5b"><title>Masuk ${rupiah(m.income)}</title></rect>
      <rect x="${(x + 3).toFixed(1)}" y="${(base - he).toFixed(1)}" width="${barW}" height="${he.toFixed(1)}" rx="4" fill="#d64550"><title>Keluar ${rupiah(m.expense)}</title></rect>
      <text x="${x}" y="${base + 22}" text-anchor="middle" class="bar-label">${label}</text>`;
    })
    .join('');
  return `<svg class="bars" viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik batang pemasukan dan pengeluaran 6 bulan terakhir">
    <line x1="8" y1="${base}" x2="${w - 8}" y2="${base}" stroke="#cbd5e1" stroke-width="1.5"/>
    ${bars}
  </svg>
  <p class="legend-inline"><span class="dot" style="background:#2e9e5b"></span> Pemasukan
  <span class="dot" style="background:#d64550"></span> Pengeluaran</p>`;
}

export function reportView(state) {
  const months = [];
  const cursor = new Date(`${state.month}-01T00:00:00`);
  for (let i = 5; i >= 0; i--) {
    const d = new Date(cursor.getFullYear(), cursor.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push({ month: key, ...monthTotals(state.transactions, key) });
  }
  const { income, expense, balance } = monthTotals(state.transactions, state.month);
  const parts = spentByCategory(state.transactions, state.month);
  const days = new Date(state.month.slice(0, 4), Number(state.month.slice(5, 7)), 0).getDate();
  const perDay = Math.round(expense / days);
  const biggest = parts[0];
  const rows = parts
    .map((p) => `<tr>
      <td><span class="dot" style="background:${p.color}"></span>${escapeHtml(p.name)}</td>
      <td class="num">${rupiah(p.total)}</td>
      <td class="num">${expense > 0 ? Math.round((p.total / expense) * 100) : 0}%</td>
      <td class="mini-bar-cell"><div class="bar"><div class="bar-fill" style="width:${expense > 0 ? ((p.total / expense) * 100).toFixed(1) : 0}%;background:${p.color}"></div></div></td>
    </tr>`)
    .join('');
  return `<section class="page-head">
      <div><h1>Laporan</h1><p class="sub">Arus uang 6 bulan terakhir dan rincian ${monthLabel(state.month)}</p></div>
      ${monthSelect(state, 'month-laporan')}
    </section>
    <section class="card">
      <h2>Pemasukan vs Pengeluaran — 6 Bulan Terakhir</h2>
      ${barChart(months)}
    </section>
    <section class="grid-2">
      <article class="card">
        <h2>Rincian Pengeluaran per Kategori</h2>
        <table class="report-table">
          <thead><tr><th>Kategori</th><th class="num">Jumlah</th><th class="num">Porsi</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </article>
      <article class="card">
        <h2>Kesimpulan Bulan Ini</h2>
        <ul class="facts">
          <li>Rata-rata pengeluaran harian: <b>${rupiah(perDay)}</b></li>
          <li>Kategori terbesar: <b>${biggest ? escapeHtml(biggest.name) : '—'}</b>${biggest ? ` (${rupiah(biggest.total)})` : ''}</li>
          <li>Ditabung bulan ini: <b class="${balance >= 0 ? 'in' : 'out'}">${rupiah(balance)}</b> dari pemasukan ${rupiah(income)}</li>
          <li>Rasio menabung: <b>${income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0}%</b> dari pemasukan</li>
        </ul>
        <h3>Tips Hemat</h3>
        <ul class="tips">
          <li>Masak 3 kali seminggu dari bahan pasar — belanja dapur adalah pos terbesar kebanyakan keluarga.</li>
          <li>Tinjau langganan pulsa dan internet tiap bulan; paket yang tidak terpakai bisa diturunkan.</li>
          <li>Sisihkan tabungan di awal bulan, tepat setelah gajian, bukan dari sisa akhir bulan.</li>
        </ul>
      </article>
    </section>`;
}

export function missingView() {
  return `<section class="card"><h1>Halaman tidak ditemukan</h1>
  <p>Alamat ini tidak ada di KasRumah. Kembali ke <a href="#/">Dashboard</a>.</p></section>`;
}
