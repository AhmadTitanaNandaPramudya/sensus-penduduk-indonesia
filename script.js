/* =========================================================
   DATASET: Sensus Penduduk BPS (data nyata, bukan dummy)
   Sumber: lihat bagian "Sumber data" di index.html
   pop2010 = null untuk Kalimantan Utara (baru berdiri 2012;
   penduduknya pada 2010 masih dihitung di Kalimantan Timur).
   ========================================================= */
const PROVINCES = [
  // [nama, wilayah, sensus 2010, sensus 2020]
  ["Aceh", "Sumatera", 4494410, 5274871],
  ["Sumatera Utara", "Sumatera", 12982204, 14799361],
  ["Sumatera Barat", "Sumatera", 4846909, 5534472],
  ["Riau", "Sumatera", 5538367, 6394087],
  ["Jambi", "Sumatera", 3092265, 3548228],
  ["Sumatera Selatan", "Sumatera", 7450394, 8467432],
  ["Bengkulu", "Sumatera", 1715518, 2010670],
  ["Lampung", "Sumatera", 7608405, 9007848],
  ["Kep. Bangka Belitung", "Sumatera", 1223296, 1455678],
  ["Kep. Riau", "Sumatera", 1679163, 2064564],
  ["DKI Jakarta", "Jawa", 9607787, 10562088],
  ["Jawa Barat", "Jawa", 43053732, 48274162],
  ["Jawa Tengah", "Jawa", 32382657, 36516035],
  ["DI Yogyakarta", "Jawa", 3457491, 3668719],
  ["Jawa Timur", "Jawa", 37476757, 40665696],
  ["Banten", "Jawa", 10632166, 11904562],
  ["Bali", "Bali & Nusa Tenggara", 3890757, 4317404],
  ["Nusa Tenggara Barat", "Bali & Nusa Tenggara", 4500212, 5320092],
  ["Nusa Tenggara Timur", "Bali & Nusa Tenggara", 4683827, 5325566],
  ["Kalimantan Barat", "Kalimantan", 4395983, 5414390],
  ["Kalimantan Tengah", "Kalimantan", 2212089, 2669969],
  ["Kalimantan Selatan", "Kalimantan", 3626616, 4073584],
  ["Kalimantan Timur", "Kalimantan", 3553143, 3766039],
  ["Kalimantan Utara", "Kalimantan", null, 701814],
  ["Sulawesi Utara", "Sulawesi", 2270596, 2621923],
  ["Sulawesi Tengah", "Sulawesi", 2635009, 2985734],
  ["Sulawesi Selatan", "Sulawesi", 8034776, 9073509],
  ["Sulawesi Tenggara", "Sulawesi", 2232586, 2624875],
  ["Gorontalo", "Sulawesi", 1040164, 1171681],
  ["Sulawesi Barat", "Sulawesi", 1158651, 1419229],
  ["Maluku", "Maluku & Papua", 1533506, 1848923],
  ["Maluku Utara", "Maluku & Papua", 1038087, 1282937],
  ["Papua Barat", "Maluku & Papua", 760422, 1134068],
  ["Papua", "Maluku & Papua", 2833381, 4303707]
].map(([name, region, pop2010, pop2020]) => ({ name, region, pop2010, pop2020 }));

// Total penduduk Indonesia per sensus (BPS) dan pertumbuhan vs sensus sebelumnya (%)
const CENSUS = [
  { year: 1961, total: 97018829,  growth: null },
  { year: 1971, total: 119208229, growth: 22.9 },
  { year: 1980, total: 147490298, growth: 23.7 },
  { year: 1990, total: 179378946, growth: 21.6 },
  { year: 2000, total: 206264595, growth: 15.0 },
  { year: 2010, total: 237641326, growth: 15.2 },
  { year: 2020, total: 270203917, growth: 13.7 }
];

const REGIONS = ["Sumatera", "Jawa", "Bali & Nusa Tenggara", "Kalimantan", "Sulawesi", "Maluku & Papua"];

/* =========================================================
   STATE, FORMAT, HELPER
   ========================================================= */
const state = { region: "Semua", selBar: null, selPie: null, selLine: null };
const PALETTE = ["#1f3a5f", "#d9a441", "#2f9e8f", "#b5524a", "#6b7a86", "#7a5ca8", "#3e8ed0", "#8fae3a", "#c9739a", "#a0714f"];
const C2010 = "#9fb3c8", C2020 = "#1f3a5f";

const nfFmt = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const nf = v => nfFmt.format(v);
const nf1 = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const fmtPop = v => (v >= 1e6 ? `${nf1.format(v / 1e6)} juta` : nf(v));
const sum = (rows, k) => rows.reduce((t, r) => t + (r[k] || 0), 0);
const rowsFor = () => PROVINCES.filter(p => state.region === "Semua" || p.region === state.region);
// Kalimantan Timur (2010) masih memuat Kalimantan Utara, jadi tidak dipakai untuk membandingkan pertumbuhan provinsi
const comparable = p => p.pop2010 !== null && p.name !== "Kalimantan Timur";
const growthPct = p => (p.pop2020 / p.pop2010 - 1) * 100;

/* =========================================================
   CHART.JS (responsive: true + maintainAspectRatio: false)
   Tinggi ditentukan oleh .chart-box di CSS.
   ========================================================= */
Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, sans-serif';
Chart.defaults.color = "#5d6c71";
const common = { responsive: true, maintainAspectRatio: false };

const barChart = new Chart(document.getElementById("barChart"), {
  type: "bar",
  data: { labels: [], datasets: [
    { label: "Sensus 2010", data: [], borderRadius: 3,
      backgroundColor: c => c.chart.data.labels[c.dataIndex] === state.selBar ? "#ecd29a" : C2010 },
    { label: "Sensus 2020", data: [], borderRadius: 3,
      backgroundColor: c => c.chart.data.labels[c.dataIndex] === state.selBar ? "#d9a441" : C2020 }
  ] },
  options: {
    ...common,
    indexAxis: "y",
    interaction: { mode: "index", axis: "y", intersect: false },   // ketuk di baris mana pun -> kena
    onClick: (e, _, chart) => {
      const els = chart.getElementsAtEventForMode(e, "index", { axis: "y", intersect: false }, true);
      if (!els.length) return;
      state.selBar = chart.data.labels[els[0].index];
      renderBarInfo();
      chart.update();
    },
    onHover: (e, els) => { e.native.target.style.cursor = els.length ? "pointer" : "default"; },
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${c.parsed.x === null ? "tidak ada (belum berdiri)" : nf(c.parsed.x) + " jiwa"}` } }
    },
    scales: {
      x: { beginAtZero: true, grid: { color: "#e3e8ec" }, ticks: { callback: v => `${nf1.format(v / 1e6)} jt` }, title: { display: true, text: "Jumlah penduduk (juta jiwa)" } },
      y: { grid: { display: false } }
    }
  }
});

const pieChart = new Chart(document.getElementById("pieChart"), {
  type: "pie",
  data: { labels: [], datasets: [{ data: [], backgroundColor: PALETTE, borderColor: "#fff", borderWidth: 2,
    offset: c => c.chart.data.labels[c.dataIndex] === state.selPie ? 18 : 0 }] },
  options: {
    ...common,
    layout: { padding: 14 },
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: {
        callbacks: {
          label: c => {
            const total = c.dataset.data.reduce((a, b) => a + b, 0);
            return ` ${c.label}: ${nf(c.parsed)} jiwa (${nf1.format(c.parsed / total * 100)}%)`;
          }
        }
      }
    },
    onClick: (e, _, chart) => {         // klik irisan -> tampilkan info (filter lewat tombol di panel info)
      const els = chart.getElementsAtEventForMode(e, "nearest", { intersect: true }, true);
      if (!els.length) return;
      state.selPie = chart.data.labels[els[0].index];
      renderPieInfo();
      chart.update();
    },
    onHover: (e, els) => { e.native.target.style.cursor = els.length ? "pointer" : "default"; }
  }
});

const lineChart = new Chart(document.getElementById("lineChart"), {
  type: "line",
  data: {
    labels: CENSUS.map(c => c.year),
    datasets: [
      { label: "Total penduduk (juta jiwa)", data: CENSUS.map(c => c.total / 1e6), borderColor: C2020, backgroundColor: C2020, borderWidth: 3, tension: 0.25, pointRadius: 4, yAxisID: "y" },
      { label: "Pertumbuhan vs sensus sebelumnya (%)", data: CENSUS.map(c => c.growth), borderColor: "#d9a441", backgroundColor: "#d9a441", borderWidth: 2.5, tension: 0.25, pointRadius: 4, yAxisID: "y1" }
    ]
  },
  options: {
    ...common,
    interaction: { mode: "index", intersect: false },
    onClick: (e, _, chart) => {
      const els = chart.getElementsAtEventForMode(e, "index", { intersect: false }, true);
      if (!els.length) return;
      state.selLine = CENSUS[els[0].index].year;
      renderLineInfo();
    },
    onHover: (e, els) => { e.native.target.style.cursor = els.length ? "pointer" : "default"; },
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: {
        callbacks: {
          label: c => c.datasetIndex === 0
            ? ` Total: ${nf(CENSUS[c.dataIndex].total)} jiwa`
            : ` Pertumbuhan: ${c.parsed.y === null ? "-" : nf1.format(c.parsed.y) + "%"}`
        }
      }
    },
    scales: {
      y:  { beginAtZero: true, position: "left", grid: { color: "#e3e8ec" }, title: { display: true, text: "Juta jiwa" } },
      y1: { beginAtZero: true, position: "right", grid: { drawOnChartArea: false }, ticks: { callback: v => `${v}%` }, title: { display: true, text: "Pertumbuhan (%)" } },
      x:  { grid: { display: false }, title: { display: true, text: "Tahun sensus" } }
    }
  }
});

/* =========================================================
   PANEL INFO (muncul saat grafik diklik / diketuk)
   ========================================================= */
const infoHTML = (title, rows, extra = "") =>
  `<h3>${title}</h3><dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${extra}`;

function renderBarInfo() {
  const el = document.getElementById("barInfo");
  const p = PROVINCES.find(x => x.name === state.selBar);
  if (!p) { el.innerHTML = '<p class="info-empty">Klik atau ketuk salah satu batang untuk melihat detail provinsi.</p>'; return; }
  const total20 = sum(PROVINCES, "pop2020");
  const rank = PROVINCES.slice().sort((a, b) => b.pop2020 - a.pop2020).findIndex(x => x.name === p.name) + 1;
  const rows = [
    ["Wilayah", p.region],
    ["Penduduk 2010", p.pop2010 === null ? "tidak ada (provinsi belum berdiri)" : `${nf(p.pop2010)} jiwa`],
    ["Penduduk 2020", `${nf(p.pop2020)} jiwa`]
  ];
  if (comparable(p)) {
    rows.push(["Pertambahan", `+${nf(p.pop2020 - p.pop2010)} jiwa`]);
    rows.push(["Pertumbuhan 10 tahun", `+${nf1.format(growthPct(p))}%`]);
  }
  rows.push(["Porsi nasional 2020", `${nf1.format(p.pop2020 / total20 * 100)}%`]);
  rows.push(["Peringkat penduduk", `${rank} dari 34 provinsi`]);
  let note = "";
  if (p.name === "Kalimantan Timur") note = '<p class="info-note">Penduduk 2010 masih mencakup wilayah Kalimantan Utara, jadi pertumbuhannya tidak dibandingkan.</p>';
  if (p.name === "Kalimantan Utara") note = '<p class="info-note">Provinsi baru berdiri tahun 2012.</p>';
  el.innerHTML = infoHTML(p.name, rows, note);
}

function renderPieInfo() {
  const el = document.getElementById("pieInfo");
  const sel = state.selPie;
  if (!sel) { el.innerHTML = `<p class="info-empty">Klik atau ketuk salah satu irisan untuk melihat detail${state.region === "Semua" ? " wilayah" : " provinsi"}.</p>`; return; }
  if (state.region === "Semua") {
    const rp = PROVINCES.filter(p => p.region === sel);
    const p20 = sum(rp, "pop2020"), p10 = sum(rp, "pop2010");
    const top = rp.slice().sort((a, b) => b.pop2020 - a.pop2020)[0];
    el.innerHTML = infoHTML(sel, [
      ["Penduduk 2020", `${nf(p20)} jiwa`],
      ["Porsi nasional", `${nf1.format(p20 / sum(PROVINCES, "pop2020") * 100)}%`],
      ["Jumlah provinsi", `${rp.length}`],
      ["Provinsi terbesar", `${top.name} (${fmtPop(top.pop2020)})`],
      ["Pertumbuhan 10 tahun", `+${nf1.format((p20 / p10 - 1) * 100)}%`]
    ], `<button type="button" class="small" data-filter="${sel}">Lihat provinsi di ${sel}</button>`);
  } else {
    const p = PROVINCES.find(x => x.name === sel);
    if (!p) return;
    const regTotal = sum(rowsFor(), "pop2020");
    const rows = [
      ["Penduduk 2020", `${nf(p.pop2020)} jiwa`],
      [`Porsi di ${state.region}`, `${nf1.format(p.pop2020 / regTotal * 100)}%`],
      ["Porsi nasional", `${nf1.format(p.pop2020 / sum(PROVINCES, "pop2020") * 100)}%`]
    ];
    if (comparable(p)) rows.push(["Pertumbuhan 10 tahun", `+${nf1.format(growthPct(p))}%`]);
    el.innerHTML = infoHTML(p.name, rows);
  }
}

function renderLineInfo() {
  const el = document.getElementById("lineInfo");
  const i = CENSUS.findIndex(c => c.year === state.selLine);
  if (i < 0) { el.innerHTML = '<p class="info-empty">Klik atau ketuk titik pada grafik untuk melihat detail sensus.</p>'; return; }
  const c = CENSUS[i], prev = CENSUS[i - 1];
  const rows = [["Total penduduk", `${nf(c.total)} jiwa`]];
  if (prev) {
    rows.push(["Sensus sebelumnya", `${prev.year} (${nf(prev.total)} jiwa)`]);
    rows.push(["Pertambahan", `+${nf(c.total - prev.total)} jiwa`]);
    rows.push(["Pertumbuhan", `+${nf1.format(c.growth)}%`]);
  } else rows.push(["Keterangan", "Sensus pertama dalam data ini"]);
  el.innerHTML = infoHTML(`Sensus ${c.year}`, rows);
}

document.getElementById("pieInfo").addEventListener("click", e => {
  const b = e.target.closest("button[data-filter]");
  if (!b) return;
  state.region = b.dataset.filter; regionSel.value = state.region; state.selPie = null; state.selBar = null;
  render();
});

/* =========================================================
   RENDER
   ========================================================= */
function render() {
  const rows = rowsFor();
  const scope = state.region === "Semua" ? "seluruh Indonesia" : state.region;
  const p10 = sum(rows, "pop2010"), p20 = sum(rows, "pop2020");

  // KPI
  document.getElementById("kpi2020").textContent = fmtPop(p20);
  document.getElementById("kpi2010").textContent = fmtPop(p10);
  document.getElementById("kpiDiff").textContent = `+${fmtPop(p20 - p10)}`;
  document.getElementById("kpiGrowth").textContent = `+${nf1.format((p20 / p10 - 1) * 100)}%`;

  // Bar: semua provinsi di wilayah, atau 10 terbesar jika "Semua"
  const sorted = rows.slice().sort((a, b) => b.pop2020 - a.pop2020);
  const shown = state.region === "Semua" ? sorted.slice(0, 10) : sorted;
  barChart.data.labels = shown.map(p => p.name);
  barChart.data.datasets[0].data = shown.map(p => p.pop2010);
  barChart.data.datasets[1].data = shown.map(p => p.pop2020);
  if (!shown.some(p => p.name === state.selBar)) state.selBar = null;
  barChart.update();
  renderBarInfo();
  document.getElementById("barHint").textContent = state.region === "Semua"
    ? "Menampilkan 10 provinsi terbesar. Klik batang untuk detail, atau pilih wilayah."
    : `Seluruh provinsi di ${state.region}, urut dari terbesar.`;

  // Pie: porsi wilayah (Semua) atau porsi provinsi dalam wilayah terpilih
  let labels, data;
  if (state.region === "Semua") {
    labels = REGIONS;
    data = REGIONS.map(r => sum(PROVINCES.filter(p => p.region === r), "pop2020"));
  } else {
    labels = sorted.map(p => p.name);
    data = sorted.map(p => p.pop2020);
  }
  pieChart.data.labels = labels;
  pieChart.data.datasets[0].data = data;
  if (!labels.includes(state.selPie)) state.selPie = null;
  pieChart.update();
  renderPieInfo();
  document.getElementById("pieTitle").textContent = state.region === "Semua" ? "Porsi penduduk 2020 per wilayah" : `Porsi penduduk 2020 di ${state.region}`;
  document.getElementById("pieHint").textContent = state.region === "Semua" ? "Klik irisan untuk melihat detail wilayah." : "Porsi tiap provinsi dalam wilayah terpilih.";

  // Sorotan
  const biggest = sorted[0];
  const fastest = rows.filter(comparable).sort((a, b) => growthPct(b) - growthPct(a))[0];
  document.getElementById("highlight").textContent =
    `${scope[0].toUpperCase() + scope.slice(1)}: provinsi terpadat adalah ${biggest.name} (${fmtPop(biggest.pop2020)} jiwa pada 2020), ` +
    `dan pertumbuhan tercepat 2010–2020 terjadi di ${fastest.name} (+${nf1.format(growthPct(fastest))}%).`;
}

/* =========================================================
   FILTER
   ========================================================= */
const regionSel = document.getElementById("filterRegion");
["Semua", ...REGIONS].forEach(r => {
  const o = document.createElement("option");
  o.value = r;
  o.textContent = r === "Semua" ? "Seluruh Indonesia" : r;
  regionSel.appendChild(o);
});
regionSel.addEventListener("change", e => { state.region = e.target.value; render(); });
document.getElementById("resetBtn").addEventListener("click", () => { state.region = "Semua"; regionSel.value = "Semua"; render(); });

render();
renderLineInfo();