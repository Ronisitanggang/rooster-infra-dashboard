    // -------------------------------------------------------------------------
    // 0. THEME, TOP MENU NAVIGATION & MOBILE SIDEBAR CONTROLLERS (UI/UX PRO MAX)
    // -------------------------------------------------------------------------
    let activeThemeMode = 'light';
    let activeTopSection = 'mpp'; // 'mpp' | 'rooster'
    let dashboardSubmenuOpen = true;

    function getChartPalette() {
      const dark = activeThemeMode === 'dark';
      return {
        tickColor: dark ? '#CBD5E1' : '#475569',
        gridColor: dark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(148, 163, 184, 0.25)',
        legendColor: dark ? '#E2E8F0' : '#334155'
      };
    }

    function applyThemeMode(mode, rerenderCharts = false) {
      activeThemeMode = mode === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', activeThemeMode);
      localStorage.setItem('ori_theme_mode', activeThemeMode);

      const iconTop = document.getElementById('themeIconTop');
      const iconFooter = document.getElementById('themeIconFooter');
      const labelFooter = document.getElementById('themeLabelFooter');
      const trackFooter = document.getElementById('themeSwitchTrack');
      const knobFooter = document.getElementById('themeSwitchKnob');
      const isDark = activeThemeMode === 'dark';

      if (iconTop) {
        iconTop.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
      }
      if (iconFooter) {
        iconFooter.setAttribute('data-lucide', isDark ? 'moon' : 'sun');
      }
      if (labelFooter) {
        labelFooter.textContent = isDark ? 'Night Mode' : 'Day Mode';
      }
      if (trackFooter) {
        trackFooter.className = isDark
          ? 'w-8 h-4 rounded-full bg-blue-600 p-0.5 transition-colors flex items-center'
          : 'w-8 h-4 rounded-full bg-slate-300 p-0.5 transition-colors flex items-center';
      }
      if (knobFooter) {
        knobFooter.className = isDark
          ? 'w-3 h-3 rounded-full bg-white shadow-xs transform translate-x-4 transition-transform'
          : 'w-3 h-3 rounded-full bg-white shadow-xs transform translate-x-0 transition-transform';
      }
      if (rerenderCharts) {
        if (activeTopSection === 'mpp') {
          renderMppPlanChart();
        } else if (currentMode === 'management' && chartsVisible) {
          renderManagementCharts();
        }
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function toggleDashboardSubmenu() {
      dashboardSubmenuOpen = !dashboardSubmenuOpen;
      const submenu = document.getElementById('dashboardSubmenu');
      const parentBtn = document.getElementById('btnDashboardParent');
      const chevron = document.getElementById('dashboardMenuChevron');
      if (submenu) submenu.classList.toggle('hidden', !dashboardSubmenuOpen);
      if (parentBtn) parentBtn.setAttribute('aria-expanded', String(dashboardSubmenuOpen));
      if (chevron) chevron.classList.toggle('-rotate-90', !dashboardSubmenuOpen);
    }

    function switchTopSection(section) {
      activeTopSection = section === 'rooster' ? 'rooster' : 'mpp';
      const secMpp = document.getElementById('section-mpp');
      const secRooster = document.getElementById('section-rooster');
      const navMpp = document.getElementById('navBtnMpp');
      const navRooster = document.getElementById('navBtnRooster');
      const mNavMpp = document.getElementById('mobileNavBtnMpp');
      const mNavRooster = document.getElementById('mobileNavBtnRooster');
      const dateWrap = document.getElementById('rosterDateControlWrap');
      const titleEl = document.getElementById('topBarModeTitle');
      const subEl = document.getElementById('topBarSubtitle');
      const chipEl = document.getElementById('topBarPeriodChip');

      const subActive = 'w-full flex items-center gap-2 px-2.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold transition focus-ring bg-blue-600 text-white shadow-sm min-h-[42px]';
      const subIdle = 'w-full flex items-center gap-2 px-2.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold transition focus-ring text-slate-300 hover:bg-slate-800/90 hover:text-white min-h-[42px]';
      const mobActive = 'flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white transition focus-ring min-h-[40px]';
      const mobIdle = 'flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold ui-subtle ui-text-secondary transition focus-ring min-h-[40px]';

      if (activeTopSection === 'mpp') {
        if (secMpp) secMpp.classList.remove('hidden');
        if (secRooster) secRooster.classList.add('hidden');
        if (navMpp) { navMpp.className = subActive; navMpp.setAttribute('aria-current', 'page'); }
        if (navRooster) { navRooster.className = subIdle; navRooster.removeAttribute('aria-current'); }
        if (mNavMpp) mNavMpp.className = mobActive;
        if (mNavRooster) mNavRooster.className = mobIdle;
        if (dateWrap) dateWrap.classList.add('hidden');
        if (titleEl) titleEl.textContent = 'MPP';
        if (subEl) subEl.textContent = 'Monitoring Komposisi Tenaga Kerja Infrastruktur & Pengelompokan Unit Alat Berat';
        if (chipEl) chipEl.textContent = `${mppData.kpis.totalManpower} Manpower • ${mppData.kpis.totalUnits} Unit`;
        renderMppDashboard();
      } else {
        if (secRooster) secRooster.classList.remove('hidden');
        if (secMpp) secMpp.classList.add('hidden');
        if (navRooster) { navRooster.className = subActive; navRooster.setAttribute('aria-current', 'page'); }
        if (navMpp) { navMpp.className = subIdle; navMpp.removeAttribute('aria-current'); }
        if (mNavRooster) mNavRooster.className = mobActive;
        if (mNavMpp) mNavMpp.className = mobIdle;
        if (dateWrap) dateWrap.classList.remove('hidden');
        if (titleEl) titleEl.textContent = 'Rooster';
        if (subEl) subEl.textContent = 'Online Rooster INFRA • Portal NIK & Matriks Penjadwalan Operasional';
        if (chipEl) chipEl.textContent = `${DATE_HEADERS.length} Hari • ${rosterData.length} Slot`;
        if (currentMode === 'management') {
          renderManagementView();
          setTimeout(() => scrollToActiveDateColumn(), 100);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function syncCurrentSection(isManual = false) {
      return syncAllSpreadsheets(isManual);
    }

    function toggleThemeMode() {
      const next = activeThemeMode === 'dark' ? 'light' : 'dark';
      applyThemeMode(next, true);
      showToast(next === 'dark' ? 'Mode Malam (Shift N) diaktifkan.' : 'Mode Siang (Shift D) diaktifkan.', 'info');
    }

    function openMobileSidebar() {
      const sidebar = document.getElementById('appSidebar');
      const backdrop = document.getElementById('mobileSidebarBackdrop');
      if (sidebar) sidebar.classList.remove('-translate-x-full');
      if (backdrop) backdrop.classList.remove('hidden');
    }

    function closeMobileSidebar() {
      const sidebar = document.getElementById('appSidebar');
      const backdrop = document.getElementById('mobileSidebarBackdrop');
      if (sidebar) sidebar.classList.add('-translate-x-full');
      if (backdrop) backdrop.classList.add('hidden');
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLegendModal();
        closeImportModal();
        closeEmployeeDetailModal();
        closeMppDetailModal();
        closeMobileSidebar();
      }
    });

    // -------------------------------------------------------------------------
    // 1. HEADER DATES (DYNAMIC MULTI-MONTH + EMBEDDED DEFAULT 61 DAYS)
    // -------------------------------------------------------------------------
    const MONTH_NAMES_ID = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const DAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const MONTH_TOKEN_MAP = {
      jan: 0, januari: 0, january: 0,
      feb: 1, februari: 1, february: 1,
      mar: 2, maret: 2, march: 2,
      apr: 3, april: 3,
      mei: 4, may: 4,
      jun: 5, juni: 5, june: 5,
      jul: 6, juli: 6, july: 6,
      agu: 7, ags: 7, aug: 7, agustus: 7, august: 7,
      sep: 8, sept: 8, september: 8,
      okt: 9, oct: 9, oktober: 9, october: 9,
      nov: 10, november: 10,
      des: 11, dec: 11, desember: 11, december: 11
    };

    function pad2(n) {
      return String(n).padStart(2, '0');
    }

    function formatIsoDate(utcDate) {
      return `${utcDate.getUTCFullYear()}-${pad2(utcDate.getUTCMonth() + 1)}-${pad2(utcDate.getUTCDate())}`;
    }

    function formatDateHeaderLabel(utcDate) {
      const day = utcDate.getUTCDate();
      const mon = MONTH_SHORT_ID[utcDate.getUTCMonth()];
      const dayName = DAY_SHORT_ID[utcDate.getUTCDay()];
      return `${day}-${mon} (${dayName})`;
    }

    function excelSerialToUtcDate(serial) {
      const epochMs = Date.UTC(1899, 11, 30);
      return new Date(epochMs + Math.round(serial) * 86400000);
    }

    function parseDateTokenToUtc(rawToken, prevUtcDate, defaultStartYear = 2026) {
      const token = String(rawToken ?? '').trim();
      if (!token) return null;

      if (/^\d{5}(\.\d+)?$/.test(token)) {
        const num = Number(token);
        if (num >= 30000 && num <= 70000) return excelSerialToUtcDate(num);
      }

      const isoMatch = token.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (isoMatch) {
        return new Date(Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])));
      }

      const slashMatch = token.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
      if (slashMatch) {
        let yr = Number(slashMatch[3]);
        if (yr < 100) yr += 2000;
        return new Date(Date.UTC(yr, Number(slashMatch[2]) - 1, Number(slashMatch[1])));
      }

      const textMatch = token.match(/^(\d{1,2})[\s\-\/]([A-Za-z]+)(?:[\s\-\/](\d{2,4}))?/);
      if (textMatch) {
        const day = Number(textMatch[1]);
        const monIdx = MONTH_TOKEN_MAP[textMatch[2].toLowerCase()];
        if (monIdx === undefined || day < 1 || day > 31) return null;

        let year;
        if (textMatch[3]) {
          year = Number(textMatch[3]);
          if (year < 100) year += 2000;
        } else if (prevUtcDate) {
          year = prevUtcDate.getUTCFullYear();
          if (monIdx < prevUtcDate.getUTCMonth() && prevUtcDate.getUTCMonth() - monIdx >= 6) {
            year += 1;
          }
        } else {
          year = defaultStartYear;
        }
        return new Date(Date.UTC(year, monIdx, day));
      }

      return null;
    }

    function buildDefaultDates() {
      const headers = [];
      const isoDates = [];
      const start = new Date(Date.UTC(2026, 10, 1));
      for (let i = 0; i < 61; i++) {
        const d = new Date(start.getTime() + i * 86400000);
        headers.push(formatDateHeaderLabel(d));
        isoDates.push(formatIsoDate(d));
      }
      return { headers, isoDates };
    }

    function buildDatesFromHeaderTokens(tokens, fallbackCount) {
      const headers = [];
      const isoDates = [];
      let prevUtc = null;
      let parsedAny = false;

      for (let i = 0; i < tokens.length; i++) {
        const utc = parseDateTokenToUtc(tokens[i], prevUtc, 2026);
        if (utc) {
          parsedAny = true;
          prevUtc = utc;
          headers.push(formatDateHeaderLabel(utc));
          isoDates.push(formatIsoDate(utc));
        } else if (prevUtc) {
          const nextUtc = new Date(prevUtc.getTime() + 86400000);
          prevUtc = nextUtc;
          headers.push(formatDateHeaderLabel(nextUtc));
          isoDates.push(formatIsoDate(nextUtc));
        } else {
          headers.push(String(tokens[i] || `H-${i + 1}`));
          isoDates.push('');
        }
      }

      if (!parsedAny) {
        const def = buildDefaultDates();
        const start = new Date(Date.UTC(2026, 10, 1));
        while (def.headers.length < fallbackCount) {
          const d = new Date(start.getTime() + def.headers.length * 86400000);
          def.headers.push(formatDateHeaderLabel(d));
          def.isoDates.push(formatIsoDate(d));
        }
        return {
          headers: def.headers.slice(0, fallbackCount),
          isoDates: def.isoDates.slice(0, fallbackCount)
        };
      }
      return { headers, isoDates };
    }

    function getLocalTodayIso() {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Makassar',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date());
    }

    function computeDefaultTodayIndex(isoDates, headers) {
      if (!Array.isArray(isoDates) || isoDates.length === 0) return 0;
      const todayIso = getLocalTodayIso();
      const exactIdx = isoDates.indexOf(todayIso);
      if (exactIdx >= 0) return exactIdx;
      const valid = isoDates.filter(Boolean);
      if (valid.length > 0) {
        if (todayIso < valid[0]) return 0;
        if (todayIso > valid[valid.length - 1]) return isoDates.length - 1;
      }
      return Math.min(19, Math.max(0, (headers ? headers.length : isoDates.length) - 1));
    }

    const _defaultDates = buildDefaultDates();
    let DATE_HEADERS = [..._defaultDates.headers];
    let ISO_DATES = [..._defaultDates.isoDates];
    let DEFAULT_TODAY_INDEX = computeDefaultTodayIndex(ISO_DATES, DATE_HEADERS);
    let hasManualDateSelection = false;

    // -------------------------------------------------------------------------
    // 2. ACTUAL 92 ROWS FROM SPREADSHEET "ORI (Online Rooster INFRA)"
    // -------------------------------------------------------------------------
    const RAW_ROSTER_DATA = window.RAW_ROSTER_DATA || '';

    // -------------------------------------------------------------------------
    // 3. STATUS DICTIONARY & ROLE CLASSIFICATION MAPPINGS
    // -------------------------------------------------------------------------
    const STATUS_META = {
      'D':    { label: 'Day Shift', shiftTime: '06:00 – 18:00 WITA', category: 'Kerja Aktif', hex: '#2563EB', badgeClass: 'bg-blue-600 text-white', heroClass: 'bg-gradient-to-br from-blue-600 to-blue-700', desc: 'Jadwal kerja shift siang operasional lapangan.' },
      'N':    { label: 'Night Shift', shiftTime: '18:00 – 06:00 WITA', category: 'Kerja Aktif', hex: '#4338CA', badgeClass: 'bg-indigo-700 text-white', heroClass: 'bg-gradient-to-br from-indigo-700 to-indigo-900', desc: 'Jadwal kerja shift malam operasional lapangan.' },
      'OFF':  { label: 'Libur Roster', shiftTime: 'Off Duty / Istirahat', category: 'Libur', hex: '#16A34A', badgeClass: 'bg-emerald-600 text-white', heroClass: 'bg-gradient-to-br from-emerald-600 to-emerald-700', desc: 'Libur mingguan reguler sesuai siklus roster.' },
      'O/S':  { label: 'Off Shift (Ganti Shift)', shiftTime: 'Transisi N → D', category: 'Libur / Transisi', hex: '#0D9488', badgeClass: 'bg-teal-600 text-white', heroClass: 'bg-gradient-to-br from-teal-600 to-teal-800', desc: 'Jeda libur pergantian dari Night Shift (N) ke Day Shift (D).' },
      'C':    { label: 'Cuti Lapangan', shiftTime: 'On Leave', category: 'Cuti', hex: '#EA580C', badgeClass: 'bg-orange-600 text-white', heroClass: 'bg-gradient-to-br from-orange-600 to-orange-700', desc: 'Cuti lapangan / cuti tahunan terjadwal.' },
      'P':    { label: 'Perjalanan Cuti', shiftTime: 'Travel Day', category: 'Transisi Cuti', hex: '#D97706', badgeClass: 'bg-amber-600 text-white', heroClass: 'bg-gradient-to-br from-amber-600 to-amber-700', desc: 'Hari perjalanan keberangkatan atau kepulangan cuti.' },
      'IDK':  { label: 'Induksi Keselamatan', shiftTime: '07:30 – 16:00 WITA', category: 'Pra-Kerja', hex: '#0891B2', badgeClass: 'bg-cyan-600 text-white', heroClass: 'bg-gradient-to-br from-cyan-600 to-cyan-800', desc: 'Wajib mengikuti safety induction sebelum mengoperasikan unit.' },
      'RE':   { label: 'Ready / Lapor Siap', shiftTime: 'Lapor Admin / HR', category: 'Pra-Kerja', hex: '#0284C7', badgeClass: 'bg-sky-600 text-white', heroClass: 'bg-gradient-to-br from-sky-600 to-sky-800', desc: 'Lapor siap kerja pasca-perjalanan kembali dari cuti.' },
      'MCU':  { label: 'Medical Check-Up', shiftTime: 'Klinik / RS Rujukan', category: 'Kesehatan', hex: '#DB2777', badgeClass: 'bg-pink-600 text-white', heroClass: 'bg-gradient-to-br from-pink-600 to-pink-800', desc: 'Pemeriksaan kesehatan berkala / kelayakan kerja.' },
      'ASS':  { label: 'Assessment Operator', shiftTime: 'Tim Trainer / Safety', category: 'Kompetensi', hex: '#7C3AED', badgeClass: 'bg-purple-600 text-white', heroClass: 'bg-gradient-to-br from-purple-600 to-purple-800', desc: 'Uji kompetensi / evaluasi pengoperasian unit alat berat.' },
      'ORI1': { label: 'Orientasi Hari 1', shiftTime: '07:00 – 17:00 WITA', category: 'Onboarding', hex: '#0F766E', badgeClass: 'bg-teal-700 text-white', heroClass: 'bg-gradient-to-br from-teal-700 to-teal-900', desc: 'Masa orientasi karyawan baru di lapangan (Hari ke-1).' },
      'ORI2': { label: 'Orientasi Hari 2', shiftTime: '07:00 – 17:00 WITA', category: 'Onboarding', hex: '#0F766E', badgeClass: 'bg-teal-700 text-white', heroClass: 'bg-gradient-to-br from-teal-700 to-teal-900', desc: 'Masa orientasi karyawan baru di lapangan (Hari ke-2).' },
      'ORI3': { label: 'Orientasi Hari 3', shiftTime: '07:00 – 17:00 WITA', category: 'Onboarding', hex: '#0F766E', badgeClass: 'bg-teal-700 text-white', heroClass: 'bg-gradient-to-br from-teal-700 to-teal-900', desc: 'Masa orientasi karyawan baru di lapangan (Hari ke-3).' },
      'ORI4': { label: 'Orientasi Hari 4', shiftTime: '07:00 – 17:00 WITA', category: 'Onboarding', hex: '#0F766E', badgeClass: 'bg-teal-700 text-white', heroClass: 'bg-gradient-to-br from-teal-700 to-teal-900', desc: 'Masa orientasi karyawan baru di lapangan (Hari ke-4).' },
      'ORI5': { label: 'Orientasi Hari 5', shiftTime: '07:00 – 17:00 WITA', category: 'Onboarding', hex: '#0F766E', badgeClass: 'bg-teal-700 text-white', heroClass: 'bg-gradient-to-br from-teal-700 to-teal-900', desc: 'Masa orientasi karyawan baru di lapangan (Hari ke-5).' },
      'S':    { label: 'Sakit', shiftTime: 'Surat Keterangan Dokter', category: 'Absensi Sah', hex: '#DC2626', badgeClass: 'bg-red-600 text-white', heroClass: 'bg-gradient-to-br from-red-600 to-red-800', desc: 'Tidak masuk kerja karena sakit dengan keterangan medis.' },
      'IZ':   { label: 'Izin Resmi', shiftTime: 'Disetujui Atasan', category: 'Absensi Sah', hex: '#CA8A04', badgeClass: 'bg-yellow-600 text-white', heroClass: 'bg-gradient-to-br from-yellow-600 to-yellow-800', desc: 'Izin keperluan resmi / keluarga yang disetujui.' },
      'RJK':  { label: 'Rujuk Medis', shiftTime: 'Perawatan Lanjutan', category: 'Kesehatan', hex: '#991B1B', badgeClass: 'bg-red-800 text-white', heroClass: 'bg-gradient-to-br from-red-800 to-red-950', desc: 'Rujukan pengobatan medis lanjutan di luar site.' },
      'NR':   { label: 'Non-Roster', shiftTime: 'Administrasi', category: 'Administrasi', hex: '#64748B', badgeClass: 'bg-slate-600 text-white', heroClass: 'bg-gradient-to-br from-slate-600 to-slate-800', desc: 'Belum masuk plot siklus roster reguler.' },
      'A':    { label: 'Alpa / Mangkir', shiftTime: 'Tanpa Keterangan', category: 'Pelanggaran', hex: '#450A0A', badgeClass: 'bg-rose-950 text-white', heroClass: 'bg-gradient-to-br from-rose-900 to-rose-950', desc: 'Tidak hadir bekerja tanpa pemberitahuan / izin sah.' },
      'R':    { label: 'Resign / Offboard', shiftTime: 'Non-Aktif', category: 'Non-Aktif', hex: '#334155', badgeClass: 'bg-slate-700 text-white', heroClass: 'bg-gradient-to-br from-slate-700 to-slate-900', desc: 'Karyawan berhenti / selesai kontrak / mutasi keluar.' },
      '':     { label: 'Belum Terjadwal', shiftTime: '-', category: 'Kosong', hex: '#64748B', badgeClass: 'bg-slate-200 text-slate-700', heroClass: 'bg-gradient-to-br from-slate-600 to-slate-700', desc: 'Belum terdapat plot jadwal pada tanggal ini.' }
    };

    const LEGEND_ITEMS = [
      { code: 'D', name: 'Day Shift', cat: 'Kerja Aktif', hex: '#2563EB', desc: 'Jadwal kerja shift siang (06:00 – 18:00 WITA).' },
      { code: 'N', name: 'Night Shift', cat: 'Kerja Aktif', hex: '#4338CA', desc: 'Jadwal kerja shift malam (18:00 – 06:00 WITA).' },
      { code: 'OFF', name: 'Libur Roster', cat: 'Libur', hex: '#16A34A', desc: 'Libur mingguan reguler (otomatis menormalisasi "Off").' },
      { code: 'O/S', name: 'Off Shift (Ganti Shift)', cat: 'Libur / Transisi', hex: '#0D9488', desc: 'Jeda libur pergantian dari Night Shift (N) ke Day Shift (D).' },
      { code: 'C', name: 'Cuti Lapangan', cat: 'Cuti', hex: '#EA580C', desc: 'Cuti lapangan / cuti tahunan terjadwal.' },
      { code: 'P', name: 'Perjalanan Cuti', cat: 'Transisi Cuti', hex: '#D97706', desc: 'Hari perjalanan berangkat atau kembali cuti.' },
      { code: 'IDK', name: 'Induksi Keselamatan', cat: 'Pra-Kerja', hex: '#0891B2', desc: 'Wajib mengikuti safety induction sebelum naik unit.' },
      { code: 'RE', name: 'Ready / Lapor Siap', cat: 'Pra-Kerja', hex: '#0284C7', desc: 'Lapor siap kerja pasca-perjalanan kembali cuti.' },
      { code: 'MCU', name: 'Medical Check-Up', cat: 'Kesehatan', hex: '#DB2777', desc: 'Pemeriksaan kesehatan berkala karyawan.' },
      { code: 'ASS', name: 'Assessment Operator', cat: 'Kompetensi', hex: '#7C3AED', desc: 'Uji kompetensi / evaluasi operator alat berat.' },
      { code: 'ORI1–5', name: 'Orientasi Lapangan', cat: 'Onboarding', hex: '#0F766E', desc: 'Masa orientasi hari ke-1 s.d. ke-5 karyawan baru.' },
      { code: 'S', name: 'Sakit', cat: 'Absensi Sah', hex: '#DC2626', desc: 'Tidak masuk kerja karena sakit dengan surat dokter.' },
      { code: 'IZ', name: 'Izin Resmi', cat: 'Absensi Sah', hex: '#CA8A04', desc: 'Izin keperluan resmi / keluarga yang disetujui.' },
      { code: 'RJK', name: 'Rujuk Medis', cat: 'Kesehatan', hex: '#991B1B', desc: 'Rujukan pengobatan lanjutan di luar area site.' },
      { code: 'NR', name: 'Non-Roster', cat: 'Administrasi', hex: '#64748B', desc: 'Belum masuk plot siklus roster reguler.' },
      { code: 'A', name: 'Alpa / Mangkir', cat: 'Pelanggaran', hex: '#450A0A', desc: 'Tidak hadir tanpa keterangan yang sah.' },
      { code: 'R', name: 'Resign / Offboard', cat: 'Non-Aktif', hex: '#334155', desc: 'Karyawan mengundurkan diri / mutasi keluar.' },
      { code: 'VACANT', name: 'Slot Unit Kosong', cat: 'Kebutuhan Manpower', hex: '#475569', desc: 'Posisi unit yang belum terisi operator aktif.' }
    ];

    const ROLE_CATEGORIES = [
      { id: 'ALL', label: 'Semua Jabatan', short: 'Semua' },
      { id: 'Pengawas & Staff', label: 'Pengawas & Staff', short: 'Pengawas' },
      { id: 'Operator Excavator', label: 'Operator Excavator', short: 'Op. Excavator' },
      { id: 'Spare Excavator', label: 'Spare Excavator', short: 'Spare EX' },
      { id: 'Operator Excavator Breaker', label: 'Operator Excavator Breaker', short: 'Op. Breaker' },
      { id: 'Operator Dozer', label: 'Operator Dozer', short: 'Op. Dozer' },
      { id: 'Operator Motor Grader', label: 'Operator Motor Grader', short: 'Op. Grader' },
      { id: 'Operator Compactor', label: 'Operator Compactor', short: 'Op. Compactor' },
      { id: 'Operator Water Truck', label: 'Operator Water Truck', short: 'Op. Water Truck' },
      { id: 'Operator Dump Truck', label: 'Operator Dump Truck', short: 'Op. Dump Truck' },
      { id: 'Spare Dump Truck', label: 'Spare Dump Truck', short: 'Spare DT' },
      { id: 'Checker Lapangan', label: 'Checker Lapangan', short: 'Checker' }
    ];

    function classifyUnitRole(unitCode) {
      const clean = (unitCode || '').toUpperCase().replace(/\s+/g, '');
      if (clean.includes('SUPERVISOR') || clean.includes('FOREMAN') || clean.includes('EQUIPMENT')) {
        return { role: 'Pengawas & Staff', short: 'Pengawas' };
      }
      if (clean.startsWith('SPAREEX')) return { role: 'Spare Excavator', short: 'Spare EX' };
      if (clean.startsWith('EX')) return { role: 'Operator Excavator', short: 'Op. Excavator' };
      if (clean.startsWith('EB')) return { role: 'Operator Excavator Breaker', short: 'Op. Breaker' };
      if (clean.startsWith('DZ')) return { role: 'Operator Dozer', short: 'Op. Dozer' };
      if (clean.startsWith('MG')) return { role: 'Operator Motor Grader', short: 'Op. Grader' };
      if (clean.startsWith('CP')) return { role: 'Operator Compactor', short: 'Op. Compactor' };
      if (clean.startsWith('WT')) return { role: 'Operator Water Truck', short: 'Op. Water Truck' };
      if (clean.startsWith('SPAREDT')) return { role: 'Spare Dump Truck', short: 'Spare DT' };
      if (clean.startsWith('DT')) return { role: 'Operator Dump Truck', short: 'Op. Dump Truck' };
      if (clean.startsWith('CHECKER')) return { role: 'Checker Lapangan', short: 'Checker' };
      return { role: 'Lainnya', short: 'Lainnya' };
    }

    function normalizeStatus(raw) {
      const val = (raw || '').trim().toUpperCase();
      if (val === 'OFF') return 'OFF';
      return val;
    }

    function getStatusMeta(code) {
      const norm = normalizeStatus(code);
      if (STATUS_META[norm]) return STATUS_META[norm];
      return {
        label: norm || 'Kosong',
        shiftTime: '-',
        category: 'Lainnya',
        hex: '#64748B',
        badgeClass: 'bg-slate-600 text-white',
        heroClass: 'bg-gradient-to-br from-slate-700 to-slate-800',
        desc: `Status operasional: ${norm}`
      };
    }

    // -------------------------------------------------------------------------
    // 4. PARSER ENGINE (SUPPORTS PIPE FORMAT & MULTI-MONTH CSV/TSV FROM SHEETS)
    // -------------------------------------------------------------------------
    function parseCsvOrTsvLine(line) {
      if (line.includes('\t')) {
        return line.split('\t').map(p => p.trim().replace(/^"|"$/g, ''));
      }
      const parts = [];
      const regex = /(?:^|,)(?:"([^"]*(?:""[^"]*)*)"|([^",]*))/g;
      let match;
      while ((match = regex.exec(line)) !== null) {
        if (match.index === regex.lastIndex) regex.lastIndex++;
        const val = match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2];
        parts.push((val || '').trim());
      }
      return parts;
    }

    function detectDayOffOffset(headerParts, sampleRows) {
      if (headerParts && headerParts.length > 3) {
        const col3 = String(headerParts[3] || '').toUpperCase();
        if (col3.includes('DAY OFF') || col3 === 'OFF' || col3.includes('TOTAL')) return 1;
        if (parseDateTokenToUtc(headerParts[3], null, 2026)) return 0;
      }
      for (const r of sampleRows) {
        const cell3 = String(r[3] || '').trim();
        if (r.length > 4 && (/^\d+$/.test(cell3) || cell3 === '')) return 1;
      }
      return 0;
    }

    function parseRosterTextWithMeta(rawText) {
      const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const parsed = [];
      let headerParts = null;
      const rawTabularRows = [];

      lines.forEach((line, idx) => {
        if (line.includes('|')) {
          const parts = line.split('|').map(p => p.trim());
          const unit = parts[0] || '';
          const nik = parts[1] || '';
          const name = parts[2] || '';
          const statusList = (parts[3] || '').split(',').map(normalizeStatus);
          const roleInfo = classifyUnitRole(unit);
          const isVacant = name.toLowerCase() === 'vacant' || !nik;
          parsed.push({
            id: idx + 1,
            unit,
            nik,
            name: name || 'Vacant',
            isVacant,
            role: roleInfo.role,
            roleShort: roleInfo.short,
            statuses: statusList
          });
          return;
        }

        const parts = parseCsvOrTsvLine(line);
        const col0 = (parts[0] || '').toUpperCase();
        const col1 = (parts[1] || '').toUpperCase();
        if (!col0 && !col1) return;

        if (col0.includes('SETTING UNIT') || col1 === 'NIK') {
          headerParts = parts;
          return;
        }
        if (col0.includes('ORI') || col0.includes('ONLINE ROOSTER')) return;

        rawTabularRows.push({ parts, idx });
      });

      let headers = [];
      let isoDates = [];

      if (rawTabularRows.length > 0) {
        const offset = detectDayOffOffset(headerParts, rawTabularRows.map(x => x.parts));
        const startCol = 3 + offset;
        const maxStatusLen = Math.max(
          headerParts ? Math.max(0, headerParts.length - startCol) : 0,
          ...rawTabularRows.map(x => Math.max(0, x.parts.length - startCol))
        );
        const dateTokens = headerParts
          ? headerParts.slice(startCol, startCol + maxStatusLen)
          : Array.from({ length: maxStatusLen }, () => '');
        const built = buildDatesFromHeaderTokens(dateTokens, maxStatusLen);
        headers = built.headers;
        isoDates = built.isoDates;

        rawTabularRows.forEach(({ parts, idx }) => {
          const unit = parts[0] || '';
          const nik = parts[1] || '';
          const name = parts[2] || '';
          const statusList = parts.slice(startCol, startCol + headers.length).map(normalizeStatus);
          while (statusList.length < headers.length) statusList.push('');

          const roleInfo = classifyUnitRole(unit);
          const isVacant = name.toLowerCase() === 'vacant' || !nik;
          parsed.push({
            id: idx + 1,
            unit,
            nik,
            name: name || 'Vacant',
            isVacant,
            role: roleInfo.role,
            roleShort: roleInfo.short,
            statuses: statusList
          });
        });
      } else if (parsed.length > 0) {
        const maxLen = 61;
        const built = buildDatesFromHeaderTokens([], maxLen);
        headers = built.headers;
        isoDates = built.isoDates;
        parsed.forEach(r => {
          while (r.statuses.length < headers.length) r.statuses.push('');
          if (r.statuses.length > headers.length) r.statuses = r.statuses.slice(0, headers.length);
        });
      }

      return { rows: parsed, headers, isoDates };
    }

    function parseRosterText(rawText) {
      return parseRosterTextWithMeta(rawText).rows;
    }

    // -------------------------------------------------------------------------
    // 5. GLOBAL STATE
    // -------------------------------------------------------------------------
    const _initialParsed = parseRosterTextWithMeta(RAW_ROSTER_DATA);
    DATE_HEADERS = _initialParsed.headers;
    ISO_DATES = _initialParsed.isoDates;
    DEFAULT_TODAY_INDEX = computeDefaultTodayIndex(ISO_DATES, DATE_HEADERS);
    let rosterData = _initialParsed.rows;
    let currentMode = 'employee';
    let selectedDateIdx = DEFAULT_TODAY_INDEX;

    let searchedNik = '';
    let matchedAssignments = [];
    let activeAssignmentIndex = 0;
    let empCalendarYear = 2026;
    let empCalendarMonth = 10;
    let empSubView = 'calendar';

    let selectedRoleFilter = 'ALL';
    let mgmtSearchQuery = '';
    let mgmtStatusFilter = 'ALL';
    let mgmtSubView = 'matrix';
    let chartsVisible = true;
    let deptChartInstance = null;
    let trendChartInstance = null;

    // -------------------------------------------------------------------------
    // 5B. REAL-TIME SYNC CONFIGURATION (APPS SCRIPT JSON + CSV FALLBACK)
    // -------------------------------------------------------------------------
    const DEFAULT_APPS_SCRIPT_URL = "";
    const ORI_SHEET_ID = "1ZJ78t-FlFzWCWroq3VuH0LTegmrdgj7nKQd5xiw3j3Y";
    const ORI_SHEET_GVIZ_CSV_URL = `https://docs.google.com/spreadsheets/d/${ORI_SHEET_ID}/gviz/tq?tqx=out:csv`;
    const FALLBACK_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRcDVbf2U5d0CZqETV2H2PoMBuOfz17uJn3mSN94zsJBt1hDLin_s2K2gYkSFyqdJrZusAGpMFOzdGx/pub?gid=0&single=true&output=csv";

    function fetchGvizMatrixJsonp(sheetId, sheetName = '') {
      return new Promise((resolve, reject) => {
        const cbName = `__oriGvizCb_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
        const scriptEl = document.createElement('script');
        let settled = false;

        const cleanup = () => {
          if (scriptEl.parentNode) scriptEl.parentNode.removeChild(scriptEl);
          try { delete window[cbName]; } catch (_e) { window[cbName] = undefined; }
        };

        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(new Error('JSONP timeout fetching Google Sheets'));
        }, 12000);

        window[cbName] = (resp) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanup();

          if (!resp || resp.status === 'error' || !resp.table || !Array.isArray(resp.table.rows)) {
            reject(new Error((resp && resp.errors && resp.errors[0] && resp.errors[0].detailed_message) || 'Invalid gviz JSONP response'));
            return;
          }

          const rows = resp.table.rows.map((r) => {
            const cells = Array.isArray(r.c) ? r.c : [];
            return cells.map((cell) => {
              if (!cell) return '';
              if (cell.f !== undefined && cell.f !== null && String(cell.f).trim() !== '') {
                return String(cell.f).trim();
              }
              if (cell.v === undefined || cell.v === null) return '';
              const raw = String(cell.v).trim();
              const dateFnMatch = raw.match(/^Date\((\d+),(\d+),(\d+)\)$/);
              if (dateFnMatch) {
                const yr = Number(dateFnMatch[1]);
                const mo = Number(dateFnMatch[2]);
                const dy = Number(dateFnMatch[3]);
                return `${pad2(dy)} ${MONTH_SHORT_ID[mo] || ''} ${yr}`.trim();
              }
              return raw;
            });
          });
          resolve(rows);
        };

        const sheetParam = sheetName ? `&sheet=${encodeURIComponent(sheetName)}` : '';
        scriptEl.src = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?headers=0&tqx=out:json;responseHandler:${cbName}${sheetParam}&_=${Date.now()}`;
        scriptEl.async = true;
        scriptEl.onerror = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanup();
          reject(new Error('JSONP script load failed'));
        };
        document.head.appendChild(scriptEl);
      });
    }

    function getActiveAppsScriptUrl() {
      const raw = (localStorage.getItem('ori_apps_script_url') || DEFAULT_APPS_SCRIPT_URL || '').trim();
      if (!raw || /docs\.google\.com\/spreadsheets/i.test(raw)) return '';
      return raw;
    }

    function parseMatrixWithMeta(matrix) {
      if (!Array.isArray(matrix) || matrix.length === 0) {
        return { rows: [], headers: [], isoDates: [] };
      }
      let headerRow = null;
      const dataRows = [];

      matrix.forEach((row, idx) => {
        if (!Array.isArray(row) || row.length < 4) return;
        const unit = String(row[0] ?? '').trim();
        const nik = String(row[1] ?? '').trim();
        const col0 = unit.toUpperCase();
        const col1 = nik.toUpperCase();
        if (!col0 && !col1) return;

        if (col0.includes('SETTING UNIT') || col1 === 'NIK') {
          headerRow = row.map(c => String(c ?? '').trim());
          return;
        }
        if (col0.includes('ORI') || col0.includes('ONLINE ROOSTER')) return;
        dataRows.push({ row, idx });
      });

      if (dataRows.length === 0) {
        return { rows: [], headers: [], isoDates: [] };
      }

      const offset = detectDayOffOffset(headerRow, dataRows.map(x => x.row));
      const startCol = 3 + offset;
      const maxStatusLen = Math.max(
        headerRow ? Math.max(0, headerRow.length - startCol) : 0,
        ...dataRows.map(x => Math.max(0, x.row.length - startCol))
      );
      const dateTokens = headerRow
        ? headerRow.slice(startCol, startCol + maxStatusLen)
        : Array.from({ length: maxStatusLen }, () => '');
      const built = buildDatesFromHeaderTokens(dateTokens, maxStatusLen);

      const parsed = dataRows.map(({ row, idx }) => {
        const unit = String(row[0] ?? '').trim();
        const nik = String(row[1] ?? '').trim();
        const name = String(row[2] ?? '').trim();
        const statusList = row.slice(startCol, startCol + built.headers.length).map(cell => normalizeStatus(String(cell ?? '')));
        while (statusList.length < built.headers.length) statusList.push('');

        const roleInfo = classifyUnitRole(unit);
        const isVacant = name.toLowerCase() === 'vacant' || !nik;

        return {
          id: idx + 1,
          unit,
          nik,
          name: name || 'Vacant',
          isVacant,
          role: roleInfo.role,
          roleShort: roleInfo.short,
          statuses: statusList
        };
      });

      return { rows: parsed, headers: built.headers, isoDates: built.isoDates };
    }

    function parseMatrixArray(matrix) {
      return parseMatrixWithMeta(matrix).rows;
    }

    function applyParsedDataset(parsedObj) {
      if (!parsedObj || !Array.isArray(parsedObj.rows) || parsedObj.rows.length === 0) return false;
      rosterData = parsedObj.rows;
      if (Array.isArray(parsedObj.headers) && parsedObj.headers.length > 0) {
        DATE_HEADERS = parsedObj.headers;
        ISO_DATES = parsedObj.isoDates || [];
      }
      DEFAULT_TODAY_INDEX = computeDefaultTodayIndex(ISO_DATES, DATE_HEADERS);
      if (!hasManualDateSelection || selectedDateIdx >= DATE_HEADERS.length) {
        selectedDateIdx = DEFAULT_TODAY_INDEX;
      }
      syncEmpCalendarToSelectedDate();
      populateGlobalDateSelector();
      updateResetTodayButton();
      populateEmpYearSelector();
      updatePeriodLabels();
      return true;
    }

    function updateResetTodayButton() {
      const btnReset = document.getElementById('btnResetToday');
      if (!btnReset) return;
      const todayLabel = DATE_HEADERS[DEFAULT_TODAY_INDEX] || 'Hari Ini';
      btnReset.textContent = todayLabel.split(' ')[0];
      btnReset.title = `Kembali ke ${todayLabel}`;
      if (selectedDateIdx !== DEFAULT_TODAY_INDEX) {
        btnReset.classList.remove('hidden');
      } else {
        btnReset.classList.add('hidden');
      }
    }

    function updateLastUpdatedBadge(sourceLabel = 'Live', isError = false) {
      const badge = document.getElementById('lastUpdatedBadge');
      const liveBadge = document.getElementById('liveSyncBadge');
      if (!badge) return;

      const now = new Date();
      const formattedTime = now.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      if (isError) {
        badge.textContent = `Last updated: Data Lokal (${formattedTime})`;
        badge.className = 'text-[11px] font-mono text-amber-300 leading-snug';
        if (liveBadge) {
          liveBadge.className = 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30';
          liveBadge.innerHTML = '<span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-amber-400"></span><span>LOCAL CACHE</span>';
        }
      } else {
        badge.textContent = `Last updated: ${formattedTime}`;
        badge.title = `Sumber: ${sourceLabel} • Auto-sync setiap 3 menit & saat tab dibuka`;
        badge.className = 'text-[11px] font-mono text-emerald-300 leading-snug';
        if (liveBadge) {
          liveBadge.className = 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
          liveBadge.innerHTML = `<span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span><span>${sourceLabel.toUpperCase()}</span>`;
        }
      }
    }

    const AUTO_SYNC_INTERVAL_MS = 3 * 60 * 1000;
    const FOCUS_RESYNC_COOLDOWN_MS = 30 * 1000;
    let isSyncInFlight = false;
    let lastSyncCompletedAt = 0;

    async function syncFromDatabase(isManual = false) {
      if (isSyncInFlight) return { ok: false };
      isSyncInFlight = true;
      const badge = document.getElementById('lastUpdatedBadge');
      if (badge) badge.textContent = 'Last updated: Menyinkronkan...';

      const scriptUrl = getActiveAppsScriptUrl();

      try {
        let parsedObj = null;
        let sourceUsed = '';

        if (scriptUrl) {
          try {
            const sep = scriptUrl.includes('?') ? '&' : '?';
            const res = await fetch(`${scriptUrl}${sep}t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const jsonData = await res.json();
            const rowsArray = Array.isArray(jsonData) ? jsonData : (jsonData.data || []);
            parsedObj = parseMatrixWithMeta(rowsArray);
            sourceUsed = 'Apps Script Live';
          } catch (_scriptErr) {
            parsedObj = null;
          }
        }
        if (!parsedObj || parsedObj.rows.length === 0) {
          try {
            const gvizRes = await fetch(`${ORI_SHEET_GVIZ_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' });
            if (!gvizRes.ok) throw new Error(`HTTP ${gvizRes.status}`);
            const csvText = await gvizRes.text();
            const gvizParsed = parseRosterTextWithMeta(csvText);
            if (!gvizParsed || gvizParsed.rows.length === 0) throw new Error('Empty gviz data');
            parsedObj = gvizParsed;
            sourceUsed = 'ORI Sheets Live';
          } catch (_gvizErr) {
            try {
              const matrixRows = await fetchGvizMatrixJsonp(ORI_SHEET_ID, '');
              const jsonpParsed = parseMatrixWithMeta(matrixRows);
              if (!jsonpParsed || jsonpParsed.rows.length === 0) throw new Error('Empty JSONP rooster data');
              parsedObj = jsonpParsed;
              sourceUsed = 'ORI Sheets Live';
            } catch (_jsonpErr) {
              const res = await fetch(`${FALLBACK_SHEET_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' });
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              const csvText = await res.text();
              parsedObj = parseRosterTextWithMeta(csvText);
              sourceUsed = 'Sheets CSV Live';
            }
          }
        }

        if (parsedObj && parsedObj.rows.length > 0) {
          lastSyncCompletedAt = Date.now();
          applyParsedDataset(parsedObj);
          if (searchedNik) executeNikSearch(true);
          refreshAllViews();
          updateLastUpdatedBadge(sourceUsed, false);
          if (isManual) {
            showToast(`Sinkronisasi berhasil! ${rosterData.length} baris data (${DATE_HEADERS.length} hari) diperbarui (${sourceUsed}).`, 'success');
          }
          return { ok: true, count: rosterData.length, days: DATE_HEADERS.length, source: sourceUsed };
        } else {
          throw new Error('Data kosong dari sumber remote');
        }
      } catch (err) {
        console.warn('Sync remote gagal, menggunakan dataset lokal bawaan:', err);
        updateLastUpdatedBadge('Lokal', true);
        if (isManual) {
          showToast('Gagal terhubung ke server Google Sheets. Menampilkan data lokal terakhir.', 'warning');
        }
        return { ok: false };
      } finally {
        isSyncInFlight = false;
      }
    }

    let isAllSyncRunning = false;
    async function syncAllSpreadsheets(isManual = true) {
      if (isAllSyncRunning) return;
      isAllSyncRunning = true;

      const btn = document.getElementById('btnTopSync');
      const icon = document.getElementById('topSyncIcon');
      const label = document.getElementById('topSyncLabel');
      if (btn) btn.disabled = true;
      if (icon) icon.classList.add('animate-spin');
      if (label) label.textContent = 'Syncing...';

      try {
        const [mppRes, roosterRes] = await Promise.all([
          syncMppFromSheets(false),
          syncFromDatabase(false)
        ]);

        const okMpp = mppRes && mppRes.ok;
        const okRooster = roosterRes && roosterRes.ok;

        if (okMpp || okRooster) {
          updateLastUpdatedBadge(okMpp && okRooster ? 'LIVE SYNC' : (okMpp ? 'MPP LIVE' : 'ORI LIVE'), false);
          if (isManual) {
            const parts = [];
            if (okMpp) parts.push(`MPP: ${mppRes.count} personil`);
            if (okRooster) parts.push(`Rooster: ${roosterRes.count} baris (${roosterRes.days} hari)`);
            showToast(`Sinkronisasi berhasil! ${parts.join(' • ')}.`, 'success');
          }
        } else {
          updateLastUpdatedBadge('Lokal', true);
          if (isManual) {
            showToast('Tidak dapat menjangkau Google Sheets. Menampilkan snapshot lokal.', 'warning');
          }
        }
      } finally {
        isAllSyncRunning = false;
        if (btn) btn.disabled = false;
        if (icon) icon.classList.remove('animate-spin');
        if (label) label.textContent = 'Sync';
      }
    }

    function scheduleMidnightSync() {
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0, 0, 0, 0
      );
      const msUntilMidnight = nextMidnight.getTime() - now.getTime();
      setTimeout(async () => {
        refreshTodayIfDayChanged();
        await Promise.all([syncFromDatabase(false), syncMppFromSheets(false)]);
        scheduleMidnightSync();
      }, msUntilMidnight);
    }

    function startPeriodicAutoSync() {
      setInterval(() => {
        refreshTodayIfDayChanged();
        if (!document.hidden) {
          syncFromDatabase(false);
          syncMppFromSheets(false);
        }
      }, AUTO_SYNC_INTERVAL_MS);
    }

    function saveAndSyncEndpoint() {
      const inputEl = document.getElementById('appsScriptUrlInput');
      if (!inputEl) return;
      const val = inputEl.value.trim();
      if (val) {
        localStorage.setItem('ori_apps_script_url', val);
      } else {
        localStorage.removeItem('ori_apps_script_url');
      }
      closeImportModal();
      syncFromDatabase(true);
    }

    // -------------------------------------------------------------------------
    // 6. INITIALIZATION
    // -------------------------------------------------------------------------
    document.addEventListener('DOMContentLoaded', () => {
      const savedTheme = localStorage.getItem('ori_theme_mode') || 'light';
      applyThemeMode(savedTheme, false);

      syncEmpCalendarToSelectedDate();
      populateGlobalDateSelector();
      updateResetTodayButton();
      populateEmpYearSelector();
      updatePeriodLabels();
      renderLegendModalContent();

      const savedNik = localStorage.getItem('ori_saved_nik');
      if (savedNik) {
        document.getElementById('nikSearchInput').value = savedNik;
        document.getElementById('rememberNikCheckbox').checked = true;
        document.getElementById('btnClearNik').classList.remove('hidden');
        executeNikSearch(true);
      }

      populateMppManpowerFilters();
      switchTopSection('mpp');
      refreshAllViews();
      if (typeof lucide !== 'undefined') lucide.createIcons();

      syncMppFromSheets(false);
      syncFromDatabase(false);
      scheduleMidnightSync();
      startPeriodicAutoSync();
    });

    function refreshTodayIfDayChanged() {
      const newIdx = computeDefaultTodayIndex(ISO_DATES, DATE_HEADERS);
      if (newIdx === DEFAULT_TODAY_INDEX) return;
      const wasOnToday = !hasManualDateSelection || selectedDateIdx === DEFAULT_TODAY_INDEX;
      DEFAULT_TODAY_INDEX = newIdx;
      populateGlobalDateSelector();
      if (wasOnToday) {
        selectedDateIdx = newIdx;
        document.getElementById('globalDateSelect').value = newIdx;
        handleDateChange(newIdx, true);
      } else {
        updateResetTodayButton();
      }
    }

    function handleAppWakeOrFocus(forceSync = false) {
      refreshTodayIfDayChanged();
      if (!document.hidden && (forceSync || Date.now() - lastSyncCompletedAt >= FOCUS_RESYNC_COOLDOWN_MS)) {
        syncFromDatabase(false);
        syncMppFromSheets(false);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) handleAppWakeOrFocus(false);
    });
    window.addEventListener('focus', () => handleAppWakeOrFocus(false));
    window.addEventListener('online', () => handleAppWakeOrFocus(true));

    function populateGlobalDateSelector() {
      const sel = document.getElementById('globalDateSelect');
      sel.innerHTML = DATE_HEADERS.map((label, idx) => {
        const isDefault = idx === DEFAULT_TODAY_INDEX;
        return `<option value="${idx}" ${idx === selectedDateIdx ? 'selected' : ''}>${label}${isDefault ? ' • Hari Ini' : ''}</option>`;
      }).join('');
    }

    function handleDateChange(val, isReset = false) {
      selectedDateIdx = parseInt(val, 10);
      hasManualDateSelection = !isReset && selectedDateIdx !== DEFAULT_TODAY_INDEX;
      updateResetTodayButton();
      syncEmpCalendarToSelectedDate();
      syncEmpMonthYearSelectors();
      refreshAllViews();
      if (currentMode === 'management' && mgmtSubView === 'matrix') {
        scrollToActiveDateColumn();
      }
    }

    function stepSimulatedDate(delta) {
      const next = Math.max(0, Math.min(DATE_HEADERS.length - 1, selectedDateIdx + delta));
      if (next !== selectedDateIdx) {
        document.getElementById('globalDateSelect').value = next;
        handleDateChange(next);
      }
    }

    function resetToDefaultToday() {
      hasManualDateSelection = false;
      document.getElementById('globalDateSelect').value = DEFAULT_TODAY_INDEX;
      handleDateChange(DEFAULT_TODAY_INDEX, true);
      showToast(`Tanggal aktif dikembalikan ke ${DATE_HEADERS[DEFAULT_TODAY_INDEX] || 'hari ini'}.`, 'info');
    }

    function switchMainMode(mode) {
      currentMode = mode;
      const btnEmp = document.getElementById('tabBtnEmployee');
      const btnMgmt = document.getElementById('tabBtnManagement');
      const viewEmp = document.getElementById('view-employee');
      const viewMgmt = document.getElementById('view-management');

      const tabActive = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition focus-ring bg-blue-600 text-white shadow-xs min-h-[42px]';
      const tabIdle = 'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition focus-ring ui-subtle ui-text-secondary min-h-[42px]';

      if (mode === 'employee') {
        if (btnEmp) { btnEmp.className = tabActive; btnEmp.setAttribute('aria-current', 'page'); }
        if (btnMgmt) { btnMgmt.className = tabIdle; btnMgmt.removeAttribute('aria-current'); }
        viewEmp.classList.remove('hidden');
        viewMgmt.classList.add('hidden');
      } else {
        if (btnMgmt) { btnMgmt.className = tabActive; btnMgmt.setAttribute('aria-current', 'page'); }
        if (btnEmp) { btnEmp.className = tabIdle; btnEmp.removeAttribute('aria-current'); }
        viewMgmt.classList.remove('hidden');
        viewEmp.classList.add('hidden');
        if (activeTopSection === 'rooster') {
          renderManagementView();
          setTimeout(() => scrollToActiveDateColumn(), 100);
        }
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function refreshAllViews() {
      if (matchedAssignments.length > 0) {
        renderEmployeeResult();
      }
      if (currentMode === 'management') {
        renderManagementView();
      }
      const detailModal = document.getElementById('employeeDetailModal');
      if (detailModal && !detailModal.classList.contains('hidden') && activeDetailModalRowId !== null) {
        renderEmployeeDetailModalBody();
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    }

    // -------------------------------------------------------------------------
    // 7. MODE 1: EMPLOYEE SELF-SERVICE NIK LOGIC
    // -------------------------------------------------------------------------
    function handleNikInput(val) {
      const cleaned = val.replace(/\D/g, '');
      const inputEl = document.getElementById('nikSearchInput');
      if (inputEl.value !== cleaned) inputEl.value = cleaned;

      const clearBtn = document.getElementById('btnClearNik');
      if (cleaned.length > 0) clearBtn.classList.remove('hidden');
      else clearBtn.classList.add('hidden');

      if (document.getElementById('rememberNikCheckbox').checked) {
        if (cleaned) localStorage.setItem('ori_saved_nik', cleaned);
        else localStorage.removeItem('ori_saved_nik');
      }

      if (cleaned.length >= 5) {
        executeNikSearch(true);
      } else if (cleaned.length === 0) {
        matchedAssignments = [];
        document.getElementById('nikResultContainer').classList.add('hidden');
        document.getElementById('nikNotFoundState').classList.add('hidden');
        document.getElementById('nikEmptyState').classList.remove('hidden');
      }
    }

    function quickSelectNik(nik) {
      const inputEl = document.getElementById('nikSearchInput');
      inputEl.value = nik;
      document.getElementById('btnClearNik').classList.remove('hidden');
      if (document.getElementById('rememberNikCheckbox').checked) {
        localStorage.setItem('ori_saved_nik', nik);
      }
      executeNikSearch(false);
    }

    function clearNikSearch() {
      const inputEl = document.getElementById('nikSearchInput');
      inputEl.value = '';
      document.getElementById('btnClearNik').classList.add('hidden');
      localStorage.removeItem('ori_saved_nik');
      matchedAssignments = [];
      document.getElementById('nikResultContainer').classList.add('hidden');
      document.getElementById('nikNotFoundState').classList.add('hidden');
      document.getElementById('nikEmptyState').classList.remove('hidden');
      inputEl.focus();
    }

    function toggleRememberNik() {
      const isChecked = document.getElementById('rememberNikCheckbox').checked;
      const currentVal = document.getElementById('nikSearchInput').value.trim();
      if (isChecked && currentVal) {
        localStorage.setItem('ori_saved_nik', currentVal);
        showToast(`NIK ${currentVal} disimpan di browser perangkat ini.`, 'success');
      } else if (!isChecked) {
        localStorage.removeItem('ori_saved_nik');
        showToast('Penyimpanan NIK lokal dinonaktifkan.', 'info');
      }
    }

    function executeNikSearch(isSilent = false) {
      const query = document.getElementById('nikSearchInput').value.trim();
      if (!query) {
        if (!isSilent) showToast('Silakan masukkan NIK terlebih dahulu.', 'warning');
        return;
      }

      searchedNik = query;
      const matches = rosterData.filter(row => !row.isVacant && row.nik === query);

      document.getElementById('nikEmptyState').classList.add('hidden');

      if (matches.length === 0) {
        matchedAssignments = [];
        document.getElementById('nikResultContainer').classList.add('hidden');
        document.getElementById('nikNotFoundState').classList.remove('hidden');
        document.getElementById('notFoundNikText').textContent = query;
        return;
      }

      matchedAssignments = matches;
      activeAssignmentIndex = 0;
      document.getElementById('nikNotFoundState').classList.add('hidden');
      document.getElementById('nikResultContainer').classList.remove('hidden');
      renderEmployeeResult();
    }

    function selectAssignmentSlot(idx) {
      activeAssignmentIndex = idx;
      renderEmployeeResult();
    }

    function renderEmployeeResult() {
      if (matchedAssignments.length === 0) return;
      const emp = matchedAssignments[activeAssignmentIndex];

      const dualBanner = document.getElementById('dualAssignmentBanner');
      const dualBtns = document.getElementById('dualAssignmentButtons');
      if (matchedAssignments.length > 1) {
        dualBanner.classList.remove('hidden');
        dualBtns.innerHTML = matchedAssignments.map((item, idx) => {
          const isActive = idx === activeAssignmentIndex;
          return `
            <button type="button" onclick="selectAssignmentSlot(${idx})" aria-pressed="${isActive}" class="px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 focus-ring ${
              isActive
                ? 'bg-amber-600 text-white shadow-sm'
                : 'ui-card ui-text hover:border-amber-500'
            }">
              <span class="font-mono">${item.unit}</span>
              <span>(${item.name})</span>
            </button>
          `;
        }).join('');
      } else {
        dualBanner.classList.add('hidden');
      }

      document.getElementById('empRoleBadge').textContent = emp.role;
      document.getElementById('empFullName').textContent = emp.name;
      document.getElementById('empUnitCode').textContent = emp.unit;
      document.getElementById('empNikDisplay').textContent = emp.nik;
      document.getElementById('partnerUnitLabel').textContent = emp.unit;

      const totalOff = emp.statuses.filter(s => s === 'OFF' || s === 'O/S').length;
      document.getElementById('empTotalOffDisplay').textContent = `${totalOff} Hari`;

      const partners = rosterData.filter(r => r.unit === emp.unit && r.id !== emp.id);
      const partnerContainer = document.getElementById('empPartnerList');
      if (partners.length === 0) {
        partnerContainer.innerHTML = `<p class="text-xs ui-text-faint italic">Tidak ada partner tercatat pada unit ${emp.unit} (Single / Spare Slot).</p>`;
      } else {
        partnerContainer.innerHTML = partners.map(p => {
          const pStatus = p.statuses[selectedDateIdx] || '';
          const pMeta = getStatusMeta(pStatus);
          return `
            <div class="flex items-center justify-between ui-card rounded-lg px-3 py-2">
              <div class="min-w-0 pr-2">
                <p class="text-xs font-bold ui-text truncate">${p.name}</p>
                <p class="text-[11px] font-mono ui-text-faint">${p.isVacant ? 'Slot Kosong' : 'NIK: ' + p.nik}</p>
              </div>
              <span class="px-2 py-1 rounded-md text-[11px] font-mono font-extrabold shrink-0 ${pMeta.badgeClass}" title="${pMeta.label}">
                ${pStatus || '-'} • ${pMeta.label.split(' ')[0]}
              </span>
            </div>
          `;
        }).join('');
      }

      const todayCode = emp.statuses[selectedDateIdx] || '';
      const todayMeta = getStatusMeta(todayCode);
      const heroCard = document.getElementById('todayStatusHeroCard');
      heroCard.className = `rounded-2xl p-5 sm:p-6 text-white shadow-md transition-all ${todayMeta.heroClass}`;

      document.getElementById('heroSelectedDateText').textContent = DATE_HEADERS[selectedDateIdx];
      document.getElementById('heroStatusCode').textContent = todayCode || '-';
      document.getElementById('heroStatusLabel').textContent = todayMeta.label;
      document.getElementById('heroStatusShiftTime').textContent = todayMeta.shiftTime;
      document.getElementById('heroStatusDesc').textContent = todayMeta.desc;

      if (selectedDateIdx + 1 < DATE_HEADERS.length) {
        const h1Code = emp.statuses[selectedDateIdx + 1] || '';
        const h1Meta = getStatusMeta(h1Code);
        document.getElementById('h1DateLabel').textContent = DATE_HEADERS[selectedDateIdx + 1].split(' ')[0];
        document.getElementById('h1StatusLabel').textContent = h1Meta.label;
        document.getElementById('h1StatusBadge').textContent = h1Code || '-';
      } else {
        document.getElementById('h1DateLabel').textContent = 'Akhir';
        document.getElementById('h1StatusLabel').textContent = 'Periode Baru';
        document.getElementById('h1StatusBadge').textContent = '-';
      }

      if (selectedDateIdx + 2 < DATE_HEADERS.length) {
        const h2Code = emp.statuses[selectedDateIdx + 2] || '';
        const h2Meta = getStatusMeta(h2Code);
        document.getElementById('h2DateLabel').textContent = DATE_HEADERS[selectedDateIdx + 2].split(' ')[0];
        document.getElementById('h2StatusLabel').textContent = h2Meta.label;
        document.getElementById('h2StatusBadge').textContent = h2Code || '-';
      } else {
        document.getElementById('h2DateLabel').textContent = 'Akhir';
        document.getElementById('h2StatusLabel').textContent = 'Periode Baru';
        document.getElementById('h2StatusBadge').textContent = '-';
      }

      let nextOffIdx = -1;
      for (let i = selectedDateIdx; i < emp.statuses.length; i++) {
        if (emp.statuses[i] === 'OFF' || emp.statuses[i] === 'O/S') {
          nextOffIdx = i;
          break;
        }
      }
      if (nextOffIdx === selectedDateIdx) {
        document.getElementById('countdownOffMain').textContent = `Sedang Libur (${emp.statuses[nextOffIdx]})`;
        document.getElementById('countdownOffSub').textContent = `Hari ini • ${DATE_HEADERS[nextOffIdx]}`;
      } else if (nextOffIdx > selectedDateIdx) {
        const diff = nextOffIdx - selectedDateIdx;
        document.getElementById('countdownOffMain').textContent = `${diff} hari lagi (${emp.statuses[nextOffIdx]})`;
        document.getElementById('countdownOffSub').textContent = DATE_HEADERS[nextOffIdx];
      } else {
        document.getElementById('countdownOffMain').textContent = 'Tidak ada sisa OFF di periode ini';
        document.getElementById('countdownOffSub').textContent = `Hingga ${DATE_HEADERS[DATE_HEADERS.length - 1] || '-'}`;
      }

      let nextSpecialIdx = -1;
      for (let i = selectedDateIdx; i < emp.statuses.length; i++) {
        if (['C', 'P', 'IDK', 'MCU', 'ASS'].includes(emp.statuses[i])) {
          nextSpecialIdx = i;
          break;
        }
      }
      if (nextSpecialIdx === selectedDateIdx) {
        const sCode = emp.statuses[nextSpecialIdx];
        document.getElementById('countdownLeaveMain').textContent = `Sedang ${getStatusMeta(sCode).label} (${sCode})`;
        document.getElementById('countdownLeaveSub').textContent = `Hari ini • ${DATE_HEADERS[nextSpecialIdx]}`;
      } else if (nextSpecialIdx > selectedDateIdx) {
        const diff = nextSpecialIdx - selectedDateIdx;
        const sCode = emp.statuses[nextSpecialIdx];
        document.getElementById('countdownLeaveMain').textContent = `${diff} hari lagi • ${getStatusMeta(sCode).label} (${sCode})`;
        document.getElementById('countdownLeaveSub').textContent = DATE_HEADERS[nextSpecialIdx];
      } else {
        document.getElementById('countdownLeaveMain').textContent = 'Tidak ada jadwal Cuti / MCU';
        document.getElementById('countdownLeaveSub').textContent = `Hingga ${DATE_HEADERS[DATE_HEADERS.length - 1] || '-'}`;
      }

      const counts = calculateEmployeeStats(emp.statuses);
      const statCards = [
        { label: 'Day Shift (D)', val: counts.D, cls: 'bg-blue-500/10 border-blue-500/30 t-blue' },
        { label: 'Night Shift (N)', val: counts.N, cls: 'bg-indigo-500/10 border-indigo-500/30 t-indigo' },
        { label: 'OFF + O/S', val: counts.OFF_OS, cls: 'bg-emerald-500/10 border-emerald-500/30 t-emerald' },
        { label: 'Cuti (C)', val: counts.C, cls: 'bg-orange-500/10 border-orange-500/30 t-orange' },
        { label: 'Travel (P)', val: counts.P, cls: 'bg-amber-500/10 border-amber-500/30 t-amber' },
        { label: 'IDK/MCU/ASS', val: counts.PRA, cls: 'bg-cyan-500/10 border-cyan-500/30 t-cyan' },
        { label: 'Sakit/Izin/A', val: counts.ABSEN, cls: 'bg-rose-500/10 border-rose-500/30 t-rose' }
      ];
      document.getElementById('empPersonalStatsGrid').innerHTML = statCards.map(c => `
        <div class="rounded-xl border p-2.5 text-center ${c.cls}">
          <span class="text-[11px] font-bold block">${c.label}</span>
          <span class="text-lg font-extrabold font-mono tabular-nums mt-0.5 block">${c.val}</span>
        </div>
      `).join('');

      renderEmployeeCalendarGrid(emp);
      renderEmployeeDailyList(emp);
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function calculateEmployeeStats(statuses) {
      let D = 0, N = 0, OFF_OS = 0, C = 0, P = 0, PRA = 0, ABSEN = 0;
      statuses.forEach(s => {
        if (s === 'D') D++;
        else if (s === 'N') N++;
        else if (s === 'OFF' || s === 'O/S') OFF_OS++;
        else if (s === 'C') C++;
        else if (s === 'P') P++;
        else if (['IDK', 'RE', 'MCU', 'ASS', 'ORI1', 'ORI2', 'ORI3', 'ORI4', 'ORI5'].includes(s)) PRA++;
        else if (['S', 'IZ', 'RJK', 'A'].includes(s)) ABSEN++;
      });
      return { D, N, OFF_OS, C, P, PRA, ABSEN };
    }

    function syncEmpCalendarToSelectedDate() {
      const iso = ISO_DATES[selectedDateIdx];
      if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
        const [y, m] = iso.split('-').map(Number);
        empCalendarYear = y;
        empCalendarMonth = m - 1;
      }
    }

    function populateEmpYearSelector() {
      const yearSel = document.getElementById('empYearSelect');
      if (!yearSel) return;
      const yearsSet = new Set([empCalendarYear, new Date().getFullYear()]);
      ISO_DATES.forEach(iso => {
        if (iso && /^\d{4}-/.test(iso)) yearsSet.add(Number(iso.slice(0, 4)));
      });
      const years = Array.from(yearsSet).sort((a, b) => a - b);
      yearSel.innerHTML = years.map(y => `<option value="${y}">${y}</option>`).join('');
      syncEmpMonthYearSelectors();
    }

    function syncEmpMonthYearSelectors() {
      const monthSel = document.getElementById('empMonthSelect');
      const yearSel = document.getElementById('empYearSelect');
      if (monthSel) monthSel.value = String(empCalendarMonth);
      if (yearSel) {
        const hasOpt = Array.from(yearSel.options).some(o => Number(o.value) === empCalendarYear);
        if (!hasOpt) {
          const opt = document.createElement('option');
          opt.value = String(empCalendarYear);
          opt.textContent = String(empCalendarYear);
          yearSel.appendChild(opt);
        }
        yearSel.value = String(empCalendarYear);
      }
    }

    function updatePeriodLabels() {
      const firstHeader = (DATE_HEADERS[0] || '').split(' ')[0];
      const lastHeader = (DATE_HEADERS[DATE_HEADERS.length - 1] || '').split(' ')[0];
      const firstYear = ISO_DATES[0] ? ISO_DATES[0].slice(0, 4) : '';
      const lastYear = ISO_DATES[ISO_DATES.length - 1] ? ISO_DATES[ISO_DATES.length - 1].slice(0, 4) : '';
      const yearSpan = firstYear && lastYear && firstYear !== lastYear ? `${firstYear}–${lastYear}` : (lastYear || firstYear);
      const periodRange = `${firstHeader} – ${lastHeader}${yearSpan ? ' ' + yearSpan : ''}`;
      const totalDays = DATE_HEADERS.length;

      const headerSub = document.getElementById('headerPeriodSubtitle');
      if (headerSub) headerSub.textContent = `Infrastructure & Heavy Equipment • Periode ${periodRange}`;

      const topChip = document.getElementById('topBarPeriodChip');
      if (topChip && activeTopSection === 'rooster') {
        topChip.textContent = `${totalDays} Hari • ${rosterData.length} Slot`;
      }

      const recapTitle = document.getElementById('empRecapPeriodTitle');
      if (recapTitle) recapTitle.textContent = `Rekapitulasi Personal (Periode ${periodRange})`;

      const recapDays = document.getElementById('empRecapTotalDays');
      if (recapDays) recapDays.textContent = `Total ${totalDays} Hari Kalender`;

      const trendTitle = document.getElementById('chartTrendPeriodTitle');
      if (trendTitle) trendTitle.textContent = `Tren Operator Aktif Harian (${periodRange})`;

      const matrixBadge = document.getElementById('mgmtMatrixDaysBadge');
      if (matrixBadge) matrixBadge.textContent = String(totalDays);
    }

    function handleEmpMonthYearChange() {
      const monthSel = document.getElementById('empMonthSelect');
      const yearSel = document.getElementById('empYearSelect');
      if (monthSel) empCalendarMonth = parseInt(monthSel.value, 10);
      if (yearSel) empCalendarYear = parseInt(yearSel.value, 10);
      if (matchedAssignments.length > 0) {
        const emp = matchedAssignments[activeAssignmentIndex];
        renderEmployeeCalendarGrid(emp);
        renderEmployeeDailyList(emp);
      }
    }

    function stepEmpCalendarMonth(delta) {
      let nextMonth = empCalendarMonth + delta;
      let nextYear = empCalendarYear;
      while (nextMonth < 0) { nextMonth += 12; nextYear -= 1; }
      while (nextMonth > 11) { nextMonth -= 12; nextYear += 1; }
      empCalendarMonth = nextMonth;
      empCalendarYear = nextYear;
      syncEmpMonthYearSelectors();
      if (matchedAssignments.length > 0) {
        const emp = matchedAssignments[activeAssignmentIndex];
        renderEmployeeCalendarGrid(emp);
        renderEmployeeDailyList(emp);
      }
    }

    function setEmpSubView(view) {
      empSubView = view;
      const btnCal = document.getElementById('btnEmpSubCal');
      const btnList = document.getElementById('btnEmpSubList');
      const calDiv = document.getElementById('empCalendarSubView');
      const listDiv = document.getElementById('empListSubView');

      if (view === 'calendar') {
        btnCal.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white shadow-xs transition flex items-center gap-1.5 focus-ring';
        btnList.className = 'px-3 py-1.5 rounded-lg text-xs font-bold ui-text-muted transition flex items-center gap-1.5 focus-ring';
        calDiv.classList.remove('hidden');
        listDiv.classList.add('hidden');
      } else {
        btnList.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white shadow-xs transition flex items-center gap-1.5 focus-ring';
        btnCal.className = 'px-3 py-1.5 rounded-lg text-xs font-bold ui-text-muted transition flex items-center gap-1.5 focus-ring';
        listDiv.classList.remove('hidden');
        calDiv.classList.add('hidden');
      }
    }

    function renderEmployeeCalendarGrid(emp) {
      const grid = document.getElementById('empCalendarGrid');
      const daysCount = new Date(empCalendarYear, empCalendarMonth + 1, 0).getDate();
      const leadingBlanks = new Date(empCalendarYear, empCalendarMonth, 1).getDay();
      const monthPrefix = `${empCalendarYear}-${pad2(empCalendarMonth + 1)}-`;

      const isoToIdx = new Map();
      ISO_DATES.forEach((iso, idx) => {
        if (iso) isoToIdx.set(iso, idx);
      });

      let html = '';
      let plottedCount = 0;

      for (let b = 0; b < leadingBlanks; b++) {
        html += `<div class="rounded-xl ui-subtle opacity-45 min-h-[68px] sm:min-h-[82px]"></div>`;
      }

      for (let dayNum = 1; dayNum <= daysCount; dayNum++) {
        const iso = `${monthPrefix}${pad2(dayNum)}`;
        const globalIdx = isoToIdx.has(iso) ? isoToIdx.get(iso) : -1;

        if (globalIdx >= 0) {
          plottedCount++;
          const code = emp.statuses[globalIdx] || '';
          const meta = getStatusMeta(code);
          const isSelected = globalIdx === selectedDateIdx;

          html += `
            <button
              type="button"
              onclick="document.getElementById('globalDateSelect').value=${globalIdx}; handleDateChange(${globalIdx})"
              title="${DATE_HEADERS[globalIdx]} — ${meta.label} (${meta.shiftTime})"
              class="text-left rounded-xl p-1.5 sm:p-2.5 border transition flex flex-col justify-between min-h-[68px] sm:min-h-[84px] focus-ring ${
                isSelected
                  ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/15 shadow-sm'
                  : 'ui-card hover:border-blue-500'
              }"
            >
              <div class="flex items-center justify-between w-full">
                <span class="text-xs sm:text-sm font-extrabold tabular-nums ${isSelected ? 't-amber' : 'ui-text'}">${dayNum}</span>
                ${isSelected ? '<span aria-hidden="true" class="w-2 h-2 rounded-full bg-amber-500"></span>' : ''}
              </div>
              <div class="mt-1.5 w-full">
                <span class="block w-full text-center py-1 rounded-lg text-[11px] sm:text-xs font-mono font-extrabold ${meta.badgeClass}">
                  ${code || '-'}
                </span>
                <span class="hidden sm:block text-[10px] ui-text-faint truncate mt-1 text-center">${meta.label}</span>
              </div>
            </button>
          `;
        } else {
          html += `
            <div
              title="${dayNum} ${MONTH_NAMES_ID[empCalendarMonth]} ${empCalendarYear} — Belum Terjadwal di ORI"
              class="text-left rounded-xl p-1.5 sm:p-2.5 border border-dashed ui-border ui-subtle flex flex-col justify-between min-h-[68px] sm:min-h-[84px] opacity-65"
            >
              <div class="flex items-center justify-between w-full">
                <span class="text-xs sm:text-sm font-bold ui-text-faint tabular-nums">${dayNum}</span>
              </div>
              <div class="mt-1.5 w-full">
                <span class="block w-full text-center py-1 rounded-lg text-[11px] sm:text-xs font-mono font-bold ui-text-faint">
                  -
                </span>
                <span class="hidden sm:block text-[10px] ui-text-faint truncate mt-1 text-center">Belum Plot</span>
              </div>
            </div>
          `;
        }
      }

      if (plottedCount === 0) {
        html = `
          <div class="col-span-7 mb-2 px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/35 t-amber text-xs font-semibold text-center">
            Belum ada jadwal roster yang ter-plot di sheet ORI untuk bulan ${MONTH_NAMES_ID[empCalendarMonth]} ${empCalendarYear}.
          </div>
        ` + html;
      }

      grid.innerHTML = html;
    }

    function renderEmployeeDailyList(emp) {
      const container = document.getElementById('empListSubView');
      const monthPrefix = `${empCalendarYear}-${pad2(empCalendarMonth + 1)}-`;
      const monthEntries = [];

      DATE_HEADERS.forEach((dateStr, idx) => {
        const iso = ISO_DATES[idx] || '';
        if (!iso || iso.startsWith(monthPrefix)) {
          monthEntries.push({ dateStr, idx });
        }
      });

      if (monthEntries.length === 0) {
        container.innerHTML = `
          <div class="p-8 text-center text-xs sm:text-sm ui-text-muted">
            Belum ada jadwal roster yang ter-plot untuk bulan <strong class="ui-text">${MONTH_NAMES_ID[empCalendarMonth]} ${empCalendarYear}</strong>.
          </div>
        `;
        return;
      }

      container.innerHTML = monthEntries.map(({ dateStr, idx }) => {
        const code = emp.statuses[idx] || '';
        const meta = getStatusMeta(code);
        const isSelected = idx === selectedDateIdx;
        return `
          <button
            type="button"
            onclick="document.getElementById('globalDateSelect').value=${idx}; handleDateChange(${idx})"
            class="w-full text-left px-4 sm:px-5 py-3 flex items-center justify-between transition focus-ring ${
              isSelected ? 'bg-amber-500/15 border-l-4 border-l-amber-500' : 'hover:bg-blue-500/5'
            }"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span class="text-xs sm:text-sm font-mono font-bold ui-text w-28 shrink-0 tabular-nums">${dateStr}</span>
              <div class="min-w-0">
                <p class="text-xs sm:text-sm font-bold ui-text truncate">${meta.label}</p>
                <p class="text-[11px] ui-text-faint truncate">${meta.shiftTime}</p>
              </div>
            </div>
            <span class="px-3 py-1 rounded-lg text-xs font-mono font-extrabold shrink-0 ${meta.badgeClass}">
              ${code || '-'}
            </span>
          </button>
        `;
      }).join('');
    }

    // -------------------------------------------------------------------------
    // 8. MODE 2: MANAGEMENT & SUPERVISOR ROSTER PER JABATAN
    // -------------------------------------------------------------------------
    function renderManagementView() {
      renderRoleFilterPills();
      const filteredRows = getFilteredManagementRows();
      updateManagementKPIs(filteredRows);
      renderManagementCharts();

      document.getElementById('mgmtFilteredCount').textContent = filteredRows.length;
      document.getElementById('mgmtTotalRowsCount').textContent = rosterData.length;

      if (mgmtSubView === 'matrix') {
        renderRosterMatrixTable(filteredRows);
      } else {
        renderMonthlyRecapTable(filteredRows);
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
