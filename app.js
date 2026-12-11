/* ============================================================
   ARA START — interactive prototype logic
   Pure vanilla JS, no build step.
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const app = $('#app');
  const phoneScreen = $('.phone-screen');
  const phone = $('#phone');
  const screens = $$('.screen');
  const nf = new Intl.NumberFormat('id-ID');
  const rp = (n) => 'Rp' + nf.format(Math.round(n));
  const pct = (n) => (n > 0 ? '+' : '') + n.toFixed(2).replace('.', ',') + '%';

  /* ---------------- Data ---------------- */
  const STOCKS = {
    BBCA: { code: 'BBCA', name: 'Bank Central Asia Tbk.', price: 9850, chg: 1.48, sector: 'bank' },
    BBRI: { code: 'BBRI', name: 'Bank Rakyat Indonesia', price: 4120, chg: -0.72, sector: 'bank' },
    BMRI: { code: 'BMRI', name: 'Bank Mandiri Tbk.', price: 5950, chg: 0.51, sector: 'bank' },
    GOTO: { code: 'GOTO', name: 'GoTo Gojek Tokopedia', price: 62, chg: 1.64, sector: 'tech' },
    TLKM: { code: 'TLKM', name: 'Telkom Indonesia Tbk.', price: 2780, chg: -0.36, sector: 'tech' },
    ANTM: { code: 'ANTM', name: 'Aneka Tambang Tbk.', price: 1645, chg: 2.11, sector: 'tech' },
    ASII: { code: 'ASII', name: 'Astra International', price: 5150, chg: 0.98, sector: 'tech' }
  };

  const MODULES = [
    { id: 'm1', title: 'Cara baca harga saham', min: 8, icon: 'i-chart', lessons: ['Harga bergerak karena permintaan & penawaran.', 'Angka hijau berarti naik, merah berarti turun.', 'Cek volume sebelum menyimpulkan tren.'] },
    { id: 'm2', title: 'Lot, fee, dan risiko', min: 10, icon: 'i-order', lessons: ['1 lot = 100 lembar saham.', 'Fee beli 0,15% dan jual 0,25%.', 'Jangan pakai uang yang kamu butuhkan dalam 1 tahun.'] },
    { id: 'm3', title: 'Order pertama dalam 3 langkah', min: 6, icon: 'i-play', lessons: ['Pilih saham dan jumlah lot.', 'Cek ringkasan biaya sebelum konfirmasi.', 'Konfirmasi dengan PIN atau biometrik.'] },
    { id: 'm4', title: 'Membaca laporan keuangan', min: 12, icon: 'i-doc', lessons: ['Mulai dari pendapatan dan laba bersih.', 'Cek utang terhadap ekuitas.', 'Bandingkan 3 tahun, bukan 1 kuartal.'] }
  ];

  const DEFAULTS = () => ({
    name: 'Alif Rasya',
    campus: 'TELKOM26',
    mode: 'beginner',
    loginMode: 'pro',
    kyc: 'new',
    rdn: false,
    bank: 'KB Bank',
    cash: 0,
    deposited: 0,
    amount: 1000000,
    traded: false,
    holdings: [],
    modules: {},
    paperTrades: 0,
    missionClaimed: false,
    rated: 0,
    bio: true,
    autoTopup: false,
    side: 'buy',
    orderType: 'market',
    stock: 'BBCA',
    lots: 1,
    watch: ['BBCA', 'BBRI', 'GOTO', 'TLKM'],
    watchFilter: 'all',
    tf: '1D',
    tradeInfo: null,
    depositAmount: 1000000
  });
  let S = DEFAULTS();

  const INFO = {
    splash: { pillar: null, title: 'Satu taruhan: pengalaman awal.', desc: 'Brand ARA tetap dikenali, tetapi janji produk berubah: dari aplikasi untuk trader pro menjadi jalan masuk yang jelas untuk investor pertama.', before: ['Rating 2,8/5', 'Tampilan untuk trader aktif'], after: ['Janji S→T→A→R→T', 'Fokus trade pertama'] },
    welcome: { pillar: null, title: 'Investasimu, dimulai tanpa ragu.', desc: 'Entry point yang menenangkan: satu janji jelas, dua jalur masuk, dan rasa aman lewat izin OJK. Tanpa jargon yang membuat pemula berhenti.', before: ['Login langsung tanpa konteks', 'Prospek ragu karena rating'], after: ['Daftar ±5 menit', 'KYC terlihat aman', 'Jelajahi dulu'] },
    login: { pillar: null, title: 'Masuk tanpa kehilangan sesi.', desc: 'Login existing tetap dipertahankan, dengan pilihan Pro/Pemula sebelum masuk. Biometrik tersedia dan sesi tidak dipaksa logout.', before: ['Sering logout otomatis', 'User ID terpisah'], after: ['Biometrik', 'Mode per pengguna'] },
    reg1: { pillar: 'S · Smart Verify', title: 'Form singkat, validasi di awal.', desc: 'Data inti saja, kode kampus opsional untuk misi. Tidak ada langkah KYC yang dihapus — hanya dibuat lebih awal dan lebih jelas.', before: ['Form panjang', 'Kode kampus tidak ada'], after: ['4 field inti', 'Atribusi kanal kampus'] },
    reg2: { pillar: 'S · Smart Verify', title: 'KTP dibaca, bukan diantre.', desc: 'OCR KTP dan NIK dicek ke Dukcapil saat itu juga. Bukan foto yang masuk antrean manual.', before: ['Ditolak tanpa alasan', 'Antre 24 jam'], after: ['OCR real-time', 'NIK & nama tervalidasi'] },
    reg3: { pillar: 'S · Smart Verify', title: 'Liveness dengan persetujuan.', desc: 'Face match memakai vendor e-KYC berizin, dengan persetujuan eksplisit dan retensi terbatas sesuai UU PDP 27/2022.', before: ['Foto tanda tangan dicocokkan manual'], after: ['Liveness + face match', 'Consent eksplisit'] },
    reg4: { pillar: 'S · Smart Verify', title: 'Tanda tangan tersertifikasi.', desc: 'PSrE menggantikan perbandingan foto tanda tangan yang sering salah nilai. Setelah ini, keputusan dibuat otomatis untuk kasus bersih.', before: ['Tanda tangan “tidak sama”'], after: ['E-signature PSrE', 'Audit trail'] },
    verify: { pillar: 'S · Smart Verify', title: 'Empat cek, satu keputusan.', desc: 'Dukcapil, liveness, nama rekening, dan screening PEP/DTTOT berjalan berurutan. Kasus rendah risiko lolos otomatis; kasus bertanda ke analis dengan SLA ≤4 jam.', before: ['Semua ke antrean manual'], after: ['Auto-approval', 'SLA untuk pengecualian', 'Status transparan'] },
    tracker: { pillar: 'T & S · Track', title: 'Tidak ada status yang menggantung.', desc: 'Satu layar untuk Data → Verifikasi → RDN → Siap trading, plus jalur support. Ini yang menghilangkan “user ID tidak pernah dikirim”.', before: ['Email/WA tak dibalas', 'Status tak jelas'], after: ['Tracker live', 'Tiket support', 'SLA terlihat'] },
    academy: { pillar: 'A · Academy While You Wait', title: 'Masa tunggu jadi waktu belajar.', desc: 'Paper trading dan modul 10 menit aktif segera setelah data dikirim. Misi kampus menghubungkan kelas offline ke progres di aplikasi.', before: ['Menunggu kosong 1–5 hari', 'Konten terpisah'], after: ['Paper trading', 'Modul 10 menit', 'Misi kampus'] },
    funding: { pillar: 'T · Top-up Instant', title: 'RDN dan setoran dalam satu alur.', desc: 'KB Bank dibuka di tempat, virtual account dibuat otomatis, dan setoran direkonsiliasi tanpa screenshot ke admin.', before: ['RDN langkah terpisah', 'Setoran via screenshot'], after: ['RDN in-flow', 'VA otomatis', 'Auto top-up'] },
    deposit: { pillar: 'T · Top-up Instant', title: 'Dana terlihat, bukan ditebak.', desc: 'Live tracker menggantikan “sudah transfer, kok belum masuk?”. Saldo RDN langsung diperbarui saat dana diterima.', before: ['Konfirmasi manual oleh admin'], after: ['Rekonsiliasi otomatis', 'Saldo real-time'] },
    home: { pillar: 'R · Reliable Core', title: 'Home yang mengerti pemula.', desc: 'Bahasa awam, tiga langkah beli, watchlist kembali hadir. Pro Mode tetap tersedia untuk trader aktif yang puas dengan tools lama.', before: ['Screener & watchlist hilang', 'Force close saat pindah app'], after: ['Beginner & Pro mode', 'Sesi aman', 'Watchlist stabil'] },
    watchlist: { pillar: 'A · Beginner Mode', title: 'Watchlist kembali, tersimpan.', desc: 'Fitur yang hilang di update sebelumnya dipulihkan dengan regression QA. Daftar pantauan tetap ada setelah update.', before: ['Watchlist hilang'], after: ['Tersimpan', 'Filter sederhana'] },
    stock: { pillar: 'A · Beginner Mode', title: 'Saham dijelaskan, bukan diasumsikan.', desc: 'Harga dan grafik tetap lengkap, tetapi ada penjelasan “1 lot = 100 lembar = Rp…”. Pro Mode menyembunyikan bantuan ini.', before: ['Penuh istilah', 'Tidak ada konteks biaya'], after: ['Plain language', 'Fee sebelum beli'] },
    order: { pillar: 'A · Beginner Mode', title: 'Beli dalam 3 langkah.', desc: 'Jumlah lot → ringkasan biaya → konfirmasi PIN. Tidak ada order yang lolos tanpa persetujuan pengguna.', before: ['Alur membingungkan'], after: ['3 langkah', 'Fee transparan', 'Konfirmasi aman'] },
    portfolio: { pillar: 'A · Beginner Mode', title: 'Aset yang bisa dibaca.', desc: 'Total aset, alokasi cash/saham, dan posisi terbuka dalam bahasa sederhana. Setoran dan riwayat ada di tempat yang sama.', before: ['Data padat', 'Sulit dipahami'], after: ['Ringkasan visual', 'Aksi jelas'] },
    products: { pillar: 'A & T', title: 'Produk sesuai tahap belajar.', desc: 'Reksadana, obligasi, kompetisi, dan screener diberi konteks pemula. Screener yang sempat hilang dikembalikan lewat feature flag.', before: ['Fitur hilang tiba-tiba'], after: ['Feature flag', 'Rekomendasi bertahap'] },
    success: { pillar: 'T · Trust & Track', title: 'Momen sukses, termasuk rating.', desc: 'Setelah trade pertama, review prompt muncul tanpa insentif dan tanpa filter — sesuai kebijakan Play Store. Reward kampus diklaim terpisah, berbasis aksi nyata.', before: ['Review tidak pernah diminta'], after: ['Momen sukses', 'Tanpa insentif', 'Reward berbasis aksi'] },
    support: { pillar: 'T · Trust & Track', title: 'Support yang menjawab.', desc: 'Tiket dan chat dalam aplikasi terhubung ke status verifikasi & setoran. Bukan email yang tidak dibalas atau WhatsApp tanpa status.', before: ['7 keluhan support lambat'], after: ['Chat + tiket', 'Status terhubung', 'Riwayat'] }
  };

  const GROUP = {
    splash: 'reg1', welcome: 'reg1', login: 'reg1', reg1: 'reg1', reg2: 'reg1', reg3: 'reg1', reg4: 'reg1',
    verify: 'verify', tracker: 'verify', academy: 'academy', funding: 'funding', deposit: 'funding',
    home: 'home', watchlist: 'home', portfolio: 'home', products: 'home',
    stock: 'stock', order: 'stock', success: 'stock', support: null
  };
  const TABS = ['home', 'watchlist', 'stock', 'order', 'portfolio', 'products'];
  const TAB_FOR = { home: 'home', watchlist: 'watchlist', stock: 'stock', order: 'order', success: 'order', portfolio: 'portfolio', products: 'products' };

  let current = 'splash';
  let hist = [];
  let timers = [];
  let toastTimer = null;
  let pin = '';
  let pinTarget = 'login';

  /* ---------------- Utilities ---------------- */
  function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function toast(text, icon = 'i-check') {
    const el = $('#toast');
    $('#toastText').textContent = text;
    el.querySelector('use').setAttribute('href', '#' + icon);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function scrollPhone() {
    if (window.innerWidth < 900) {
      $('#phone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function seriesFor(code, tf) {
    const st = STOCKS[code];
    const n = { '1D': 18, '1W': 24, '1M': 32, '1Y': 42 }[tf] || 20;
    const seed = code.charCodeAt(0) + code.charCodeAt(1) + n * 5 + (tf === '1Y' ? 17 : 0);
    let v = st.price * (1 - st.chg / 100);
    const arr = [];
    for (let i = 0; i < n; i++) {
      const target = st.price * (1 + (i / n - 1) * st.chg / 300);
      v += (target - v) * 0.18;
      v += Math.sin((i + seed) * 1.53) * st.price * 0.004;
      v += Math.cos(i * 2.1 + seed * 0.3) * st.price * 0.002;
      arr.push(Math.max(1, v));
    }
    arr[n - 1] = st.price;
    arr[0] = arr[0] || st.price;
    return arr;
  }

  function sparkSvg(data, color, w = 80, h = 26) {
    const min = Math.min(...data), max = Math.max(...data);
    const pts = data.map((v, i) => {
      const x = 2 + i * (w - 4) / (data.length - 1);
      const y = h - 3 - ((v - min) / (max - min || 1)) * (h - 6);
      return [x, y];
    });
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function areaChart(data, color, w = 320, h = 150, id = 'chart') {
    const min = Math.min(...data), max = Math.max(...data);
    const padY = 12, padX = 4;
    const pts = data.map((v, i) => {
      const x = padX + i * (w - padX * 2) / (data.length - 1);
      const y = padY + (1 - (v - min) / (max - min || 1)) * (h - padY * 2 - 12);
      return [x, y];
    });
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = d + ` L${w - padX} ${h} L${padX} ${h} Z`;
    const last = pts[pts.length - 1];
    return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${color}" stop-opacity=".20"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      <g stroke="#E8E3D8" stroke-width="1" stroke-dasharray="3 5">
        <line x1="0" y1="${h * .25}" x2="${w}" y2="${h * .25}"/>
        <line x1="0" y1="${h * .55}" x2="${w}" y2="${h * .55}"/>
        <line x1="0" y1="${h * .85}" x2="${w}" y2="${h * .85}"/>
      </g>
      <path d="${area}" fill="url(#${id})"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="3.2" fill="${color}" stroke="#fff" stroke-width="1.5"/>
    </svg>`;
  }

  function missionSteps() {
    const doneModules = Object.values(S.modules).filter(Boolean).length;
    return [
      { label: 'Selesaikan 1 modul', done: doneModules >= 1 },
      { label: 'Coba paper trading', done: S.paperTrades > 0 },
      { label: 'Setor dana pertama', done: S.deposited > 0 },
      { label: 'Trade pertama', done: S.traded }
    ];
  }
  const missionCount = () => missionSteps().filter(s => s.done).length;
  const completeModules = () => Object.values(S.modules).filter(Boolean).length;

  function holdingsValue() {
    return S.holdings.reduce((sum, h) => sum + h.lots * 100 * STOCKS[h.code].price, 0);
  }

  /* ---------------- Navigation ---------------- */
  function go(name, opts = {}) {
    if (!INFO[name]) name = 'home';
    if (name !== current && !opts.noPush) hist.push(current);
    if (TABS.includes(name) && !opts.keepHist) hist = [];
    current = name;
    screens.forEach(el => el.classList.toggle('active', el.dataset.screen === name));
    app.dataset.current = name;
    phoneScreen.dataset.current = name;
    app.classList.toggle('show-tabs', TABS.includes(name));
    const activeTab = TAB_FOR[name];
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === activeTab));
    closeSheet();
    const el = screenEls(name);
    if (el && !opts.keepScroll) el.scrollTop = 0;

    if (name === 'home') renderHome();
    if (name === 'watchlist') renderWatchlist();
    if (name === 'stock') renderStock();
    if (name === 'order') renderOrder();
    if (name === 'portfolio') renderPortfolio();
    if (name === 'tracker') renderTracker();
    if (name === 'academy') renderAcademy();
    if (name === 'funding') renderFunding();
    if (name === 'deposit') setupDeposit(S.amount);
    if (name === 'success') renderSuccess();
    if (name === 'support') renderSupport();
    updateRail();
    if (!opts.silent) scrollPhone();
  }
  const screenEls = name => screens.find(s => s.dataset.screen === name);

  function back() {
    let prev = hist.pop();
    if (!prev || prev === current) prev = 'home';
    if (prev === 'splash') prev = 'welcome';
    go(prev, { noPush: true, keepHist: true });
  }

  function updateRail() {
    const meta = INFO[current] || INFO.home;
    $('#infoTitle').textContent = meta.title;
    $('#infoDesc').textContent = meta.desc;
    const pill = $('#infoPillar');
    pill.textContent = meta.pillar || 'Konteks';
    pill.classList.toggle('none', !meta.pillar);
    fillList('#infoBefore', meta.before || []);
    fillList('#infoAfter', meta.after || []);
    const group = GROUP[current];
    $$('.journey button').forEach(b => b.classList.toggle('active', b.dataset.jump === group));
    $$('.scenario-chip').forEach(b => b.classList.toggle('active', b.dataset.jump === group));
    const idx = ['reg1', 'verify', 'academy', 'funding', 'stock', 'home'].indexOf(group);
    $('#journeyCount').textContent = (idx >= 0 ? idx + 1 : 1) + ' / 6';
    renderStatusRail();
  }

  function fillList(sel, items) {
    $(sel).innerHTML = items.map(t => `<li>${t}</li>`).join('');
  }

  function renderStatusRail() {
    const k = $('#liveKyc'), r = $('#liveRdn'), t = $('#liveTrade');
    k.textContent = S.kyc === 'verified' ? 'Selesai' : S.kyc === 'review' ? 'Ditinjau' : 'Belum';
    k.className = S.kyc === 'verified' ? 'ok' : S.kyc === 'review' ? 'warn' : '';
    r.textContent = S.rdn ? (S.deposited > 0 ? rp(S.deposited) : 'Aktif') : 'Belum';
    r.className = S.rdn ? 'ok' : '';
    t.textContent = S.traded ? 'Selesai' : 'Belum';
    t.className = S.traded ? 'ok' : '';
  }

  function tabFor(name) { return TAB_FOR[name] || null; }

  /* ---------------- Home ---------------- */
  function renderHome() {
    const body = $('#homeBody');
    if (!body) return;
    const first = (S.name || 'Investor').split(' ')[0];
    const stockVal = holdingsValue();
    const total = S.cash + stockVal;
    const cost = S.holdings.reduce((a, h) => a + h.lots * 100 * h.avg, 0);
    const pl = stockVal - cost;
    const plPct = cost > 0 ? (pl / cost) * 100 : 0;
    const cashPct = total > 0 ? Math.round((S.cash / total) * 100) : 0;
    const stockPct = total > 0 ? 100 - cashPct : 0;
    const steps = missionSteps();
    const mDone = steps.filter(s => s.done).length;
    const greeted = S.kyc === 'review' ? 'Verifikasimu sedang berjalan — belajar dulu, yuk.' : S.kyc === 'verified' ? 'Akunmu siap. Mulai dari satu lot.' : 'Investasi pertamamu dimulai hari ini.';

    if (S.mode === 'pro') {
      const ihsg = [7700, 7740, 7715, 7780, 7810, 7795, 7830, 7805, 7845, 7860, 7830, 7870, 7850, 7890, 7880, 7842];
      body.innerHTML = `
        <div class="home-greet"><div><h2>Hai, ${first}!</h2><p>Ringkasan pasar & posisimu.</p></div>
          <button class="mode-pill" data-sheet="profile"><svg class="ic"><use href="#i-sliders"/></svg> Pro Mode</button></div>
        <div class="pro-chart-card">
          <div class="pc-top"><b>IHSG</b><span>IDX · 09:41 WIB</span></div>
          <div class="big">7.842,16</div><div class="chg">+0,58% · +45,1 pts</div>
          <div class="chart">${areaChart(ihsg, '#4ADE80', 330, 70, 'prochart')}</div>
        </div>
        <div class="idx-grid">
          ${[['LQ45', '912,34', '+0,72%', 'up'], ['NASDAQ', '17.842', '+1,12%', 'up'], ['Dow Jones', '39.118', '-0,21%', 'down'], ['NIKKEI', '39.442', '+0,36%', 'up']].map(x => `<div class="idx-cell"><span>${x[0]}</span><b>${x[1]}</b><i class="${x[3]}">${x[2]}</i></div>`).join('')}
        </div>
        <div class="quick-grid">
          <button class="qa" data-go="stock"><span class="qa-ic amber"><svg class="ic"><use href="#i-order"/></svg></span>Beli</button>
          <button class="qa" data-go="funding"><span class="qa-ic green"><svg class="ic"><use href="#i-wallet"/></svg></span>Setor</button>
          <button class="qa" data-go="academy"><span class="qa-ic"><svg class="ic"><use href="#i-book"/></svg></span>Academy</button>
          <button class="qa" data-go="support"><span class="qa-ic ink"><svg class="ic"><use href="#i-msg"/></svg></span>Bantuan</button>
        </div>
        <div class="market-head"><h3>Watchlist</h3><button class="link-label" data-go="watchlist">Lihat semua</button></div>
        <div class="pro-watch">
          ${S.watch.slice(0, 4).map(code => {
            const st = STOCKS[code];
            return `<button class="pw-row" data-stock="${code}"><span class="pw-code">${code}</span><span class="pw-name">${st.name}</span><span class="pw-price">${nf.format(st.price)}</span><span class="pw-chg ${st.chg >= 0 ? 'up' : 'down'}">${pct(st.chg)}</span></button>`;
          }).join('')}
        </div>
        <div class="pro-note"><svg class="ic"><use href="#i-check"/></svg> Screener &amp; watchlist kembali hadir lewat feature flag.</div>
        <div class="news-strip"><div class="news-thumb"></div><div class="news-body"><span>Market brief</span><b>IHSG dibuka menguat, perbankan memimpin.</b><small>5 menit baca · hari ini</small></div></div>
        <div class="mode-switch-row"><span>Sedang di Pro Mode. Butuh tampilan sederhana?</span><button class="link-inline" data-act="switchBeginner">Mode Pemula</button></div>`;
      return;
    }

    body.innerHTML = `
      <div class="home-greet"><div><h2>Hai, ${first}!</h2><p>${greeted}</p></div>
        <button class="mode-pill" data-sheet="profile"><svg class="ic"><use href="#i-book"/></svg> Pemula</button></div>
      <div class="asset-card">
        <div class="ac-top">
          <div><div class="ac-label">Total nilai aset <svg class="ic"><use href="#i-eye"/></svg></div>
            <div class="ac-value">${rp(total)}</div>
            <div class="ac-sub ${pl < 0 ? 'down' : ''}" style="${total === 0 || !S.traded ? 'color:#9A9184;font-weight:500' : ''}">${total === 0 ? 'Belum ada aset — mulai dari setoran pertama' : !S.traded ? 'Dana siap dipakai · mulai dari 1 lot' : (pl >= 0 ? `<svg class="ic"><use href="#i-trend"/></svg> ${pl >= 0 ? '+' : ''}${rp(pl)} (${pct(plPct)})` : `${rp(pl)} (${pct(plPct)})`)}</div>
          </div>
          <div class="donut" style="background:${total > 0 ? `conic-gradient(var(--green) 0 ${Math.max(cashPct, 2)}%, var(--amber) ${Math.max(cashPct, 2)}% 100%)` : '#EAE5DB'}"></div>
        </div>
        <div class="ac-legend">
          <div><span><i></i>Cash RDN</span><b>${rp(S.cash)}</b></div>
          <div><span><i></i>Saham</span><b>${rp(stockVal)}</b></div>
        </div>
        ${total === 0 ? `<button class="ac-cta" data-go="funding">Setor dana pertama <svg class="ic"><use href="#i-arrow"/></svg></button>` : ''}
      </div>
      <div class="index-card">
        <div><div class="ic-name">IHSG<small>Indeks harga saham</small></div></div>
        <div class="ic-main"><div class="ic-price">7.842,16</div><div class="ic-chg">+45,1 (+0,58%)</div></div>
        <div class="ic-spark">${sparkSvg([7700, 7740, 7715, 7780, 7810, 7795, 7830, 7805, 7845, 7860, 7830, 7870, 7850, 7890, 7880, 7842], '#00AF4D', 86, 30)}</div>
      </div>
      <button class="mission-strip" data-go="academy" style="width:100%;text-align:left">
        <span class="ms-icon"><svg class="ic"><use href="#i-gift"/></svg></span>
        <span class="ms-body"><b>${S.campus ? 'Misi Kampus · Telkom University' : 'Misi investor baru'}</b>
          <small>${(steps.find(s => !s.done) || { label: 'Semua langkah selesai' }).label} · ${mDone}/4</small>
          <span class="ms-progress"><span style="width:${(mDone / 4) * 100}%"></span></span></span>
        <span class="ms-arrow"><svg class="ic"><use href="#i-right"/></svg></span>
      </button>
      <div class="quick-grid">
        <button class="qa" data-go="stock"><span class="qa-ic amber"><svg class="ic"><use href="#i-order"/></svg></span>Beli</button>
        <button class="qa" data-go="funding"><span class="qa-ic green"><svg class="ic"><use href="#i-wallet"/></svg></span>Setor</button>
        <button class="qa" data-go="academy"><span class="qa-ic"><svg class="ic"><use href="#i-book"/></svg></span>Belajar</button>
        <button class="qa" data-go="support"><span class="qa-ic ink"><svg class="ic"><use href="#i-msg"/></svg></span>Bantuan</button>
      </div>
      <div class="market-head"><h3>Top market</h3><button class="link-label" data-go="watchlist">Watchlist</button></div>
      <div class="market-scroll">
        ${['BBCA', 'GOTO', 'TLKM', 'ANTM', 'BMRI'].map(code => {
          const st = STOCKS[code];
          return `<button class="market-chip" data-stock="${code}"><div class="mc-code">${code}</div><div class="mc-name">${st.name}</div><div class="mc-price">${nf.format(st.price)}</div><div class="mc-chg ${st.chg >= 0 ? 'up' : 'down'}">${pct(st.chg)}</div><div class="spark">${sparkSvg(seriesFor(code, '1D'), st.chg >= 0 ? '#00AF4D' : '#C11F1F', 80, 20)}</div></button>`;
        }).join('')}
      </div>
      <div class="news-strip"><div class="news-thumb"></div><div class="news-body"><span>Untuk pemula</span><b>Kenapa harga saham naik-turun? Ini 3 penyebabnya.</b><small>4 menit baca · hari ini</small></div></div>
      <div class="beginner-tip"><svg class="ic"><use href="#i-info"/></svg> Mode Pemula aktif: alur beli 3 langkah, fee ditampilkan sebelum konfirmasi. Pro Mode tetap ada di profil.</div>`;
  }

  function renderWatchlist() {
    const wrap = $('#watchList');
    if (!wrap) return;
    let list = S.watch;
    if (S.watchFilter !== 'all') list = list.filter(c => STOCKS[c].sector === S.watchFilter);
    wrap.innerHTML = list.length ? list.map(code => {
      const st = STOCKS[code];
      return `<div class="stock-row" data-stock="${code}">
        <span class="sr-logo">${code.slice(0, 2)}</span>
        <span class="sr-name"><b>${code}</b><small>${st.name}</small></span>
        <span class="sr-spark">${sparkSvg(seriesFor(code, '1D'), st.chg >= 0 ? '#00AF4D' : '#C11F1F', 44, 22)}</span>
        <span class="sr-price"><b>${nf.format(st.price)}</b><small class="${st.chg >= 0 ? 'up' : 'down'}">${pct(st.chg)}</small></span>
        <button class="sr-star" data-act="toggleWatch" data-stock="${code}" aria-label="Hapus dari watchlist"><svg class="ic"><use href="#i-star"/></svg></button>
      </div>`;
    }).join('') : `<div class="empty-state"><div class="es-ic"><svg class="ic"><use href="#i-star"/></svg></div><b>Watchlist kosong</b><p>Tambahkan saham untuk dipantau tanpa harus membeli.</p><button class="btn dark" data-sheet="addStock">Tambah saham</button></div>`;
    const explore = $('#exploreList');
    if (explore) {
      const extra = ['ANTM', 'BMRI', 'ASII'].filter(c => !S.watch.includes(c));
      explore.innerHTML = extra.length ? extra.map(code => {
        const st = STOCKS[code];
        return `<div class="stock-row" data-stock="${code}">
          <span class="sr-logo">${code.slice(0, 2)}</span>
          <span class="sr-name"><b>${code}</b><small>${st.name}</small></span>
          <span class="sr-spark">${sparkSvg(seriesFor(code, '1D'), st.chg >= 0 ? '#00AF4D' : '#C11F1F', 44, 22)}</span>
          <span class="sr-price"><b>${nf.format(st.price)}</b><small class="${st.chg >= 0 ? 'up' : 'down'}">${pct(st.chg)}</small></span>
          <button class="sr-star" data-add="${code}" aria-label="Tambah ke watchlist"><svg class="ic"><use href="#i-plus"/></svg></button>
        </div>`;
      }).join('') : '<p class="micro" style="margin:0">Semua saham demo sudah ada di watchlist.</p>';
    }
  }

  function renderStock() {
    const st = STOCKS[S.stock];
    const body = $('#stockBody');
    if (!body) return;
    const data = seriesFor(S.stock, S.tf);
    const star = S.watch.includes(S.stock);
    $('#stockStar').style.color = star ? 'var(--amber)' : '';
    $('#stockStar').querySelector('use').setAttribute('href', star ? '#i-star' : '#i-star');
    $('#stockStar').querySelector('svg').style.fill = star ? 'var(--amber)' : 'none';
    const labels = { '1D': ['09:00', '11:00', '13:00', '15:00'], '1W': ['Sen', 'Rab', 'Jum'], '1M': ['Minggu 1', 'Minggu 3', 'Minggu 4'], '1Y': ['Q1', 'Q2', 'Q3', 'Q4'] }[S.tf];
    body.innerHTML = `
      <div class="stock-hero">
        <div class="sh-row"><div><div class="sh-code">${st.code}</div><div class="sh-name">${st.name}</div></div><div class="sh-logo">${st.code.slice(0, 2)}</div></div>
        <div class="sh-price">${rp(st.price)}</div>
        <div class="sh-chg ${st.chg >= 0 ? 'up' : 'down'}"><svg class="ic"><use href="#i-trend"/></svg> ${pct(st.chg)} · ${st.chg >= 0 ? '+' : ''}${nf.format(Math.round(st.price * st.chg / 100))} hari ini</div>
        <div class="sh-meta">Pasar Reguler · harga ilustratif · 1 lot = 100 lembar</div>
      </div>
      <div class="chart-card">
        <div class="chart-toolbar"><div class="tf-group">${['1D', '1W', '1M', '1Y'].map(t => `<button class="tf ${S.tf === t ? 'active' : ''}" data-tf="${t}">${t}</button>`).join('')}</div><span class="tag-soft">${st.chg >= 0 ? 'Tren naik' : 'Tren turun'}</span></div>
        ${areaChart(data, st.chg >= 0 ? '#00AF4D' : '#C11F1F', 330, 150, 'stockchart')}
        <div class="chart-foot"><span>${labels[0]}</span><span>${labels[1]}</span><span>${labels[2]}</span><span>${labels[3]}</span></div>
      </div>
      <div class="stat-grid">
        <div class="stat-cell"><span>Open</span><b>${nf.format(st.price - 120)}</b></div>
        <div class="stat-cell"><span>High</span><b>${nf.format(st.price + 95)}</b></div>
        <div class="stat-cell"><span>Low</span><b>${nf.format(st.price - 160)}</b></div>
        <div class="stat-cell"><span>Volume</span><b>12,4 jt</b></div>
        <div class="stat-cell"><span>Market cap</span><b>1.214 T</b></div>
        <div class="stat-cell"><span>PER</span><b>21,4×</b></div>
      </div>
      <button class="beginner-note" data-sheet="plainStock">
        <span class="bn-ic"><svg class="ic"><use href="#i-info"/></svg></span>
        <span><b>Beli 1 lot = 100 lembar ≈ ${rp(st.price * 100)}</b><small>Fee beli 0,15% ditampilkan sebelum konfirmasi. Tidak ada biaya tersembunyi.</small></span>
      </button>
      <p class="micro">Harga di prototipe ini ilustratif dan tidak boleh dipakai sebagai dasar investasi.</p>
      <div class="sticky-actions">
        <button class="btn ghost" data-act="sellStock">Jual</button>
        <button class="btn primary" data-act="buyStock">Beli ${S.stock}</button>
      </div>`;
  }

  function orderTotals() {
    const st = STOCKS[S.stock];
    const price = st.price;
    const value = S.lots * 100 * price;
    const fee = value * (S.side === 'buy' ? 0.0015 : 0.0025);
    return { price, value, fee, total: S.side === 'buy' ? value + fee : value - fee };
  }

  function renderOrder() {
    const body = $('#orderBody');
    if (!body) return;
    const st = STOCKS[S.stock];
    const t = orderTotals();
    const gates = [];
    if (S.kyc !== 'verified') gates.push({ text: 'Verifikasi akun belum selesai', cta: 'Cek status', go: 'tracker' });
    if (!S.rdn) gates.push({ text: 'RDN KB Bank belum dibuka', cta: 'Buka RDN', go: 'funding' });
    if (S.cash <= 0) gates.push({ text: 'Dana RDN masih kosong', cta: 'Setor dana', go: 'funding' });
    if (S.side === 'sell' && !S.holdings.some(h => h.code === S.stock)) gates.push({ text: `Belum punya ${S.stock} untuk dijual`, cta: 'Beli dulu', go: 'stock' });
    body.innerHTML = `
      ${gates.length ? `<div class="note-card" style="background:#FFF6DE;border:1px solid #F0DCA8;color:#6F571B;margin:0 0 12px"><svg class="ic"><use href="#i-alert"/></svg><span><b>${gates[0].text}</b><br><button class="link-inline" data-go="${gates[0].go}" style="font-size:9px">${gates[0].cta} →</button></span></div>` : ''}
      <div class="order-stock">
        <span class="sr-logo" style="background:#F5F2EB">${st.code.slice(0, 2)}</span>
        <span><b>${st.code} · ${st.name}</b><small>1 lot = 100 lembar · fee ${S.side === 'buy' ? '0,15%' : '0,25%'}</small></span>
        <span class="os-price"><b>${nf.format(st.price)}</b><small class="${st.chg >= 0 ? 'up' : 'down'}">${pct(st.chg)}</small></span>
      </div>
      <div class="segmented order-seg">
        <button class="seg ${S.side === 'buy' ? 'active' : ''}" data-act="orderSide" data-side="buy">Beli</button>
        <button class="seg ${S.side === 'sell' ? 'active' : ''}" data-act="orderSide" data-side="sell">Jual</button>
      </div>
      <div class="order-label">Jumlah lot <span>1 lot = 100 lembar</span></div>
      <div class="lot-stepper">
        <button data-act="lotMinus" aria-label="Kurangi"><svg class="ic"><use href="#i-minus"/></svg></button>
        <div style="text-align:center"><b id="lotVal">${S.lots}</b><small>${nf.format(S.lots * 100)} lembar</small></div>
        <button data-act="lotPlus" aria-label="Tambah"><svg class="ic"><use href="#i-plus"/></svg></button>
      </div>
      <div class="order-label">Harga <span>${S.orderType === 'market' ? 'Market' : 'Limit'}</span></div>
      <div class="price-box"><span>Rp</span>${nf.format(st.price)}</div>
      <div class="summary-box">
        <div class="sum-row"><span>Nilai transaksi</span><span id="sumValue">${rp(t.value)}</span></div>
        <div class="sum-row"><span>Fee ${S.side === 'buy' ? 'beli 0,15%' : 'jual 0,25%'}</span><span id="sumFee">${rp(t.fee)}</span></div>
        <div class="sum-row total"><span>${S.side === 'buy' ? 'Total bayar' : 'Dana diterima'}</span><b id="sumTotal">${rp(t.total)}</b></div>
      </div>
      <div class="fee-note"><svg class="ic"><use href="#i-info"/></svg> Fee dihitung transparan sebelum konfirmasi.</div>
      <div class="order-security"><svg class="ic"><use href="#i-lock"/></svg> Konfirmasi PIN atau biometrik diminta di akhir. Pesanan tidak pernah otomatis.</div>
      <button class="btn ${S.side === 'buy' ? 'primary' : 'dark'}" data-act="placeOrder" id="orderBtn">${S.side === 'buy' ? 'Beli' : 'Jual'} ${S.lots} lot · ${rp(t.total)}</button>`;
  }

  function renderPortfolio() {
    const body = $('#portfolioBody');
    if (!body) return;
    const stockVal = holdingsValue();
    const total = S.cash + stockVal;
    const cost = S.holdings.reduce((a, h) => a + h.lots * 100 * h.avg, 0);
    const pl = stockVal - cost;
    const plPct = cost ? (pl / cost) * 100 : 0;
    body.innerHTML = `
      <div class="pf-total">
        <small>Total aset</small>
        <b>${rp(total)}</b>
        <div class="pf-chg" style="${total === 0 ? 'color:rgba(255,255,255,.5)' : ''}">${total === 0 ? 'Mulai dari setoran pertama' : (pl >= 0 ? '+' : '') + rp(pl) + ' (' + pct(plPct) + ')'}</div>
        <div class="pf-split">
          <div><span>Cash RDN</span><b>${rp(S.cash)}</b></div>
          <div><span>Nilai saham</span><b>${rp(stockVal)}</b></div>
          <div><span>Posisi</span><b>${S.holdings.length}</b></div>
        </div>
      </div>
      <div class="pf-actions">
        <button class="btn primary" data-go="funding">Setor</button>
        <button class="btn ghost" data-sheet="withdraw">Tarik</button>
        <button class="btn ghost" data-sheet="history">Riwayat</button>
      </div>
      <div class="pf-section">
        <div class="pf-section-head"><h3>Saham</h3><span>${S.holdings.length ? 'Harga ilustratif' : ''}</span></div>
        ${S.holdings.length ? `
          <div class="alloc-bar"><i style="width:${total ? Math.max(4, (S.cash / total) * 100) : 0}%;background:var(--green)"></i><i style="width:${total ? (stockVal / total) * 100 : 0}%;background:var(--amber)"></i></div>
          <div class="alloc-legend"><span><i style="background:var(--green)"></i>Cash</span><span><i style="background:var(--amber)"></i>Saham</span></div>
          <div style="margin-top:8px">
          ${S.holdings.map(h => {
            const st = STOCKS[h.code];
            const val = h.lots * 100 * st.price;
            const p = (st.price - h.avg) * h.lots * 100;
            return `<button class="holding" data-stock="${h.code}" style="width:100%;text-align:left"><span class="sr-logo">${h.code.slice(0, 2)}</span><span class="sr-name"><b>${h.code}</b><small>${h.lots} lot · avg ${nf.format(h.avg)}</small></span><span class="h-val"><b>${rp(val)}</b><small class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '+' : ''}${rp(p)}</small></span></button>`;
          }).join('')}
          </div>` : `
          <div class="empty-state">
            <div class="es-ic"><svg class="ic"><use href="#i-chart"/></svg></div>
            <b>Belum ada saham</b>
            <p>Mulai dari 1 lot. Kamu bisa belajar dulu lewat paper trading sebelum memakai uang sungguhan.</p>
            <button class="btn dark" data-go="stock">Mulai dari 1 lot</button>
          </div>`}
      </div>
      <div class="pf-section">
        <div class="pf-section-head"><h3>Transaksi terakhir</h3><span>Hari ini</span></div>
        ${S.tradeInfo ? `<div class="holding"><span class="sr-logo" style="background:${S.tradeInfo.side === 'buy' ? '#E6F7EE' : '#FCECEC'};color:${S.tradeInfo.side === 'buy' ? '#087A39' : '#C11F1F'}">${S.tradeInfo.side === 'buy' ? 'B' : 'S'}</span><span class="sr-name"><b>${S.tradeInfo.side === 'buy' ? 'Beli' : 'Jual'} ${S.tradeInfo.code}</b><small>${S.tradeInfo.lots} lot · ${S.tradeInfo.time}</small></span><span class="h-val"><b>${rp(S.tradeInfo.total)}</b><small class="up">Berhasil</small></span></div>` : `<p class="micro" style="margin-top:0">Belum ada transaksi. Setelah trade pertama, riwayat muncul di sini.</p>`}
      </div>
      <p class="note-card" style="margin-top:14px"><svg class="ic"><use href="#i-shield"/></svg> Nilai aset dan P/L di prototipe ini ilustratif. Data pasar bukan real-time.</p>`;
  }

  /* ---------------- Tracker ---------------- */
  function renderTracker() {
    const tl = $('#timeline');
    if (!tl) return;
    const verified = S.kyc === 'verified';
    const review = S.kyc === 'review';
    const steps = [
      { key: 'data', label: 'Data diterima', desc: 'Data pribadi & e-KTP tersimpan aman.', state: S.kyc !== 'new' ? 'done' : 'active', time: S.kyc !== 'new' ? 'Hari ini' : '', chip: S.kyc !== 'new' ? 'Lengkap' : 'Menunggu' },
      { key: 'verify', label: 'Verifikasi', desc: review ? 'Dukcapil, liveness, dan screening selesai. Keputusan otomatis diproses.' : verified ? 'Lolos otomatis — risiko rendah. Median siap trading < 1 hari.' : 'Belum dimulai.', state: verified ? 'done' : review ? 'active' : 'pending', time: verified ? '48 detik' : review ? '≤ 4 jam' : '', chip: verified ? 'Disetujui' : review ? 'Diproses otomatis' : 'Menunggu' },
      { key: 'rdn', label: 'RDN KB Bank', desc: S.rdn ? 'RDN aktif dan siap menerima setoran.' : verified ? 'Buka RDN dalam alur yang sama — tanpa keluar aplikasi.' : 'Terbuka setelah verifikasi.', state: S.rdn ? 'done' : verified ? 'active' : 'pending', time: S.rdn ? 'Aktif' : '', chip: S.rdn ? 'Siap' : verified ? 'Berikutnya' : 'Terkunci' },
      { key: 'trade', label: 'Siap trading', desc: S.traded ? 'Trade pertama selesai. Kamu bisa lanjut kapan saja.' : S.rdn ? 'Dana siap. Mulai dari 1 lot.' : 'Setelah RDN punya dana.', state: S.traded ? 'done' : S.rdn ? 'active' : 'pending', time: S.traded ? 'Selesai' : '', chip: S.traded ? 'Aktif' : S.rdn ? 'Siap' : 'Terkunci' }
    ];
    tl.innerHTML = steps.map((s, i) => `
      <div class="tstep ${s.state}">
        <div class="ts-node">${s.state === 'done' ? '✓' : i + 1}</div>
        <div class="ts-body">
          <div class="ts-top"><b>${s.label}</b><span class="ts-time">${s.time}</span></div>
          <p>${s.desc}</p>
          <span class="ts-chip">${s.chip}</span>
        </div>
      </div>`).join('');

    const badge = $('#trackerBadge');
    badge.textContent = S.kyc === 'verified' ? 'Siap dipakai' : review ? 'Dalam peninjauan' : 'Belum dimulai';
    badge.className = 'status-pill ' + (S.kyc === 'verified' ? 'green' : review ? '' : 'grey');

    const cta = $('#trackerCta');
    if (S.kyc === 'new') cta.innerHTML = `<button class="btn primary" data-go="reg1">Mulai daftar</button>`;
    else if (review) cta.innerHTML = `<button class="btn primary" data-go="academy">Belajar sambil menunggu</button><button class="btn ghost" data-act="approveKyc">Setujui sekarang (demo)</button>`;
    else if (!S.rdn) cta.innerHTML = `<button class="btn primary" data-go="funding">Buka RDN dalam 1 alur</button>`;
    else if (!S.traded) cta.innerHTML = `<button class="btn primary" data-go="stock">Mulai trade pertama</button>`;
    else cta.innerHTML = `<button class="btn primary" data-go="portfolio">Lihat portfolio</button>`;
  }

  /* ---------------- Academy ---------------- */
  function renderAcademy() {
    const list = $('#moduleList');
    if (!list) return;
    const done = completeModules();
    const steps = missionSteps();
    const mDone = steps.filter(s => s.done).length;
    $('#moduleDoneCount').textContent = done;
    $('#missionBar').style.width = (mDone / 4) * 100 + '%';
    $('#missionText').textContent = `${mDone} dari 4 langkah selesai`;
    $('#missionReward').textContent = S.missionClaimed ? 'Reward diklaim' : S.traded && done >= 1 ? 'Reward siap diklaim' : 'Reward Rp25rb';
    list.innerHTML = MODULES.map(m => {
      const isDone = !!S.modules[m.id];
      return `<button class="module" data-sheet="module" data-module="${m.id}">
        <span class="m-ic ${isDone ? 'done' : ''}">${isDone ? '<svg class="ic"><use href="#i-check"/></svg>' : `<svg class="ic"><use href="#${m.icon}"/></svg>`}</span>
        <span class="m-body"><b>${m.title}</b><small>${m.lessons.length} pelajaran · ${m.min} menit</small></span>
        <span class="m-right"><span class="m-min">${isDone ? 'Selesai' : m.min + ' mnt'}</span>${isDone ? '<span class="m-check">✓</span>' : ''}</span>
      </button>`;
    }).join('');

    let banner = $('#academyBanner');
    if (S.kyc === 'review') {
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'academyBanner';
        banner.className = 'note-card';
        banner.style.cssText = 'background:#FFF6DE;border:1px solid #F0DCA8;color:#6F571B;margin:0 0 12px;border-radius:11px';
        banner.innerHTML = '<svg class="ic"><use href="#i-clock"/></svg><span><b>Verifikasi masih berjalan.</b><br>Ini waktu terbaik untuk belajar — kami beri tahu begitu akun siap.</span>';
        const body = $('[data-screen="academy"] .scroll-body');
        if (body && body.firstElementChild) body.insertBefore(banner, body.firstElementChild);
      }
    } else if (banner) banner.remove();
  }

  /* ---------------- Funding ---------------- */
  const BANK_ACCOUNTS = {
    'KB Bank': { rdn: '8800 1234 5678 9012', va: '8810 0823 4567 8901' },
    'BCA': { rdn: '8800 1234 5678 9012', va: '3901 0823 4567 8902' },
    'Permata': { rdn: '8800 1234 5678 9012', va: '8810 0823 4567 8903' }
  };

  function renderFunding() {
    $$('#bankList .bank-opt').forEach(b => b.classList.toggle('selected', b.dataset.bank === S.bank));
    const acc = BANK_ACCOUNTS[S.bank];
    $('#rdnNumber').textContent = acc.rdn;
    $('#vaNumber').textContent = acc.va;
    $('#rdnPanel').classList.toggle('hidden', !S.rdn);
    const btn = $('#openRdnBtn');
    if (S.rdn) {
      btn.textContent = 'RDN aktif · siap menerima setoran';
      btn.classList.add('ghost');
      btn.classList.remove('primary');
    } else {
      btn.textContent = 'Buka RDN dalam 1 alur';
      btn.classList.add('primary');
      btn.classList.remove('ghost');
    }
    $('#inpAmount').value = nf.format(S.amount);
    $$('#amountChips .amount-chip').forEach(c => c.classList.toggle('selected', parseInt(c.dataset.amount, 10) === S.amount));
    $('#autoTopup').setAttribute('aria-checked', String(S.autoTopup));
  }

  function setupDeposit(amount) {
    clearTimers();
    $('#depositAmount').textContent = rp(amount);
    $('#depositStatus').textContent = 'Menunggu dana';
    $('#depositTitle').textContent = 'Virtual account aktif';
    $('#depositSub').innerHTML = `Transfer ke VA <b>${BANK_ACCOUNTS[S.bank].va}</b>. Dana akan masuk otomatis.`;
    $('#depositRing').classList.remove('done');
    $('#drFg').style.strokeDashoffset = '326.7';
    $('#depositActions').innerHTML = '';
    const steps = $$('#depositSteps .dstep');
    steps.forEach((s, i) => {
      s.classList.remove('done', 'active');
      if (i === 0) s.classList.add('done');
      if (i === 1) s.classList.add('active');
    });
    $('#depositLive').classList.remove('hidden');
    S.depositAmount = amount;

    later(() => {
      if (current !== 'deposit') return;
      const st = $$('#depositSteps .dstep');
      st[1].classList.remove('active'); st[1].classList.add('done');
      st[2].classList.add('active');
      $('#drFg').style.strokeDashoffset = '130.7';
    }, 1300);

    later(() => {
      S.cash += amount;
      S.deposited += amount;
      const st = $$('#depositSteps .dstep');
      st.forEach(s => { s.classList.remove('active'); s.classList.add('done'); });
      $('#depositRing').classList.add('done');
      $('#drFg').style.strokeDashoffset = '0';
      $('#depositStatus').textContent = 'Dana diterima';
      $('#depositTitle').textContent = 'Dana sudah masuk.';
      $('#depositSub').innerHTML = `Saldo RDN kamu ${rp(S.deposited)}. Saatnya mulai dari 1 lot — setiap pembelian tetap lewat konfirmasi.`;
      $('#depositLive').classList.add('hidden');
      $('#depositActions').innerHTML = `<button class="btn primary" data-go="stock">Mulai trade pertama</button><button class="btn ghost" data-go="home">Kembali ke Home</button>`;
      updateRail();
      toast('Dana masuk otomatis · tanpa screenshot ke admin');
    }, 2900);
  }

  /* ---------------- Verify flow ---------------- */
  function startVerify() {
    clearTimers();
    S.kyc = 'review';
    const title = $('#verifyTitle'), sub = $('#verifySub'), note = $('#verifyNote'), actions = $('#verifyActions');
    if (!title) return;
    title.textContent = 'Memeriksa datamu…';
    sub.textContent = 'Semua pengecekan berjalan real-time. Tanpa antrean manual.';
    note.textContent = 'Risiko rendah & data lengkap → keputusan otomatis. Kasus bertanda masuk analis dengan SLA ≤ 4 jam kerja.';
    actions.innerHTML = '';
    $('#verifyBar').style.width = '0%';
    const rows = $$('#verifyChecks .vcheck');
    rows.forEach((r, i) => {
      r.className = 'vcheck';
      r.querySelector('em').textContent = 'Menunggu';
    });
    rows.forEach((r, i) => {
      later(() => {
        r.classList.add('running');
        r.querySelector('em').textContent = 'Memeriksa…';
      }, 420 + i * 720);
      later(() => {
        r.classList.remove('running');
        r.classList.add('done');
        r.querySelector('em').textContent = 'Selesai';
        $('#verifyBar').style.width = ((i + 1) / rows.length) * 100 + '%';
      }, 420 + i * 720 + 560);
    });
    const doneAt = 420 + rows.length * 720 + 300;
    later(() => {
      title.textContent = 'Data kamu lolos pengecekan.';
      sub.textContent = 'Risiko rendah. Keputusan otomatis diproses dalam hitungan detik.';
      actions.innerHTML = `
        <div class="status-line"><span class="live-dot"></span> Auto-approve dalam <b><span id="autoLeft">9</span> detik</b></div>
        <button class="btn primary" data-go="academy">Belajar sambil menunggu <svg class="ic"><use href="#i-arrow"/></svg></button>
        <button class="btn ghost" data-act="approveKyc">Setujui sekarang (demo)</button>`;
      let left = 9;
      const t = setInterval(() => {
        left -= 1;
        const el = $('#autoLeft');
        if (el) el.textContent = left;
        if (left <= 0) { clearInterval(t); approveKyc(true); }
      }, 1000);
      timers.push(t);
    }, doneAt);
    updateRail();
  }

  function approveKyc(auto = false) {
    if (S.kyc === 'verified') return;
    S.kyc = 'verified';
    clearTimers();
    const title = $('#verifyTitle'), sub = $('#verifySub'), note = $('#verifyNote'), actions = $('#verifyActions');
    if (title) {
      title.textContent = 'Akun terverifikasi.';
      sub.textContent = 'KYC lengkap, keputusan otomatis. Siap dilanjutkan ke RDN KB Bank.';
      $('#verifyBar').style.width = '100%';
      $$('#verifyChecks .vcheck').forEach(r => {
        r.classList.remove('running');
        r.classList.add('done');
        r.querySelector('em').textContent = 'Selesai';
      });
      note.innerHTML = '<b>Terima kasih.</b> Semua langkah CDD tetap dijalankan — hanya urutan dan otomatisasinya yang berubah.';
      actions.innerHTML = `
        <button class="btn primary" data-go="funding">Buka RDN dalam 1 alur <svg class="ic"><use href="#i-arrow"/></svg></button>
        <button class="btn ghost" data-go="academy">Belajar dulu</button>`;
    }
    updateRail();
    if (current === 'tracker') renderTracker();
    if (current === 'academy') renderAcademy();
    toast(auto ? 'Verifikasi disetujui otomatis · 48 detik' : 'Verifikasi disetujui (demo)');
  }

  /* ---------------- Order & success ---------------- */
  function canBuy(total) {
    if (S.kyc !== 'verified') { toast('Selesaikan verifikasi dulu'); go('tracker'); return false; }
    if (!S.rdn) { toast('Buka RDN dan setor dana dulu'); go('funding'); return false; }
    if (S.cash < total) { openSheet('insufficient', { total }); return false; }
    return true;
  }

  function executeTrade() {
    const t = orderTotals();
    const st = STOCKS[S.stock];
    if (S.side === 'buy' && !canBuy(t.total)) return;
    if (S.side === 'sell') {
      const h = S.holdings.find(x => x.code === S.stock);
      if (!h || h.lots < S.lots) { toast('Jumlah lot melebihi kepemilikan'); return; }
      h.lots -= S.lots;
      if (h.lots === 0) S.holdings = S.holdings.filter(x => x.code !== S.stock);
      S.cash += t.total;
    } else {
      S.cash -= t.total;
      const h = S.holdings.find(x => x.code === S.stock);
      if (h) { h.lots += S.lots; h.avg = (h.avg + st.price) / 2; }
      else S.holdings.push({ code: S.stock, lots: S.lots, avg: st.price });
    }
    S.traded = true;
    S.tradeInfo = { code: S.stock, name: st.name, lots: S.lots, price: st.price, value: t.value, fee: t.fee, total: t.total, side: S.side, time: '09:41 WIB' };
    updateRail();
    go('success');
    renderSuccess();
    confetti();
  }

  function renderSuccess() {
    const t = S.tradeInfo;
    if (!t) return;
    const buy = t.side === 'buy';
    $('#successTitle').textContent = buy ? 'Trade pertama berhasil.' : 'Penjualan berhasil.';
    $('#successSub').textContent = `${t.lots} lot ${t.code} ${buy ? 'sudah masuk ke portfolio' : 'sudah terjual'} kamu.`;
    $('#successCard').innerHTML = `
      <div class="sc-row"><span>Saham</span><b>${t.code} · ${t.name}</b></div>
      <div class="sc-row"><span>Jumlah</span><b>${t.lots} lot · ${nf.format(t.lots * 100)} lembar</b></div>
      <div class="sc-row"><span>Harga</span><b>${rp(t.price)}</b></div>
      <div class="sc-row"><span>Fee ${buy ? 'beli 0,15%' : 'jual 0,25%'}</span><b>${rp(t.fee)}</b></div>
      <div class="sc-row total"><span>${buy ? 'Total bayar' : 'Dana diterima'}</span><b>${rp(t.total)}</b></div>`;
    const rc = $('#reviewCard');
    rc.classList.remove('thanks');
    rc.innerHTML = `<b>Momen sukses — tanpa insentif.</b><p>Bantu investor muda lain dengan menilai KB ARA?</p><div class="stars" id="reviewStars">${[1, 2, 3, 4, 5].map(i => `<button data-star="${i}" aria-label="${i} bintang">★</button>`).join('')}</div><small>Prompt muncul setelah aksi sukses, sesuai kebijakan Play Store.</small>`;
    const mc = $('#missionClaim');
    if (completeModules() >= 1 && !S.missionClaimed) {
      mc.innerHTML = `<button class="claim" data-act="claimReward"><svg class="ic"><use href="#i-gift"/></svg><span><b>Misi kampus selesai</b><small>Modul + trade pertama terverifikasi</small></span><em>Klaim Rp25rb</em></button>`;
    } else if (S.missionClaimed) {
      mc.innerHTML = `<div class="note-card" style="margin:0"><svg class="ic"><use href="#i-check"/></svg> Voucher fee Rp25.000 sudah masuk. Cek di Riwayat.</div>`;
    } else {
      mc.innerHTML = `<button class="claim" data-go="academy" style="background:#fff;color:#131313;border:1px solid #F0E9D9"><svg class="ic" style="color:#8A6409"><use href="#i-book"/></svg><span><b>Selesaikan 1 modul untuk reward</b><small>Misi kampus · voucher fee Rp25.000</small></span><em style="color:#8A6409">Buka</em></button>`;
    }
  }

  function confetti() {
    const box = $('#confetti');
    if (!box) return;
    box.innerHTML = '';
    const colors = ['#FCB017', '#00AF4D', '#131313', '#FFD166', '#8BD3A8'];
    for (let i = 0; i < 34; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      p.style.animationDelay = Math.random() * 0.4 + 's';
      p.style.transform = `rotate(${Math.random() * 180}deg)`;
      p.style.width = 4 + Math.random() * 5 + 'px';
      p.style.height = 8 + Math.random() * 8 + 'px';
      box.appendChild(p);
    }
    setTimeout(() => { box.innerHTML = ''; }, 3200);
  }

  /* ---------------- Support ---------------- */
  function renderSupport() {
    const st = $('#supportStatus');
    if (!st) return;
    st.textContent = S.kyc === 'verified' ? 'Akun aktif' : S.kyc === 'review' ? 'Dalam verifikasi' : 'Belum terdaftar';
    st.className = 'status-pill ' + (S.kyc === 'verified' ? 'green' : '');
    $('#supportLive').textContent = S.kyc === 'verified'
      ? `Verifikasi selesai. RDN ${S.rdn ? 'aktif' : 'belum dibuka'} · dana ${S.deposited > 0 ? rp(S.deposited) : 'Rp0'}.`
      : S.kyc === 'review'
        ? 'Verifikasi sedang diproses otomatis. Estimasi keputusan < 4 jam kerja untuk kasus bertanda.'
        : 'Belum ada pengajuan. Mulai dari Daftar untuk membuka rekening efek.';
  }

  function chatReply(msg) {
    const m = msg.toLowerCase();
    if (m.includes('status') || m.includes('verifikasi')) {
      return S.kyc === 'verified'
        ? `Verifikasimu sudah selesai ✅. ${S.rdn ? 'RDN aktif' : 'Langkah berikutnya: buka RDN dalam 1 alur'} — kamu bisa cek di Status akun.`
        : S.kyc === 'review'
          ? 'Verifikasimu sedang diproses otomatis. Risiko rendah biasanya selesai < 1 menit; kasus bertanda maksimal 4 jam kerja. Sambil menunggu, coba Academy ya.'
          : 'Kamu belum memulai pendaftaran. Klik Daftar untuk memulai — hanya ±5 menit.';
    }
    if (m.includes('setoran') || m.includes('dana') || m.includes('masuk')) {
      return S.rdn
        ? `Setoran lewat virtual account direkonsiliasi otomatis. Saldo saat ini ${rp(S.deposited)}. Tidak perlu kirim screenshot ke admin.`
        : 'RDN belum dibuka. Buka RDN KB Bank dulu dalam 1 alur, lalu setor lewat VA — dana masuk otomatis.';
    }
    if (m.includes('lupa') || m.includes('pin')) {
      return 'Untuk reset PIN, buka Profil → Ubah PIN, atau gunakan biometrik di halaman login. Tim ARA Care bisa bantu kalau terkunci.';
    }
    return 'Terima kasih! Pesanmu masuk ke tiket #ARA-2601. Tim ARA Care membalas ≤ 4 jam kerja dan statusnya bisa kamu pantau di sini.';
  }

  /* ---------------- Sheets ---------------- */
  function openSheet(kind, data = {}) {
    const c = $('#sheetContent');
    let html = '';
    if (kind === 'profile') {
      const campus = S.campus ? `Kode kampus ${S.campus}` : 'Tanpa kode kampus';
      html = `
        <div class="sheet-profile"><img src="assets/avatar.png" alt=""><div><b>${S.name}</b><small>Kode nasabah ARA-2026-0891 · ${campus}</small></div></div>
        <div class="sheet-fieldset">
          <div class="row-t"><b>Mode aplikasi</b><span class="tag-soft">${S.mode === 'beginner' ? 'Pemula' : 'Pro'}</span></div>
          <div class="segmented sheet-seg">
            <button class="seg ${S.mode === 'beginner' ? 'active' : ''}" data-act="setMode" data-mode="beginner">Pemula</button>
            <button class="seg ${S.mode === 'pro' ? 'active' : ''}" data-act="setMode" data-mode="pro">Pro</button>
          </div>
          <small>Pemula: bahasa awam, 3 langkah beli. Pro: order book, screener, watchlist penuh.</small>
        </div>
        <div class="sheet-list">
          <button class="sheet-row" data-act="demoBio"><span class="s-ic"><svg class="ic"><use href="#i-switch"/></svg></span><span><b>Simulasikan pindah aplikasi</b><small>Uji sesi aman tanpa logout paksa</small></span><svg class="ic"><use href="#i-right"/></svg></button>
          <button class="sheet-row" data-act="toggleBio"><span class="s-ic"><svg class="ic"><use href="#i-finger"/></svg></span><span><b>Smart Login biometrik</b><small>${S.bio ? 'Aktif · sidik jari / wajah' : 'Nonaktif · PIN diminta'}</small></span><span class="val">${S.bio ? 'ON' : 'OFF'}</span></button>
          <button class="sheet-row" data-go="tracker"><span class="s-ic"><svg class="ic"><use href="#i-shield"/></svg></span><span><b>Status akun</b><small>Verifikasi · RDN · siap trading</small></span><svg class="ic"><use href="#i-right"/></svg></button>
          <button class="sheet-row" data-sheet="trusted"><span class="s-ic"><svg class="ic"><use href="#i-lock"/></svg></span><span><b>Perangkat terhubung</b><small>Kelola sesi aktif</small></span><svg class="ic"><use href="#i-right"/></svg></button>
          <button class="sheet-row" data-go="support"><span class="s-ic"><svg class="ic"><use href="#i-msg"/></svg></span><span><b>Bantuan &amp; dukungan</b><small>Chat, tiket, dan status</small></span><svg class="ic"><use href="#i-right"/></svg></button>
        </div>
        <button class="btn ghost" data-act="logout" style="color:#C11F1F">Keluar</button>
        <button class="link-btn" data-act="reset" style="display:flex;margin:10px auto 0">Ulangi seluruh demo</button>`;
    } else if (kind === 'notif') {
      const items = [];
      if (S.kyc === 'verified') items.push(['i-check', 'Verifikasi selesai', 'Akun siap. Lanjut buka RDN.', 'tracker']);
      else if (S.kyc === 'review') items.push(['i-clock', 'Verifikasi diproses', 'Keputusan otomatis diproses.', 'tracker']);
      if (S.deposited > 0) items.push(['i-wallet', 'Dana diterima', `${rp(S.deposited)} masuk ke RDN secara otomatis.`, 'portfolio']);
      if (S.traded) items.push(['i-gift', 'Trade pertama berhasil', 'Review prompt tersedia di momen sukses.', 'portfolio']);
      items.push(['i-book', 'Modul baru untukmu', 'Cara baca laporan keuangan · 12 menit.', 'academy']);
      html = `<h3>Notifikasi</h3><p class="sheet-sub">Update akun &amp; aktivitas terbaru.</p><div class="sheet-list">${items.map(i => `<button class="sheet-row" data-go="${i[3]}"><span class="s-ic"><svg class="ic"><use href="#${i[0]}"/></svg></span><span><b>${i[1]}</b><small>${i[2]}</small></span><svg class="ic"><use href="#i-right"/></svg></button>`).join('')}</div>`;
    } else if (kind === 'addStock') {
      const avail = Object.keys(STOCKS).filter(c => !S.watch.includes(c));
      html = `<h3>Tambah saham</h3><p class="sheet-sub">Cari kode atau nama saham untuk dipantau.</p>
        <label class="field"><input id="stockSearch" type="text" placeholder="Cari, mis. BBRI atau Bank…" autocomplete="off"></label>
        <div class="sheet-list" id="addStockList">${avail.length ? avail.map(c => { const st = STOCKS[c]; return `<button class="sheet-row" data-add="${c}"><span class="s-ic">${c.slice(0, 2)}</span><span><b>${c} · ${st.name}</b><small>${nf.format(st.price)} · ${pct(st.chg)}</small></span><span class="val" style="color:var(--green)">+ Tambah</span></button>`; }).join('') : '<p class="micro">Semua saham demo sudah ada di watchlist.</p>'}</div>`;
    } else if (kind === 'module') {
      const m = MODULES.find(x => x.id === data.id) || MODULES[0];
      const done = !!S.modules[m.id];
      html = `<div class="module-sheet-hero"><svg class="ic"><use href="#${m.icon}"/></svg><span>${m.min} menit · ${done ? 'selesai' : 'modul'}</span></div>
        <h3>${m.title}</h3><p class="sheet-sub">Dibuat singkat supaya bisa diselesaikan di sela antrean verifikasi.</p>
        <div class="lesson-list">${m.lessons.map((l, i) => `<div class="lesson"><i>${i + 1}</i><span>${l}</span></div>`).join('')}</div>
        <button class="btn ${done ? 'ghost' : 'primary'}" data-act="completeModule" data-module="${m.id}">${done ? 'Modul sudah selesai' : 'Tandai selesai'}</button>
        <p class="micro">Progres modul menggerakkan misi kampus dan reward voucher fee.</p>`;
    } else if (kind === 'paperTrade') {
      const st = STOCKS[S.stock];
      html = `<h3>Paper trading</h3><p class="sheet-sub">Latihan dengan dana virtual Rp10.000.000. Tidak ada uang sungguhan yang bergerak.</p>
        <div class="order-stock"><span class="sr-logo">${st.code.slice(0, 2)}</span><span><b>${st.code} · ${st.name}</b><small>1 lot · ${nf.format(st.price)}</small></span><span class="os-price"><b>${nf.format(st.price)}</b><small>${pct(st.chg)}</small></span></div>
        <div class="summary-box"><div class="sum-row"><span>Jumlah</span><span>1 lot (100 lembar)</span></div><div class="sum-row"><span>Fee virtual 0,15%</span><span>${rp(st.price * 100 * 0.0015)}</span></div><div class="sum-row total"><span>Total virtual</span><b>${rp(st.price * 100 * 1.0015)}</b></div></div>
        <button class="btn dark" data-act="paperConfirm">Beli 1 lot (virtual)</button>
        <p class="micro">Selesai simulasi, misi kampus bertambah. Tidak memengaruhi portfolio nyata.</p>`;
    } else if (kind === 'withdraw') {
      html = `<h3>Tarik dana</h3><p class="sheet-sub">Dana tersedia ${rp(S.cash)}. Penarikan ke rekening bank terdaftar.</p>
        <label class="field"><span>Jumlah penarikan</span><input id="wdAmount" type="text" value="${nf.format(Math.min(S.cash, 500000))}" inputmode="numeric"></label>
        <div class="quick-chips" style="padding:8px 0 0">${[100000, 500000, 1000000].map(v => `<button data-wd="${v}">${rp(v)}</button>`).join('')}</div>
        <button class="btn primary" data-act="wdConfirm">Ajukan penarikan</button>
        <p class="micro">Fast transfer maks. pukul 11.00 WIB hari bursa. Saldo minimum RDN Rp50.000.</p>`;
    } else if (kind === 'history') {
      html = `<h3>Riwayat</h3><p class="sheet-sub">Transaksi dan aktivitas akunmu.</p><div class="sheet-list">
        ${S.deposited > 0 ? `<div class="sheet-row"><span class="s-ic"><svg class="ic"><use href="#i-wallet"/></svg></span><span><b>Setoran RDN</b><small>Hari ini · VA ${BANK_ACCOUNTS[S.bank].va}</small></span><span class="val" style="color:var(--green)">+${rp(S.deposited)}</span></div>` : ''}
        ${S.tradeInfo ? `<div class="sheet-row"><span class="s-ic"><svg class="ic"><use href="#i-order"/></svg></span><span><b>${S.tradeInfo.side === 'buy' ? 'Beli' : 'Jual'} ${S.tradeInfo.code}</b><small>${S.tradeInfo.lots} lot · ${S.tradeInfo.time}</small></span><span class="val">${rp(S.tradeInfo.total)}</span></div>` : ''}
        ${S.missionClaimed ? `<div class="sheet-row"><span class="s-ic"><svg class="ic"><use href="#i-gift"/></svg></span><span><b>Voucher fee</b><small>Misi kampus · Telkom University</small></span><span class="val" style="color:var(--green)">Rp25.000</span></div>` : ''}
        ${S.deposited === 0 && !S.tradeInfo ? '<p class="micro">Belum ada transaksi. Setelah setoran pertama, riwayat muncul di sini.</p>' : ''}
      </div>`;
    } else if (kind === 'insufficient') {
      html = `<h3>Dana belum cukup</h3><p class="sheet-sub">Total kebutuhan ${rp(data.total || 0)}, dana tersedia ${rp(S.cash)}. Setor dulu lewat VA otomatis, tanpa minimum.</p>
        <button class="btn primary" data-go="funding">Setor dana</button><button class="btn ghost" data-act="closeSheet">Nanti saja</button>`;
    } else if (kind === 'plainStock') {
      const st = STOCKS[S.stock];
      html = `<h3>Sebelum membeli ${st.code}</h3><p class="sheet-sub">Penjelasan singkat, tanpa jargon.</p>
        <div class="lesson-list">
          <div class="lesson"><i>1</i><span><b>1 lot = 100 lembar.</b> Membeli 1 lot ${st.code} berarti membayar ${rp(st.price * 100)} plus fee 0,15%.</span></div>
          <div class="lesson"><i>2</i><span><b>Harga bisa turun.</b> Saham tidak dijamin naik. Mulai dari nominal yang siap kamu relakan.</span></div>
          <div class="lesson"><i>3</i><span><b>Kamu tetap memegang kendali.</b> Setiap order dikonfirmasi dengan PIN atau biometrik.</span></div>
        </div>
        <button class="btn primary" data-go="order">Lanjut ke order</button>`;
    } else if (kind === 'academyInfo') {
      html = `<h3>Kenapa belajar sambil menunggu?</h3><p class="sheet-sub">KYC di kompetitor memakan 1–5 hari. Di waktu itulah niat pemula paling cepat hilang.</p>
        <div class="lesson-list">
          <div class="lesson"><i>1</i><span>Paper trading langsung aktif setelah data dikirim, tidak menunggu keputusan.</span></div>
          <div class="lesson"><i>2</i><span>Modul 10 menit membangun kepercayaan sebelum uang sungguhan dipakai.</span></div>
          <div class="lesson"><i>3</i><span>Misi kampus menghubungkan kelas offline ke progres yang terukur di aplikasi.</span></div>
        </div>
        <button class="btn dark" data-act="closeSheet">Mengerti</button>`;
    } else if (kind === 'portfolioInfo') {
      html = `<h3>Tentang portfolio</h3><p class="sheet-sub">Ringkasan aset, alokasi, dan posisi terbuka. Angka di prototipe ini ilustratif.</p>
        <div class="lesson-list">
          <div class="lesson"><i>1</i><span>Total aset = cash RDN + nilai saham pada harga terakhir.</span></div>
          <div class="lesson"><i>2</i><span>P/L dihitung dari harga rata-rata pembelian.</span></div>
          <div class="lesson"><i>3</i><span>Setoran dan penarikan tercatat otomatis, tanpa konfirmasi manual admin.</span></div>
        </div>
        <button class="btn dark" data-act="closeSheet">Tutup</button>`;
    } else if (kind === 'trusted') {
      html = `<h3>Perangkat terhubung</h3><p class="sheet-sub">Jika ada perangkat yang tidak dikenali, logout dan reset password.</p>
        <div class="sheet-list">
          <div class="sheet-row"><span class="s-ic"><svg class="ic"><use href="#i-user"/></svg></span><span><b>iPhone 15 · perangkat ini</b><small>Bandung · aktif sekarang</small></span><span class="val" style="color:var(--green)">Aktif</span></div>
          <div class="sheet-row"><span class="s-ic"><svg class="ic"><use href="#i-lock"/></svg></span><span><b>MacBook Pro</b><small>Terakhir aktif 2 hari lalu</small></span><button class="val" data-act="removeDevice" style="color:#C11F1F">Hapus</button></div>
        </div>
        <button class="btn ghost" data-act="closeSheet">Tutup</button>`;
    } else if (kind === 'reksadana' || kind === 'obligasi' || kind === 'kompetisi' || kind === 'screener') {
      const map = {
        reksadana: ['Reksadana', 'Mulai dari Rp10.000. Diversifikasi tanpa harus memilih saham satu per satu.', 'Jelajahi reksadana'],
        obligasi: ['Obligasi ritel', 'Kupon tetap dan risiko lebih rendah. Cocok setelah kamu nyaman dengan volatilitas saham.', 'Lihat jadwal penerbitan'],
        kompetisi: ['KB Kompetisi', 'Saldo virtual, peringkat, dan hadiah. Latihan kompetitif tanpa uang sungguhan.', 'Gabung kompetisi'],
        screener: ['Screener', 'Saring saham berdasarkan PER, dividend yield, dan tren. Fitur ini sempat hilang dan kini kembali lewat feature flag.', 'Terapkan filter']
      };
      const m = map[kind];
      html = `<h3>${m[0]}</h3><p class="sheet-sub">${m[1]}</p>
        <div class="lesson-list"><div class="lesson"><i>✓</i><span>Produk ini tetap tersedia di Pro Mode dan diberi konteks pemula di Beginner Mode.</span></div><div class="lesson"><i>✓</i><span>Rilis lewat staged rollout, jadi fitur lama tidak hilang mendadak.</span></div></div>
        <button class="btn primary" data-act="productToast" data-product="${m[0]}">${m[2]}</button>`;
    } else if (kind === 'notifyInfo') {
      html = `<h3>Notifikasi</h3><p class="sheet-sub">Semua update akun di satu tempat.</p><button class="btn dark" data-act="closeSheet">Tutup</button>`;
    }

    c.innerHTML = html;
    $('#sheetBackdrop').classList.add('open');
    $('#sheet').classList.add('open');
    $('#sheet').setAttribute('aria-hidden', 'false');
    $('#sheet').scrollTop = 0;
    const search = $('#stockSearch');
    if (search) search.focus({ preventScroll: true });
  }

  function closeSheet() {
    $('#sheet').classList.remove('open');
    $('#sheet').setAttribute('aria-hidden', 'true');
    $('#sheetBackdrop').classList.remove('open');
  }

  /* ---------------- PIN / biometric ---------------- */
  function openPin(target) {
    pin = '';
    pinTarget = target;
    updatePinDots();
    $('#pinOverlay').classList.add('open');
    $('#pinOverlay').setAttribute('aria-hidden', 'false');
  }
  function closePin() {
    $('#pinOverlay').classList.remove('open');
    $('#pinOverlay').setAttribute('aria-hidden', 'true');
  }
  function updatePinDots() {
    $$('#pinDots i').forEach((d, i) => d.classList.toggle('on', i < pin.length));
  }
  function pinKey(k) {
    if (k === 'del') { pin = pin.slice(0, -1); updatePinDots(); return; }
    if (k === 'fp') { pinSuccess(); return; }
    if (pin.length >= 6) return;
    pin += k;
    updatePinDots();
    if (pin.length === 6) setTimeout(pinSuccess, 260);
  }
  function pinSuccess() {
    const target = pinTarget;
    closePin();
    if (target === 'login') {
      S.mode = S.loginMode;
      go('home');
      toast(`Selamat datang, ${(S.name || 'Alif').split(' ')[0]}`);
    } else if (target === 'order') {
      executeTrade();
    }
  }

  function openBio(kind = 'switch') {
    if (!S.bio) {
      toast('Smart Login nonaktif — aktifkan dulu di profil');
      openSheet('profile');
      return;
    }
    $('#bioTitle').textContent = kind === 'login' ? 'Masuk dengan biometrik' : 'Selamat datang kembali';
    $('#bioSub').textContent = kind === 'login'
      ? 'Verifikasi sidik jari atau wajah untuk masuk tanpa kata sandi.'
      : 'Kamu pindah aplikasi. Sesi tetap aman — cukup biometrik, tanpa login ulang.';
    $('#bioHint').textContent = 'Ketuk untuk memverifikasi';
    $('#fingerBtn').classList.remove('verifying');
    $('#bioOverlay').dataset.kind = kind;
    $('#bioOverlay').classList.add('open');
    $('#bioOverlay').setAttribute('aria-hidden', 'false');
  }
  function closeBio() {
    $('#bioOverlay').classList.remove('open');
    $('#bioOverlay').setAttribute('aria-hidden', 'true');
  }
  function verifyBio() {
    if ($('#fingerBtn').classList.contains('verifying')) return;
    $('#fingerBtn').classList.add('verifying');
    $('#bioHint').textContent = 'Memverifikasi…';
    later(() => {
      const kind = $('#bioOverlay').dataset.kind;
      $('#fingerBtn').classList.remove('verifying');
      closeBio();
      toast('Sesi pulih · tidak ada logout paksa');
      if (kind === 'login') {
        S.mode = S.loginMode;
        go('home');
      }
    }, 1400);
  }

  /* ---------------- Registration actions ---------------- */
  function reg1Next() {
    const name = $('#inpName').value.trim();
    const phone = $('#inpPhone').value.trim();
    const email = $('#inpEmail').value.trim();
    if (!name || !phone || !email) { toast('Lengkapi nama, HP, dan email dulu', 'i-alert'); return; }
    if (!$('#consent').checked) { toast('Setujui syarat & pemrosesan data', 'i-alert'); return; }
    S.name = name;
    S.campus = $('#inpCampus').value.trim();
    go('reg2');
    $('#ktpName').textContent = name.toUpperCase();
    $('#ktpChecks').classList.add('hidden');
    $('#ktpFrame').classList.remove('scanning');
    const b = $('#ktpBtn');
    b.textContent = 'Ambil foto & baca KTP';
    b.dataset.act = 'scanKtp';
    b.removeAttribute('data-go');
  }

  function runKtpChecks() {
    $('#ktpFrame').classList.add('scanning');
    $('#ktpChecks').classList.remove('hidden');
    $$('#ktpChecks li').forEach(li => { li.classList.remove('ok'); li.querySelector('.cl-ic').className = 'cl-ic spinner'; });
    later(() => {
      $('#ktpFrame').classList.remove('scanning');
      $$('#ktpChecks li').forEach((li, i) => later(() => {
        li.classList.add('ok');
        li.querySelector('.cl-ic').className = 'cl-ic';
      }, i * 380));
    }, 1050);
    later(() => {
      const b = $('#ktpBtn');
      b.textContent = 'Lanjut ke verifikasi wajah';
      delete b.dataset.act;
      b.dataset.go = 'reg3';
      toast('KTP terbaca · NIK cocok Dukcapil');
    }, 2400);
  }

  function runFaceChecks() {
    $('#faceFrame').classList.add('scanning');
    $('#faceHint').textContent = 'Tahan posisi…';
    $('#faceChecks').classList.remove('hidden');
    $$('#faceChecks li').forEach(li => { li.classList.remove('ok'); li.querySelector('.cl-ic').className = 'cl-ic spinner'; });
    later(() => { $('#faceHint').textContent = 'Kedipkan mata…'; }, 600);
    later(() => { $('#faceHint').textContent = 'Tengok sedikit ke kanan…'; }, 1200);
    later(() => {
      $('#faceFrame').classList.remove('scanning');
      $('#faceFrame').classList.add('ok');
      $('#faceHint').textContent = 'Liveness lolos';
      $$('#faceChecks li').forEach((li, i) => later(() => {
        li.classList.add('ok');
        li.querySelector('.cl-ic').className = 'cl-ic';
      }, i * 300));
    }, 1800);
    later(() => {
      const b = $('#faceBtn');
      b.textContent = 'Lanjut ke tanda tangan';
      delete b.dataset.act;
      b.dataset.go = 'reg4';
      toast('Face match 99,2% · liveness lolos');
    }, 2700);
  }

  let signCtx = null, signDrawn = false;
  function initSignCanvas() {
    const canvas = $('#signCanvas');
    if (!canvas) return;
    signCtx = canvas.getContext('2d');
    signCtx.lineWidth = 2.4;
    signCtx.lineCap = 'round';
    signCtx.lineJoin = 'round';
    signCtx.strokeStyle = '#131313';
    let drawing = false;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: (p.clientX - r.left) * canvas.width / r.width, y: (p.clientY - r.top) * canvas.height / r.height };
    };
    const start = (e) => {
      e.preventDefault();
      drawing = true;
      const { x, y } = pos(e);
      signCtx.beginPath(); signCtx.moveTo(x, y);
      $('.sign-wrap').classList.add('drawn');
      signDrawn = true;
    };
    const move = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const { x, y } = pos(e);
      signCtx.lineTo(x, y); signCtx.stroke();
    };
    const end = () => { drawing = false; };
    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);
  }
  function clearSign() {
    const c = $('#signCanvas');
    if (!c) return;
    signCtx.clearRect(0, 0, c.width, c.height);
    signDrawn = false;
    $('.sign-wrap').classList.remove('drawn');
  }
  function demoSign() {
    const c = $('#signCanvas');
    if (!c) return;
    clearSign();
    signCtx.beginPath();
    signCtx.moveTo(80, 170);
    signCtx.bezierCurveTo(130, 80, 180, 190, 230, 120);
    signCtx.bezierCurveTo(270, 70, 300, 170, 360, 110);
    signCtx.bezierCurveTo(400, 80, 430, 150, 500, 120);
    signCtx.stroke();
    signDrawn = true;
    $('.sign-wrap').classList.add('drawn');
    toast('Tanda tangan demo siap');
  }

  /* ---------------- Misc actions ---------------- */
  function toggleWatch(code) {
    if (S.watch.includes(code)) {
      S.watch = S.watch.filter(c => c !== code);
      toast(`${code} dihapus dari watchlist`);
    } else {
      S.watch.push(code);
      toast(`${code} ditambahkan ke watchlist`);
    }
    renderWatchlist();
    if (current === 'stock') renderStock();
    closeSheet();
  }

  function setMode(mode) {
    S.mode = mode;
    if (current === 'home') renderHome();
    openSheet('profile');
    toast(mode === 'beginner' ? 'Mode Pemula aktif' : 'Pro Mode aktif · tools lama tetap');
  }

  function jump(key) {
    if (key === 'verify') {
      if (S.kyc === 'new') {
        S.name = $('#inpName') ? $('#inpName').value.trim() || 'Alif Rasya' : S.name;
        go('verify');
        startVerify();
      } else if (S.kyc === 'review') {
        go('verify');
        startVerify();
      } else go('tracker');
      return;
    }
    if (key === 'funding') {
      if (S.kyc !== 'verified') { S.kyc = 'verified'; toast('Demo: verifikasi disetujui'); }
      go('funding');
      return;
    }
    if (key === 'stock') {
      if (S.kyc !== 'verified') { S.kyc = 'verified'; }
      if (!S.rdn) { S.rdn = true; }
      if (S.cash <= 0) { S.cash += 1000000; S.deposited += 1000000; toast('Demo: RDN + dana Rp1.000.000 disiapkan'); }
      go('stock');
      return;
    }
    if (key === 'home') { go('home'); return; }
    if (key === 'academy') { go('academy'); return; }
    go(key);
  }

  function resetAll() {
    clearTimers();
    clearTimeout(toastTimer);
    S = DEFAULTS();
    pin = '';
    hist = [];
    signDrawn = false;
    closeSheet();
    closePin();
    closeBio();
    $('#toast').classList.remove('show');
    $('#chatLog').innerHTML = '<div class="bubble in">Hai! Aku ARA Care. Ada yang bisa dibantu soal akun atau setoranmu?</div>';
    const sig = $('#signCanvas');
    if (sig && signCtx) { signCtx.clearRect(0, 0, sig.width, sig.height); $('.sign-wrap').classList.remove('drawn'); }
    ['#inpName', '#inpPhone', '#inpEmail', '#inpCampus'].forEach(sel => {
      const el = $(sel);
      if (!el) return;
      el.value = sel === '#inpName' ? 'Alif Rasya' : sel === '#inpPhone' ? '0812 3456 7890' : sel === '#inpEmail' ? 'alif@telkomuniversity.ac.id' : '';
    });
    $('#ktpChecks').classList.add('hidden');
    $('#faceChecks').classList.add('hidden');
    $('#faceFrame').classList.remove('ok', 'scanning');
    $('#campuses')?.classList.add('hidden');
    $('#campusPreview').classList.add('hidden');
    go('splash', { noPush: true, silent: true });
    updateRail();
    later(() => { if (current === 'splash') go('welcome', { noPush: true, silent: true }); }, 1500);
  }

  /* ---------------- Event wiring ---------------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const goEl = t.closest('[data-go]');
    const backEl = t.closest('[data-back]');
    const tabEl = t.closest('[data-tab]');
    const jumpEl = t.closest('[data-jump]');
    const sheetEl = t.closest('[data-sheet]');
    const actEl = t.closest('[data-act]');
    const bankEl = t.closest('[data-bank]');
    const amountEl = t.closest('[data-amount]');
    const filterEl = t.closest('[data-filter]');
    const tfEl = t.closest('[data-tf]');
    const stockEl = t.closest('[data-stock]');
    const starEl = t.closest('[data-star]');
    const keyEl = t.closest('[data-key]');
    const addEl = t.closest('[data-add]');
    const wdEl = t.closest('[data-wd]');
    const segEl = t.closest('[data-seg]');
    const quickEl = t.closest('[data-quick]');

    if (keyEl) { pinKey(keyEl.dataset.key); return; }
    if (starEl) {
      const n = parseInt(starEl.dataset.star, 10);
      S.rated = n;
      $$('#reviewStars button').forEach(b => b.classList.toggle('on', parseInt(b.dataset.star, 10) <= n));
      $('#reviewCard').classList.add('thanks');
      $('#reviewCard').innerHTML = `<b>Terima kasih — ${n} bintang.</b><p>Ulasanmu membantu investor muda lain menemukan pengalaman yang lebih baik.</p><small>Terkirim ke Play Store pada versi nyata. Tanpa insentif dan tanpa filter.</small>`;
      toast('Review dikirim · tanpa insentif');
      return;
    }
    if (actEl) {
      const a = actEl.dataset.act;
      switch (a) {
        case 'closeSheet': closeSheet(); return;
        case 'closePin': closePin(); return;
        case 'closeBio': closeBio(); return;
        case 'pinForgot': closePin(); toast('Demo: reset PIN dikirim lewat email'); return;
        case 'togglePass': { const p = $('#loginPass'); p.type = p.type === 'password' ? 'text' : 'password'; return; }
        case 'doLogin': {
          const u = $('#loginUser').value.trim();
          const pw = $('#loginPass').value.trim();
          if (!u || !pw) { toast('Isi kode nasabah dan kata sandi', 'i-alert'); return; }
          openPin('login');
          return;
        }
        case 'loginFinger': openBio('login'); return;
        case 'reg1Next': reg1Next(); return;
        case 'fillCampus': $('#inpCampus').value = 'TELKOM26'; $('#campusPreview').classList.remove('hidden'); toast('Misi kampus Telkom University aktif'); return;
        case 'scanKtp': {
          if (actEl.textContent.includes('Lanjut')) { go('reg3'); return; }
          if ($('#ktpFrame').classList.contains('scanning')) return;
          runKtpChecks(); return;
        }
        case 'skipKtp': {
          $$('#ktpChecks li').forEach(li => { li.classList.add('ok'); li.querySelector('.cl-ic').className = 'cl-ic'; });
          $('#ktpChecks').classList.remove('hidden');
          const b = $('#ktpBtn'); b.textContent = 'Lanjut ke verifikasi wajah'; delete b.dataset.act; b.dataset.go = 'reg3';
          toast('Data demo dipakai'); return;
        }
        case 'faceScan': {
          if (actEl.textContent.includes('Lanjut')) { go('reg4'); return; }
          if ($('#faceFrame').classList.contains('scanning')) return;
          runFaceChecks(); return;
        }
        case 'skipFace': {
          $('#faceChecks').classList.remove('hidden');
          $$('#faceChecks li').forEach(li => { li.classList.add('ok'); li.querySelector('.cl-ic').className = 'cl-ic'; });
          const b = $('#faceBtn'); b.textContent = 'Lanjut ke tanda tangan'; delete b.dataset.act; b.dataset.go = 'reg4';
          toast('Face match demo lolos'); return;
        }
        case 'clearSign': clearSign(); return;
        case 'demoSign': demoSign(); return;
        case 'submitSign': {
          if (!$('#signConsent').checked) { toast('Setujui syarat pembukaan rekening', 'i-alert'); return; }
          if (!signDrawn) { toast('Tanda tangan dulu, ya', 'i-alert'); return; }
          S.kyc = 'review';
          go('verify');
          startVerify();
          return;
        }
        case 'approveKyc': approveKyc(false); return;
        case 'openRdn': {
          if (S.kyc !== 'verified') { toast('Selesaikan verifikasi dulu — coba Academy sambil menunggu'); go('tracker'); return; }
          if (S.rdn) { toast('RDN sudah aktif · lanjut setor'); return; }
          S.rdn = true;
          renderFunding();
          updateRail();
          toast('RDN KB Bank aktif · VA dibuat otomatis');
          return;
        }
        case 'copyRdn': navigator.clipboard?.writeText(BANK_ACCOUNTS[S.bank].rdn); toast('Nomor RDN disalin'); return;
        case 'copyVa': navigator.clipboard?.writeText(BANK_ACCOUNTS[S.bank].va); toast('Virtual account disalin'); return;
        case 'deposit': {
          const raw = $('#inpAmount').value.replace(/\D/g, '');
          const amt = parseInt(raw || '0', 10);
          if (!S.rdn) { toast('Buka RDN dulu sebelum setor'); return; }
          if (amt < 10000) { toast('Nominal minimum demo Rp10.000', 'i-alert'); return; }
          S.amount = amt;
          go('deposit');
          return;
        }
        case 'paperTrade': openSheet('paperTrade'); return;
        case 'paperConfirm': {
          S.paperTrades += 1;
          closeSheet();
          toast('Order virtual berhasil · misi bertambah');
          if (current === 'academy') renderAcademy();
          return;
        }
        case 'completeModule': {
          const id = actEl.dataset.module;
          if (!S.modules[id]) {
            S.modules[id] = true;
            toast('Modul selesai · progres misi bertambah');
          } else toast('Modul ini sudah selesai');
          if (current === 'academy') renderAcademy();
          closeSheet();
          updateRail();
          return;
        }
        case 'buyStock': S.side = 'buy'; go('order'); return;
        case 'sellStock': S.side = 'sell'; go('order'); return;
        case 'orderSide': S.side = actEl.dataset.side; renderOrder(); return;
        case 'lotMinus': S.lots = Math.max(1, S.lots - 1); renderOrder(); return;
        case 'lotPlus': S.lots = Math.min(999, S.lots + 1); renderOrder(); return;
        case 'placeOrder': {
          const t2 = orderTotals();
          if (S.kyc !== 'verified') { toast('Selesaikan verifikasi dulu'); go('tracker'); return; }
          if (!S.rdn) { toast('Buka RDN & setor dana dulu'); go('funding'); return; }
          if (S.side === 'buy' && S.cash < t2.total) { openSheet('insufficient', { total: t2.total }); return; }
          if (S.side === 'sell') {
            const h = S.holdings.find(x => x.code === S.stock);
            if (!h || h.lots < S.lots) { toast('Lot melebihi kepemilikan', 'i-alert'); return; }
          }
          openSheet('confirmOrder');
          return;
        }
        case 'pinOrder': closeSheet(); later(() => openPin('order'), 220); return;
        case 'toggleWatch': toggleWatch(actEl.dataset.stock); return;
        case 'setMode': setMode(actEl.dataset.mode); return;
        case 'toggleBio': S.bio = !S.bio; openSheet('profile'); toast(S.bio ? 'Smart Login aktif' : 'Smart Login nonaktif'); return;
        case 'demoBio': closeSheet(); later(() => openBio('switch'), 220); return;
        case 'switchBeginner': S.mode = 'beginner'; renderHome(); toast('Mode Pemula aktif'); return;
        case 'logout': closeSheet(); go('welcome'); toast('Kamu sudah keluar (demo)'); return;
        case 'reset': resetAll(); return;
        case 'restart': resetAll(); return;
        case 'claimReward': S.missionClaimed = true; renderSuccess(); toast('Voucher fee Rp25.000 ditambahkan'); return;
        case 'wdConfirm': {
          const amt = parseInt(($('#wdAmount').value || '').replace(/\D/g, ''), 10) || 0;
          if (amt < 50000) { toast('Minimum penarikan Rp50.000', 'i-alert'); return; }
          if (amt > S.cash) { toast('Melebihi dana tersedia', 'i-alert'); return; }
          S.cash -= amt; S.deposited = Math.max(0, S.deposited - amt);
          closeSheet(); renderPortfolio(); updateRail();
          toast('Penarikan diajukan · tanpa proses manual');
          return;
        }
        case 'removeDevice': toast('Perangkat dihapus · verifikasi ulang saat login'); return;
        case 'productToast': closeSheet(); toast(`${actEl.dataset.product} · demo produk`); return;
      }
    }
    if (bankEl) { S.bank = bankEl.dataset.bank; renderFunding(); return; }
    if (amountEl) { S.amount = parseInt(amountEl.dataset.amount, 10); renderFunding(); return; }
    if (wdEl) { $('#wdAmount').value = nf.format(parseInt(wdEl.dataset.wd, 10)); return; }
    if (filterEl) { S.watchFilter = filterEl.dataset.filter; $$('#watchFilter .seg').forEach(b => b.classList.toggle('active', b === filterEl)); renderWatchlist(); return; }
    if (tfEl) { S.tf = tfEl.dataset.tf; renderStock(); return; }
    if (addEl) { const code = addEl.dataset.add; if (!S.watch.includes(code)) S.watch.push(code); closeSheet(); renderWatchlist(); toast(`${code} ditambahkan ke watchlist`); return; }
    if (stockEl) { S.stock = stockEl.dataset.stock; go('stock'); return; }
    if (segEl) {
      $$('.mode-seg .seg').forEach(b => b.classList.toggle('active', b === segEl));
      S.loginMode = segEl.dataset.seg;
      return;
    }
    if (quickEl) {
      $('#chatInput').value = quickEl.dataset.quick;
      sendChat(quickEl.dataset.quick);
      return;
    }
    if (sheetEl) { openSheet(sheetEl.dataset.sheet, { id: sheetEl.dataset.module }); return; }
    if (goEl) { go(goEl.dataset.go); return; }
    if (backEl) { back(); return; }
    if (tabEl) { go(tabEl.dataset.tab); return; }
    if (jumpEl) { jump(jumpEl.dataset.jump); return; }
  });

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('#fingerBtn')) { verifyBio(); return; }
    if (t.closest('#resetTop')) { resetAll(); return; }
    if (t.closest('#sheetBackdrop')) { closeSheet(); return; }
    if (t.closest('#bioOverlay') && t.id === 'bioOverlay') { closeBio(); return; }
    if (t.closest('#pinOverlay') && t.id === 'pinOverlay') { closePin(); return; }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'autoTopup') {
      S.autoTopup = !S.autoTopup;
      e.target.setAttribute('aria-checked', String(S.autoTopup));
      toast(S.autoTopup ? 'Auto top-up gajian aktif (opsional)' : 'Auto top-up dimatikan');
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'stockSearch') {
      const q = e.target.value.toLowerCase();
      const avail = Object.keys(STOCKS).filter(c => !S.watch.includes(c) && (c.toLowerCase().includes(q) || STOCKS[c].name.toLowerCase().includes(q)));
      $('#addStockList').innerHTML = avail.length ? avail.map(c => {
        const st = STOCKS[c];
        return `<button class="sheet-row" data-add="${c}"><span class="s-ic">${c.slice(0, 2)}</span><span><b>${c} · ${st.name}</b><small>${nf.format(st.price)} · ${pct(st.chg)}</small></span><span class="val" style="color:var(--green)">+ Tambah</span></button>`;
      }).join('') : '<p class="micro">Tidak ada hasil. Coba kode lain.</p>';
    }
    if (e.target.id === 'inpAmount') {
      const digits = e.target.value.replace(/\D/g, '');
      S.amount = parseInt(digits || '0', 10);
      e.target.value = digits ? nf.format(S.amount) : '';
      $$('#amountChips .amount-chip').forEach(c => c.classList.toggle('selected', parseInt(c.dataset.amount, 10) === S.amount));
    }
  });

  /* auto topup is a button; handle click */
  document.addEventListener('click', (e) => {
    if (e.target.closest('#autoTopup')) {
      S.autoTopup = !S.autoTopup;
      $('#autoTopup').setAttribute('aria-checked', String(S.autoTopup));
      toast(S.autoTopup ? 'Auto top-up gajian aktif (opsional)' : 'Auto top-up dimatikan');
    }
  });

  /* chat */
  function addBubble(text, out) {
    const log = $('#chatLog');
    const b = document.createElement('div');
    b.className = 'bubble ' + (out ? 'out' : 'in');
    b.textContent = text;
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  }
  function sendChat(text) {
    if (!text.trim()) return;
    addBubble(text.trim(), true);
    $('#chatInput').value = '';
    const typing = addBubble('ARA Care sedang mengetik…', false);
    typing.classList.add('typing');
    later(() => {
      typing.remove();
      addBubble(chatReply(text), false);
    }, 1100);
  }
  $('#chatForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendChat($('#chatInput').value);
  });

  /* keyboard convenience */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeSheet(); closePin(); closeBio(); }
  });

  /* boot */
  function boot() {
    initSignCanvas();
    $('#phoneScreen')?.setAttribute('data-current', 'splash');
    go('splash', { noPush: true, silent: true });
    later(() => { if (current === 'splash') go('welcome', { noPush: true, silent: true }); }, 1500);
  }

  /* confirm order sheet needs dynamic totals */
  const _openSheet = openSheet;
  openSheet = function (kind, data) {
    if (kind === 'confirmOrder') {
      const t = orderTotals();
      const st = STOCKS[S.stock];
      const buy = S.side === 'buy';
      const c = $('#sheetContent');
      c.innerHTML = `<h3>Konfirmasi ${buy ? 'pembelian' : 'penjualan'}</h3>
        <p class="sheet-sub">Periksa sekali lagi. Order baru dieksekusi setelah PIN atau biometrik.</p>
        <div class="order-stock"><span class="sr-logo">${st.code.slice(0, 2)}</span><span><b>${st.code} · ${st.name}</b><small>${S.lots} lot · ${nf.format(S.lots * 100)} lembar</small></span><span class="os-price"><b>${rp(st.price)}</b><small>${pct(st.chg)}</small></span></div>
        <div class="summary-box">
          <div class="sum-row"><span>Nilai transaksi</span><span>${rp(t.value)}</span></div>
          <div class="sum-row"><span>Fee ${buy ? 'beli 0,15%' : 'jual 0,25%'}</span><span>${rp(t.fee)}</span></div>
          <div class="sum-row total"><span>${buy ? 'Total bayar' : 'Dana diterima'}</span><b>${rp(t.total)}</b></div>
        </div>
        <button class="btn primary" data-act="pinOrder"><svg class="ic"><use href="#i-lock"/></svg> Konfirmasi dengan PIN</button>
        <button class="btn ghost" data-act="closeSheet">Ubah order</button>
        <p class="micro">Dengan melanjutkan, kamu menyetujui order pada harga yang tertera.</p>`;
      $('#sheetBackdrop').classList.add('open');
      $('#sheet').classList.add('open');
      $('#sheet').setAttribute('aria-hidden', 'false');
      $('#sheet').scrollTop = 0;
      return;
    }
    return _openSheet(kind, data);
  };

  boot();
})();
