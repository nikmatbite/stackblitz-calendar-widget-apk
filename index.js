/* ============================================================
   KALENDER HIJRIAH–MASEHI  |  index.js
   Konversi Hijriah menggunakan algoritma Umm al-Qura (estimasi)
   ============================================================ */

'use strict';

// ── NAMA ──────────────────────────────────────────────────────
const NAMA_BULAN_MASEHI = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const NAMA_HARI = [
  'Ahad',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];
const NAMA_BULAN_HIJRIAH = [
  'Muharram',
  'Safar',
  "Rabi'ul Awal",
  "Rabi'ul Akhir",
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  "Sya'ban",
  'Ramadhan',
  'Syawal',
  "Dzulqa'dah",
  'Dzulhijjah',
];

// ── KONVERSI HIJRIAH (Algoritma Tabular / Kuwaiti) ───────────
// Cukup akurat untuk tampilan kalender; ±1 hari dari rukyat
function gregorianToHijri(year, month, day) {
  // Julian Day Number
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  let jdn =
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  // JDN → Hijri
  const l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l3) / 709);
  const hDay = l3 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;

  return { hDay, hMonth, hYear };
}

// ── PAD / FORMAT ──────────────────────────────────────────────
function pad2(n) {
  return String(n).padStart(2, '0');
}
function dateKey(y, m, d) {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

// ── STATE ─────────────────────────────────────────────────────
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth() + 1; // 1-based
let selectedCell = null;
let holidays = {
  nasional: {
    '2026-01-01': 'Tahun Baru Masehi',
    '2026-01-16': "Isra Mi'raj",
    '2026-02-17': 'Tahun Baru Imlek',
    '2026-03-18': 'Cuti Bersama Nyepi',
    '2026-03-19': 'Hari Raya Nyepi',
    '2026-03-20': 'Cuti Bersama Idul Fitri',
    '2026-03-21': 'Hari Raya Idul Fitri 1447H',
    '2026-03-22': 'Hari Raya Idul Fitri 1447H (Hari ke-2)',
    '2026-03-23': 'Cuti Bersama Idul Fitri',
    '2026-03-24': 'Cuti Bersama Idul Fitri',
    '2026-04-03': 'Wafat Isa Almasih',
    '2026-04-05': 'Paskah',
    '2026-05-01': 'Hari Buruh Internasional',
    '2026-05-14': 'Kenaikan Isa Almasih',
    '2026-05-15': 'Cuti Bersama Kenaikan Isa Almasih',
    '2026-05-27': 'Hari Raya Idul Adha 1447H',
    '2026-05-28': 'Cuti Bersama Idul Adha',
    '2026-05-31': 'Hari Raya Waisak',
    '2026-06-01': 'Hari Lahir Pancasila',
    '2026-06-16': 'Tahun Baru Islam 1448H',
    '2026-08-17': 'Hari Kemerdekaan RI',
    '2026-08-25': 'Maulid Nabi Muhammad SAW',
    '2026-12-24': 'Cuti Bersama Natal',
    '2026-12-25': 'Hari Raya Natal',
  },
  islam: {
    '2026-01-16': "Isra Mi'raj 1447H",
    '2026-02-03': "Nisfu Sya'ban 1447H",
    '2026-02-19': 'Awal Ramadhan 1447H',
    '2026-03-07': "Nuzulul Qur'an",
    '2026-03-20': 'Idul Fitri 1447H',
    '2026-03-21': 'Idul Fitri 1447H (Hari ke-2)',
    '2026-05-26': 'Hari Arafah',
    '2026-05-27': 'Idul Adha 1447H',
    '2026-05-28': 'Hari Tasyrik (Awal)',
    '2026-05-29': 'Hari Tasyrik',
    '2026-05-30': 'Hari Tasyrik (Akhir)',
    '2026-06-16': '1 Muharram 1448H',
    '2026-06-25': 'Puasa Asyura',
    '2026-08-25': 'Maulid Nabi 1448H',
  },
};

// ── HELPERS ──────────────────────────────────────────────────
function isAyyamulBidh(hDay) {
  return hDay === 13 || hDay === 14 || hDay === 15;
}

function getHijriMonthRange(year, month) {
  // Kumpulkan semua nama bulan Hijriah yang muncul di bulan Masehi ini
  const months = new Set();
  const lastDay = new Date(year, month, 0).getDate();
  for (let d = 1; d <= lastDay; d++) {
    const { hMonth, hYear } = gregorianToHijri(year, month, d);
    months.add(`${NAMA_BULAN_HIJRIAH[hMonth - 1]} ${hYear}`);
  }
  return Array.from(months).join(' – ');
}

// ── RENDER ────────────────────────────────────────────────────
function renderCalendar() {
  const grid = document.getElementById('calGrid');
  const today = new Date();
  const todayY = today.getFullYear();
  const todayM = today.getMonth() + 1;
  const todayD = today.getDate();

  // Header
  document.getElementById('monthMasehi').textContent = `${
    NAMA_BULAN_MASEHI[currentMonth - 1]
  } ${currentYear}`;
  document.getElementById('monthHijriah').textContent = getHijriMonthRange(
    currentYear,
    currentMonth
  );

  // Today strip
  const todayHijri = gregorianToHijri(todayY, todayM, todayD);
  document.getElementById('todayStrip').innerHTML =
    `${NAMA_HARI[today.getDay()]}, ${todayD} ${
      NAMA_BULAN_MASEHI[todayM - 1]
    } ${todayY}` +
    ` &nbsp;·&nbsp; ` +
    `<span class="hijriah-today">${todayHijri.hDay} ${
      NAMA_BULAN_HIJRIAH[todayHijri.hMonth - 1]
    } ${todayHijri.hYear} H</span>`;

  // Build grid
  grid.innerHTML = '';
  const firstDow = new Date(currentYear, currentMonth - 1, 1).getDay(); // 0=Sun
  const lastDate = new Date(currentYear, currentMonth, 0).getDate();
  const prevLastDate = new Date(currentYear, currentMonth - 1, 0).getDate();

  // Cells sebelum bulan ini
  for (let i = 0; i < firstDow; i++) {
    const d = prevLastDate - firstDow + 1 + i;
    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    appendCell(grid, prevYear, prevMonth, d, true);
  }

  // Cells bulan ini
  for (let d = 1; d <= lastDate; d++) {
    appendCell(grid, currentYear, currentMonth, d, false);
  }

  // Cells setelah bulan ini (fill sisa baris)
  const totalCells = firstDow + lastDate;
  const remainder = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= remainder; i++) {
    const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
    const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;
    appendCell(grid, nextYear, nextMonth, i, true);
  }

  // Sembunyikan event info saat pindah bulan
  hideEventInfo();
  selectedCell = null;
}

function appendCell(grid, year, month, day, outside) {
  const cell = document.createElement('div');
  cell.classList.add('cal-cell');
  if (outside) cell.classList.add('outside');

  const dow = new Date(year, month - 1, day).getDay();
  if (dow === 0) cell.classList.add('is-sunday');
  if (dow === 6) cell.classList.add('is-saturday');

  // Today
  const today = new Date();
  if (
    year === today.getFullYear() &&
    month === today.getMonth() + 1 &&
    day === today.getDate()
  ) {
    cell.classList.add('is-today');
  }

  // Hijriah
  const { hDay, hMonth, hYear } = gregorianToHijri(year, month, day);

  // Ayyamul Bidh
  if (!outside && isAyyamulBidh(hDay)) {
    cell.classList.add('ayyamul-bidh');
  }

  // Holidays
  const key = dateKey(year, month, day);
  const isNasional = holidays.nasional && holidays.nasional[key];
  const isIslam = holidays.islam && holidays.islam[key];

  if (!outside) {
    if (isNasional) cell.classList.add('holiday-nasional');
    if (isIslam) cell.classList.add('holiday-islam');
  }

  // DOM
  const mainEl = document.createElement('div');
  mainEl.classList.add('date-main');
  mainEl.textContent = day;

  const hijriEl = document.createElement('div');
  hijriEl.classList.add('date-hijriah');
  hijriEl.textContent = hDay;

  cell.appendChild(mainEl);
  cell.appendChild(hijriEl);

  // Click → tampilkan info
  if (!outside) {
    cell.addEventListener('click', () =>
      onCellClick(cell, key, year, month, day, hDay, hMonth, hYear)
    );
  }

  // Store key
  cell.dataset.key = key;
  grid.appendChild(cell);
}

// ── CELL CLICK ────────────────────────────────────────────────
function onCellClick(cell, key, year, month, day, hDay, hMonth, hYear) {
  // Deselect sebelumnya
  if (selectedCell && selectedCell !== cell) {
    selectedCell.classList.remove('selected');
  }

  if (selectedCell === cell) {
    cell.classList.remove('selected');
    selectedCell = null;
    hideEventInfo();
    return;
  }

  cell.classList.add('selected');
  selectedCell = cell;

  // Susun info
  const events = [];
  const ayyam = isAyyamulBidh(hDay);
  const isNas = holidays.nasional && holidays.nasional[key];
  const isIsl = holidays.islam && holidays.islam[key];

  const hijriStr = `${hDay} ${NAMA_BULAN_HIJRIAH[hMonth - 1]} ${hYear} H`;

  let line = `${day} ${NAMA_BULAN_MASEHI[month - 1]} ${year}  ·  ${hijriStr}`;
  events.push(line);

  if (isNas) events.push(`🔴 ${isNas}`);
  if (isIsl) events.push(`🟢 ${isIsl}`);
  if (ayyam)
    events.push(
      `🔵 Puasa Sunnah Ayyamul Bidh (${hDay} ${NAMA_BULAN_HIJRIAH[hMonth - 1]})`
    );

  showEventInfo(events.join('<br>'));
}

// ── EVENT INFO ────────────────────────────────────────────────
function showEventInfo(html) {
  const el = document.getElementById('eventInfo');
  document.getElementById('eventText').innerHTML = html;
  el.style.display = 'block';
}

function hideEventInfo() {
  const el = document.getElementById('eventInfo');
  el.style.display = 'none';
}

// ── NAVIGASI ──────────────────────────────────────────────────
document.getElementById('prevMonth').addEventListener('click', () => {
  currentMonth--;
  if (currentMonth < 1) {
    currentMonth = 12;
    currentYear--;
  }
  renderCalendar();
});

document.getElementById('nextMonth').addEventListener('click', () => {
  currentMonth++;
  if (currentMonth > 12) {
    currentMonth = 1;
    currentYear++;
  }
  renderCalendar();
});

// ── INIT ──────────────────────────────────────────────────────
renderCalendar();
