    function renderRoleFilterPills() {
      const container = document.getElementById('roleFilterPills');
      container.innerHTML = ROLE_CATEGORIES
        .filter(cat => cat.id === 'ALL' || rosterData.some(r => r.role === cat.id))
        .map(cat => {
        const count = cat.id === 'ALL'
          ? rosterData.length
          : rosterData.filter(r => r.role === cat.id).length;
        const isActive = selectedRoleFilter === cat.id;

        return `
          <button
            type="button"
            onclick="selectRoleFilter('${cat.id}')"
            aria-pressed="${isActive}"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition focus-ring ${
              isActive
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'ui-subtle ui-text-secondary hover:border-blue-500'
            }"
          >
            <span>${cat.label}</span>
            <span class="px-1.5 py-0.5 rounded-md text-[10px] font-mono tabular-nums ${
              isActive ? 'bg-white/20 text-white font-extrabold' : 'ui-card ui-text-muted'
            }">${count}</span>
          </button>
        `;
      }).join('');

      document.getElementById('activeRoleSummaryText').textContent =
        selectedRoleFilter === 'ALL' ? `Menampilkan Semua Jabatan (${rosterData.length} Slot)` : `Filter Aktif: ${selectedRoleFilter}`;
    }

    function selectRoleFilter(roleId) {
      selectedRoleFilter = roleId;
      renderManagementView();
    }

    function handleMgmtFilterChange() {
      mgmtSearchQuery = document.getElementById('mgmtSearchInput').value.trim().toLowerCase();
      mgmtStatusFilter = document.getElementById('mgmtStatusFilter').value;
      renderManagementView();
    }

    function getFilteredManagementRows() {
      return rosterData.filter(row => {
        if (selectedRoleFilter !== 'ALL' && row.role !== selectedRoleFilter) return false;

        if (mgmtSearchQuery) {
          const hay = `${row.name} ${row.nik} ${row.unit} ${row.role}`.toLowerCase();
          if (!hay.includes(mgmtSearchQuery)) return false;
        }

        const st = row.statuses[selectedDateIdx] || '';
        if (mgmtStatusFilter !== 'ALL') {
          if (mgmtStatusFilter === 'D' && st !== 'D') return false;
          if (mgmtStatusFilter === 'N' && st !== 'N') return false;
          if (mgmtStatusFilter === 'LIBUR' && !['OFF', 'O/S'].includes(st)) return false;
          if (mgmtStatusFilter === 'CUTI' && !['C', 'P'].includes(st)) return false;
          if (mgmtStatusFilter === 'PRA' && !['IDK', 'RE', 'MCU', 'ASS', 'ORI1', 'ORI2', 'ORI3', 'ORI4', 'ORI5'].includes(st)) return false;
          if (mgmtStatusFilter === 'ABSEN' && !['S', 'IZ', 'RJK', 'A'].includes(st)) return false;
          if (mgmtStatusFilter === 'VACANT' && !(row.isVacant || st === 'R' || st === '')) return false;
        }

        return true;
      });
    }

    function updateManagementKPIs() {
      const roleRows = selectedRoleFilter === 'ALL'
        ? rosterData
        : rosterData.filter(r => r.role === selectedRoleFilter);

      const totalSlots = roleRows.length;
      const vacantCount = roleRows.filter(r => r.isVacant).length;
      const activeCount = totalSlots - vacantCount;

      let dayCount = 0, nightCount = 0, offCount = 0, leaveCount = 0, specialCount = 0;

      roleRows.forEach(r => {
        const st = r.statuses[selectedDateIdx] || '';
        if (st === 'D') dayCount++;
        else if (st === 'N') nightCount++;
        else if (st === 'OFF' || st === 'O/S') offCount++;
        else if (st === 'C' || st === 'P') leaveCount++;
        else if (st !== '') specialCount++;
      });

      document.getElementById('kpiTotalCount').textContent = totalSlots;
      document.getElementById('kpiTotalSub').textContent = `${activeCount} Aktif • ${vacantCount} Vacant`;
      document.getElementById('kpiDayCount').textContent = dayCount;
      document.getElementById('kpiNightCount').textContent = nightCount;
      document.getElementById('kpiOffCount').textContent = offCount;
      document.getElementById('kpiLeaveCount').textContent = leaveCount;
      document.getElementById('kpiSpecialCount').textContent = specialCount;
    }

    function toggleChartsVisibility() {
      chartsVisible = !chartsVisible;
      const container = document.getElementById('chartsGridContainer');
      const btn = document.getElementById('btnToggleCharts');
      if (chartsVisible) {
        container.classList.remove('hidden');
        btn.innerHTML = `<span>Sembunyikan Grafik</span><i data-lucide="chevron-up" aria-hidden="true" class="w-4 h-4"></i>`;
        renderManagementCharts();
      } else {
        container.classList.add('hidden');
        btn.innerHTML = `<span>Tampilkan Grafik</span><i data-lucide="chevron-down" aria-hidden="true" class="w-4 h-4"></i>`;
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function renderManagementCharts() {
      if (!chartsVisible) return;
      document.getElementById('chartDeptDateLabel').textContent = DATE_HEADERS[selectedDateIdx];
      const pal = getChartPalette();

      const jobCats = ROLE_CATEGORIES.filter(c => c.id !== 'ALL');
      const deptLabels = jobCats.map(c => c.short);
      const daySeries = [];
      const nightSeries = [];
      const offSeries = [];
      const otherSeries = [];

      jobCats.forEach(cat => {
        const members = rosterData.filter(r => r.role === cat.id);
        let d = 0, n = 0, o = 0, oth = 0;
        members.forEach(m => {
          const st = m.statuses[selectedDateIdx] || '';
          if (st === 'D') d++;
          else if (st === 'N') n++;
          else if (st === 'OFF' || st === 'O/S') o++;
          else if (st !== '') oth++;
        });
        daySeries.push(d);
        nightSeries.push(n);
        offSeries.push(o);
        otherSeries.push(oth);
      });

      const ctxDept = document.getElementById('deptDistributionChart').getContext('2d');
      if (deptChartInstance) deptChartInstance.destroy();
      deptChartInstance = new Chart(ctxDept, {
        type: 'bar',
        data: {
          labels: deptLabels,
          datasets: [
            { label: 'Day (D)', data: daySeries, backgroundColor: '#2563EB', borderRadius: 4 },
            { label: 'Night (N)', data: nightSeries, backgroundColor: '#4338CA', borderRadius: 4 },
            { label: 'Libur (OFF/OS)', data: offSeries, backgroundColor: '#16A34A', borderRadius: 4 },
            { label: 'Cuti / Khusus', data: otherSeries, backgroundColor: '#EA580C', borderRadius: 4 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, color: pal.legendColor, font: { size: 11, family: 'Inter' } }
            }
          },
          scales: {
            x: {
              stacked: true,
              ticks: { color: pal.tickColor, font: { size: 10, family: 'Inter' } },
              grid: { display: false }
            },
            y: {
              stacked: true,
              beginAtZero: true,
              ticks: { stepSize: 5, color: pal.tickColor, font: { size: 10, family: 'JetBrains Mono' } },
              grid: { color: pal.gridColor }
            }
          }
        }
      });

      const trendRows = selectedRoleFilter === 'ALL'
        ? rosterData
        : rosterData.filter(r => r.role === selectedRoleFilter);

      const shortDateLabels = DATE_HEADERS.map(d => d.split(' ')[0]);
      const dailyDayTrend = [];
      const dailyNightTrend = [];

      for (let i = 0; i < DATE_HEADERS.length; i++) {
        let dCount = 0, nCount = 0;
        trendRows.forEach(r => {
          if (r.statuses[i] === 'D') dCount++;
          else if (r.statuses[i] === 'N') nCount++;
        });
        dailyDayTrend.push(dCount);
        dailyNightTrend.push(nCount);
      }

      const ctxTrend = document.getElementById('dailyTrendChart').getContext('2d');
      if (trendChartInstance) trendChartInstance.destroy();
      trendChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: shortDateLabels,
          datasets: [
            {
              label: 'Day Shift (D)',
              data: dailyDayTrend,
              borderColor: '#3B82F6',
              backgroundColor: 'rgba(59, 130, 246, 0.14)',
              borderWidth: 2,
              pointRadius: 1.5,
              tension: 0.25,
              fill: true
            },
            {
              label: 'Night Shift (N)',
              data: dailyNightTrend,
              borderColor: '#6366F1',
              backgroundColor: 'rgba(99, 102, 241, 0.12)',
              borderWidth: 2,
              pointRadius: 1.5,
              tension: 0.25,
              fill: true
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, color: pal.legendColor, font: { size: 11, family: 'Inter' } }
            }
          },
          scales: {
            x: {
              ticks: { maxTicksLimit: 12, color: pal.tickColor, font: { size: 10, family: 'JetBrains Mono' } },
              grid: { display: false }
            },
            y: {
              beginAtZero: true,
              ticks: { color: pal.tickColor, font: { size: 10, family: 'JetBrains Mono' } },
              grid: { color: pal.gridColor }
            }
          }
        }
      });
    }

    function setMgmtSubView(view) {
      mgmtSubView = view;
      const btnMat = document.getElementById('btnMgmtMatrix');
      const btnRec = document.getElementById('btnMgmtRecap');
      const matDiv = document.getElementById('mgmtMatrixContainer');
      const recDiv = document.getElementById('mgmtRecapContainer');
      const btnFocus = document.getElementById('btnFocusActiveCol');

      if (view === 'matrix') {
        btnMat.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white shadow-xs transition focus-ring';
        btnRec.className = 'px-3 py-1.5 rounded-lg text-xs font-bold ui-text-muted transition focus-ring';
        matDiv.classList.remove('hidden');
        recDiv.classList.add('hidden');
        btnFocus.classList.remove('hidden');
      } else {
        btnRec.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white shadow-xs transition focus-ring';
        btnMat.className = 'px-3 py-1.5 rounded-lg text-xs font-bold ui-text-muted transition focus-ring';
        recDiv.classList.remove('hidden');
        matDiv.classList.add('hidden');
        btnFocus.classList.add('hidden');
      }
      renderManagementView();
    }

    // Keep the original header and identity cells for sticky positioning and row sizing.
    let matrixWindow;
    function renderRosterMatrixTable(rows) {
      const thead = document.getElementById('mgmtMatrixHead');
      const tbody = document.getElementById('mgmtMatrixBody');

      const box = document.getElementById('mgmtMatrixContainer');
      const key = JSON.stringify([selectedDateIdx, DATE_HEADERS, rows]);
      if (matrixWindow?.key === key && tbody.firstElementChild) {
        matrixWindow.paint();
        return;
      }
      matrixWindow?.dispose();
      matrixWindow = null;
      const previousTop = box.scrollTop;
      const previousLeft = box.scrollLeft;
      let headHtml = `<tr>
        <th class="sticky-col-unit matrix-head-sticky py-2.5 px-2.5 w-24 md:w-28 font-bold border-r border-slate-800">Unit / Jabatan</th>
        <th class="sticky-col-name matrix-head-sticky py-2.5 px-3 min-w-[165px] sm:min-w-[205px] font-bold border-r border-slate-700">Karyawan &amp; NIK</th>`;

      DATE_HEADERS.forEach((dStr, idx) => {
        const parts = dStr.split(' ');
        const datePart = parts[0] || dStr;
        const dayPart = parts[1] || '';
        const isSelected = idx === selectedDateIdx;
        const isSun = dayPart === '(Min)';
        headHtml += `
          <th
            id="matrixColHeader_${idx}"
            onclick="document.getElementById('globalDateSelect').value=${idx}; handleDateChange(${idx})"
            class="py-2 px-1.5 text-center min-w-[46px] cursor-pointer select-none border-r border-slate-800/80 transition ${
              isSelected
                ? 'bg-amber-500 text-slate-950 font-black'
                : isSun
                  ? 'bg-slate-800 text-rose-300 hover:bg-slate-700'
                  : 'hover:bg-slate-800 text-slate-200'
            }"
            title="Klik untuk aktifkan tanggal ${dStr}"
          >
            <div class="text-[9px] opacity-85 leading-none">${dayPart.replace(/[()]/g, '')}</div>
            <div class="text-[11px] font-mono font-bold mt-0.5 leading-none tabular-nums">${datePart}</div>
          </th>
        `;
      });
      headHtml += `</tr>`;
      thead.innerHTML = headHtml;

      if (rows.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="${DATE_HEADERS.length + 2}" class="py-10 text-center ui-text-faint text-sm">
              Tidak ada data karyawan yang cocok dengan kombinasi filter saat ini.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = rows.map(row => {
        const rowCls = row.isVacant ? 'matrix-row-vacant' : 'matrix-row-normal';
        let cellsHtml = `
          <tr onclick="openEmployeeDetailModal(${row.id})" class="group cursor-pointer transition ${rowCls}">
            <td class="sticky-col-unit py-2 px-2.5 border-r ui-border">
              <span class="font-mono font-extrabold ui-text block text-xs tabular-nums">${row.unit}</span>
              <span class="text-[10px] font-semibold ui-text-faint block truncate max-w-[85px] md:max-w-[100px]">${row.roleShort}</span>
            </td>
            <td class="sticky-col-name py-2 px-3 border-r ui-border">
              <p class="font-bold text-xs truncate max-w-[155px] sm:max-w-[195px] ${row.isVacant ? 't-rose italic' : 'ui-text'}">${row.name}</p>
              <p class="text-[10px] font-mono ui-text-faint tabular-nums">${row.isVacant ? 'VACANT SLOT' : row.nik}</p>
            </td>
        `;

        return cellsHtml + '<td colspan="' + DATE_HEADERS.length + '"></td></tr>';
      }).join('');

      const lines = Array.from(tbody.rows);
      const headers = Array.from(thead.rows[0].cells).slice(2);
      const count = headers.length;
      const gap = n => n ? '<td aria-hidden="true" colspan="' + n + '"></td>' : '';

      function fill(line, row, start, end) {
        let cellsHtml = gap(start);
        for (let idx = start; idx < end; idx++) {
          const st = row.statuses[idx];
          const meta = getStatusMeta(st);
          const isSelected = idx === selectedDateIdx;
          cellsHtml += `
            <td class="p-1 text-center border-r ui-border" style="${isSelected ? 'background-color: var(--table-active-col);' : ''}">
              <span class="inline-flex items-center justify-center w-9 h-6 rounded-md text-[10px] font-mono font-extrabold ${meta.badgeClass} ${isSelected ? 'ring-2 ring-amber-500' : ''}">
                ${st || '-'}
              </span>
            </td>
          `;
        }
        const range = document.createRange();
        range.setStartAfter(line.cells[1]);
        range.setEnd(line, line.childNodes.length);
        range.deleteContents();
        line.insertAdjacentHTML('beforeend', cellsHtml + gap(count - end));
      }

      let first = 0, last = 0, left = -1, right = -1;
      function paint() {
        if (!box.clientWidth || !count) return;
        const x = box.scrollLeft;
        const width = box.clientWidth - headers[0].offsetLeft;
        const y = box.scrollTop;
        const bottom = y + box.clientHeight;
        const size = headers[0].offsetWidth || 46;
        const start = Math.max(0, Math.floor(x / size) - 6);
        const end = Math.min(count, Math.ceil((x + Math.max(width, size)) / size) + 6);
        let lo = 0, hi = lines.length;
        while (lo < hi && lines[lo].offsetTop + lines[lo].offsetHeight < y - 220) lo++;
        while (hi > lo && lines[hi - 1].offsetTop > bottom + 220) hi--;
        const shift = left < 0 || start + 4 < left || end - 4 > right;
        for (let i = first; i < last; i++) {
          if (i < lo || i >= hi) fill(lines[i], rows[i], 0, 0);
        }
        if (shift) { left = start; right = end; }
        for (let i = lo; i < hi; i++) {
          if (shift || i < first || i >= last) fill(lines[i], rows[i], left, right);
        }
        first = lo;
        last = hi;
      }
      const observer = new ResizeObserver(paint);
      observer.observe(box);
      observer.observe(tbody);
      box.addEventListener('scroll', paint, { passive: true });
      matrixWindow = { key, paint, dispose() {
        box.removeEventListener('scroll', paint);
        observer.disconnect();
      }};
      box.scrollTop = previousTop;
      box.scrollLeft = previousLeft;
      paint();
    }

    function scrollToActiveDateColumn() {
      const container = document.getElementById('mgmtMatrixContainer');
      const targetTh = document.getElementById(`matrixColHeader_${selectedDateIdx}`);
      if (!container || !targetTh) return;

      const stickyWidth = window.innerWidth >= 768 ? 321 : (window.innerWidth >= 640 ? 301 : 261);
      const targetOffset = targetTh.offsetLeft - stickyWidth - (container.clientWidth - stickyWidth) / 2 + targetTh.offsetWidth / 2;
      container.scrollTo({ left: Math.max(0, targetOffset), behavior: 'smooth' });
    }

    function renderMonthlyRecapTable(rows) {
      const tbody = document.getElementById('mgmtRecapBody');
      if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="12" class="py-10 text-center ui-text-faint">Tidak ada data yang cocok dengan filter.</td></tr>`;
        return;
      }

      tbody.innerHTML = rows.map(row => {
        const s = calculateEmployeeStats(row.statuses);
        const alpaCount = row.statuses.filter(x => x === 'A').length;
        return `
          <tr onclick="openEmployeeDetailModal(${row.id})" class="cursor-pointer hover:bg-blue-500/10 transition ${row.isVacant ? 'opacity-80' : ''}">
            <td class="py-2.5 px-3 font-semibold ui-text-secondary whitespace-nowrap">${row.roleShort}</td>
            <td class="py-2.5 px-3 font-mono font-bold ui-text whitespace-nowrap tabular-nums">${row.unit}</td>
            <td class="py-2.5 px-3 font-mono ui-text-muted whitespace-nowrap tabular-nums">${row.nik || '-'}</td>
            <td class="py-2.5 px-3 font-bold ${row.isVacant ? 't-rose italic' : 'ui-text'} whitespace-nowrap">${row.name}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold t-blue bg-blue-500/10 tabular-nums">${s.D}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold t-indigo bg-indigo-500/10 tabular-nums">${s.N}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold t-emerald bg-emerald-500/10 tabular-nums">${s.OFF_OS}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold t-orange bg-orange-500/10 tabular-nums">${s.C}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold t-amber bg-amber-500/10 tabular-nums">${s.P}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold t-cyan bg-cyan-500/10 tabular-nums">${s.PRA}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold t-rose bg-rose-500/10 tabular-nums">${s.ABSEN - alpaCount}</td>
            <td class="py-2.5 px-2.5 text-center font-mono font-bold tabular-nums ${alpaCount > 0 ? 'text-white bg-rose-900' : 'ui-text-faint'}">${alpaCount}</td>
          </tr>
        `;
      }).join('');
    }

    // -------------------------------------------------------------------------
    // 9. MODALS: LEGEND, CSV IMPORT/SYNC, & EMPLOYEE DETAIL MODAL
    // -------------------------------------------------------------------------
    function renderLegendModalContent() {
      const container = document.getElementById('legendModalBody');
      container.innerHTML = LEGEND_ITEMS.map(item => `
        <div class="flex items-start gap-3 p-3 rounded-xl ui-subtle">
          <span style="background-color: ${item.hex}" class="px-2.5 py-1.5 rounded-lg text-white font-mono font-extrabold text-xs shrink-0 min-w-[58px] text-center shadow-2xs">
            ${item.code}
          </span>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <h4 class="text-xs font-extrabold ui-text">${item.name}</h4>
              <span class="text-[10px] px-1.5 py-0.5 rounded ui-card ui-text-muted font-semibold">${item.cat}</span>
            </div>
            <p class="text-[11px] ui-text-muted mt-0.5 leading-relaxed">${item.desc}</p>
          </div>
        </div>
      `).join('');
    }

    function openLegendModal() {
      document.getElementById('legendModal').classList.remove('hidden');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
    function closeLegendModal() {
      document.getElementById('legendModal').classList.add('hidden');
    }

    function openImportModal() {
      const urlInput = document.getElementById('appsScriptUrlInput');
      if (urlInput) urlInput.value = getActiveAppsScriptUrl();
      document.getElementById('csvImportTextarea').value = RAW_ROSTER_DATA;
      document.getElementById('importModal').classList.remove('hidden');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
    function closeImportModal() {
      document.getElementById('importModal').classList.add('hidden');
    }

    function applyCsvImport() {
      const text = document.getElementById('csvImportTextarea').value.trim();
      if (!text) {
        showToast('Kolom data CSV tidak boleh kosong.', 'warning');
        return;
      }
      const parsedObj = parseRosterTextWithMeta(text);
      if (parsedObj.rows.length === 0) {
        showToast('Format data tidak valid. Pastikan minimal ada 1 baris jadwal.', 'error');
        return;
      }
      applyParsedDataset(parsedObj);
      closeImportModal();
      if (searchedNik) executeNikSearch(true);
      refreshAllViews();
      showToast(`Berhasil memuat ${rosterData.length} baris jadwal roster (${DATE_HEADERS.length} hari)!`, 'success');
    }

    function resetToDefaultDataset() {
      document.getElementById('csvImportTextarea').value = RAW_ROSTER_DATA;
      applyParsedDataset(parseRosterTextWithMeta(RAW_ROSTER_DATA));
      if (searchedNik) executeNikSearch(true);
      refreshAllViews();
      showToast('Data dikembalikan ke 92 baris bawaan ORI.', 'info');
    }

    function exportCurrentCsv() {
      const header = ['SETTING UNIT', 'JABATAN', 'NIK', 'NAMA KARYAWAN', ...DATE_HEADERS].join(',');
      const lines = rosterData.map(r => {
        return [
          `"${r.unit}"`,
          `"${r.role}"`,
          `"${r.nik}"`,
          `"${r.name}"`,
          ...r.statuses.map(s => `"${s}"`)
        ].join(',');
      });
      const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ORI_Rooster_INFRA_${DATE_HEADERS[selectedDateIdx].split(' ')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('File CSV berhasil diunduh.', 'success');
    }

    let activeDetailModalRowId = null;
    let activeDetailModalYm = '';

    function getDetailModalAvailableMonths() {
      const seen = new Set();
      const months = [];
      ISO_DATES.forEach(iso => {
        if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
          const ym = iso.slice(0, 7);
          if (!seen.has(ym)) {
            seen.add(ym);
            const [y, m] = ym.split('-').map(Number);
            months.push({ ym, label: `${MONTH_NAMES_ID[m - 1]} ${y}` });
          }
        }
      });
      return months;
    }

    function openEmployeeDetailModal(rowId) {
      const emp = rosterData.find(r => r.id === rowId);
      if (!emp) return;

      activeDetailModalRowId = rowId;
      const months = getDetailModalAvailableMonths();
      const activeIso = ISO_DATES[selectedDateIdx] || '';
      const activeYm = /^\d{4}-\d{2}-\d{2}$/.test(activeIso) ? activeIso.slice(0, 7) : '';
      activeDetailModalYm = months.some(m => m.ym === activeYm)
        ? activeYm
        : (months[0] ? months[0].ym : 'ALL');

      document.getElementById('modalEmpRole').textContent = `${emp.role} • Unit ${emp.unit}`;
      document.getElementById('modalEmpName').textContent = `${emp.name} ${emp.nik ? '(NIK: ' + emp.nik + ')' : '(Vacant)'}`;

      renderEmployeeDetailModalBody();

      const selfBtn = document.getElementById('btnOpenInSelfService');
      if (emp.isVacant || !emp.nik) {
        selfBtn.classList.add('hidden');
      } else {
        selfBtn.classList.remove('hidden');
        selfBtn.onclick = () => {
          closeEmployeeDetailModal();
          switchMainMode('employee');
          quickSelectNik(emp.nik);
        };
      }

      document.getElementById('employeeDetailModal').classList.remove('hidden');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function handleDetailModalMonthChange(ym) {
      activeDetailModalYm = ym;
      renderEmployeeDetailModalBody();
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function stepDetailModalMonth(delta) {
      const months = getDetailModalAvailableMonths();
      if (!months.length) return;
      if (activeDetailModalYm === 'ALL') {
        activeDetailModalYm = delta > 0 ? months[0].ym : months[months.length - 1].ym;
      } else {
        const idx = months.findIndex(m => m.ym === activeDetailModalYm);
        const nextIdx = idx + delta;
        if (nextIdx >= 0 && nextIdx < months.length) {
          activeDetailModalYm = months[nextIdx].ym;
        }
      }
      renderEmployeeDetailModalBody();
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function renderEmployeeDetailModalBody() {
      const emp = rosterData.find(r => r.id === activeDetailModalRowId);
      if (!emp) return;

      const todaySt = emp.statuses[selectedDateIdx] || '';
      const todayMeta = getStatusMeta(todaySt);
      const months = getDetailModalAvailableMonths();

      const filteredIndices = [];
      DATE_HEADERS.forEach((_, idx) => {
        const iso = ISO_DATES[idx] || '';
        if (activeDetailModalYm === 'ALL' || iso.startsWith(activeDetailModalYm)) {
          filteredIndices.push(idx);
        }
      });

      const filteredStatuses = filteredIndices.map(idx => emp.statuses[idx] || '');
      const stats = calculateEmployeeStats(filteredStatuses);

      const selectedMonthObj = months.find(m => m.ym === activeDetailModalYm);
      const periodHeading = activeDetailModalYm === 'ALL'
        ? `Semua Periode (${filteredIndices.length} Hari)`
        : `Jadwal Bulan ${selectedMonthObj ? selectedMonthObj.label : activeDetailModalYm} (${filteredIndices.length} Hari)`;

      const currentMonthIdx = months.findIndex(m => m.ym === activeDetailModalYm);
      const canPrev = activeDetailModalYm !== 'ALL' && currentMonthIdx > 0;
      const canNext = activeDetailModalYm !== 'ALL' && currentMonthIdx >= 0 && currentMonthIdx < months.length - 1;

      const monthOptionsHtml = months.map(m =>
        `<option value="${m.ym}" ${m.ym === activeDetailModalYm ? 'selected' : ''}>${m.label}</option>`
      ).join('') + `<option value="ALL" ${activeDetailModalYm === 'ALL' ? 'selected' : ''}>Semua Periode (${DATE_HEADERS.length} Hari)</option>`;

      const miniGridHtml = filteredIndices.map(idx => {
        const dStr = DATE_HEADERS[idx];
        const st = emp.statuses[idx] || '';
        const m = getStatusMeta(st);
        const isSel = idx === selectedDateIdx;
        return `
          <div class="p-1.5 rounded-lg border text-center ${isSel ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/15' : 'ui-card'}">
            <span class="text-[9px] font-mono ui-text-faint block leading-none tabular-nums">${dStr.split(' ')[0]}</span>
            <span class="mt-1 inline-block w-full py-0.5 rounded text-[10px] font-mono font-bold ${m.badgeClass}">${st || '-'}</span>
          </div>
        `;
      }).join('');

      document.getElementById('employeeDetailModalBody').innerHTML = `
        <div class="rounded-xl p-4 text-white ${todayMeta.heroClass} flex items-center justify-between">
          <div>
            <span class="text-[11px] uppercase tracking-wider text-white/85 font-bold">Status ${DATE_HEADERS[selectedDateIdx]}</span>
            <h4 class="font-display text-lg font-extrabold mt-0.5">${todayMeta.label} (${todaySt || '-'})</h4>
            <p class="text-xs text-white/90">${todayMeta.shiftTime}</p>
          </div>
          <span class="text-3xl font-mono font-black bg-white/20 px-3.5 py-2 rounded-xl tabular-nums">${todaySt || '-'}</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 ui-subtle rounded-xl p-2.5">
          <div class="flex items-center gap-1.5 text-xs font-bold ui-text-secondary">
            <i data-lucide="calendar" aria-hidden="true" class="w-4 h-4 t-blue shrink-0"></i>
            <span>Tampilan Bulan:</span>
          </div>
          <div class="inline-flex items-center gap-1 ui-card rounded-lg p-1">
            <button type="button" onclick="stepDetailModalMonth(-1)" ${canPrev ? '' : 'disabled'} aria-label="Bulan Sebelumnya" class="px-2 py-1 rounded text-xs font-bold focus-ring ${canPrev ? 'ui-text hover:bg-blue-500/10' : 'ui-text-faint opacity-40 cursor-not-allowed'}" title="Bulan Sebelumnya">&lsaquo;</button>
            <select id="detailModalMonthSelect" onchange="handleDetailModalMonthChange(this.value)" aria-label="Pilih Bulan Detail" class="bg-transparent text-xs font-bold ui-text px-1.5 py-1 outline-none cursor-pointer">
              ${monthOptionsHtml}
            </select>
            <button type="button" onclick="stepDetailModalMonth(1)" ${canNext ? '' : 'disabled'} aria-label="Bulan Berikutnya" class="px-2 py-1 rounded text-xs font-bold focus-ring ${canNext ? 'ui-text hover:bg-blue-500/10' : 'ui-text-faint opacity-40 cursor-not-allowed'}" title="Bulan Berikutnya">&rsaquo;</button>
          </div>
        </div>

        <div class="grid grid-cols-4 gap-2 text-center">
          <div class="bg-blue-500/10 border border-blue-500/30 rounded-xl p-2">
            <span class="text-[10px] font-bold t-blue block">Day (D)</span>
            <span class="text-base font-mono font-extrabold t-blue tabular-nums">${stats.D}</span>
          </div>
          <div class="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-2">
            <span class="text-[10px] font-bold t-indigo block">Night (N)</span>
            <span class="text-base font-mono font-extrabold t-indigo tabular-nums">${stats.N}</span>
          </div>
          <div class="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-2">
            <span class="text-[10px] font-bold t-emerald block">OFF / O/S</span>
            <span class="text-base font-mono font-extrabold t-emerald tabular-nums">${stats.OFF_OS}</span>
          </div>
          <div class="bg-orange-500/10 border border-orange-500/30 rounded-xl p-2">
            <span class="text-[10px] font-bold t-orange block">Cuti (C)</span>
            <span class="text-base font-mono font-extrabold t-orange tabular-nums">${stats.C}</span>
          </div>
        </div>

        <div>
          <h5 class="text-xs font-extrabold ui-text-secondary mb-2">${periodHeading}</h5>
          <div class="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
            ${miniGridHtml}
          </div>
        </div>
      `;
    }

    function closeEmployeeDetailModal() {
      document.getElementById('employeeDetailModal').classList.add('hidden');
    }

    // -------------------------------------------------------------------------
    // 10. NON-BLOCKING TOAST NOTIFICATION HELPER
    // -------------------------------------------------------------------------
    function showToast(message, type = 'info') {
      const container = document.getElementById('toastContainer');
      const colors = {
        success: 'bg-emerald-900 text-white border-emerald-700',
        warning: 'bg-amber-900 text-white border-amber-700',
        error: 'bg-rose-900 text-white border-rose-700',
        info: 'bg-slate-900 text-white border-slate-700'
      };
      const toast = document.createElement('div');
      toast.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-lg text-xs font-semibold flex items-center gap-2 transition-all transform translate-y-0 opacity-100 ${colors[type] || colors.info}`;
      toast.textContent = message;
      container.appendChild(toast);

      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 3200);
    }

    // -------------------------------------------------------------------------
    // 11. DASHBOARD MPP DATA & RENDERING ENGINE (SHEETS: Dashboard + Infrastruktur)
    // -------------------------------------------------------------------------
    const MPP_SHEET_ID = '1rWVS-aDXkmzsyi-FVT06s9wsP28W1n1lYV-c5OvfcyA';
    const MPP_DASHBOARD_CSV_URL = `https://docs.google.com/spreadsheets/d/${MPP_SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Dashboard`;
    const MPP_UNIT_CSV_URL = `https://docs.google.com/spreadsheets/d/${MPP_SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Unit`;
    const MPP_INFRA_CSV_URL = `https://docs.google.com/spreadsheets/d/${MPP_SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Infrastruktur`;

    const DEFAULT_MPP_DATA = window.DEFAULT_MPP_DATA || {};
    let mppData = JSON.parse(JSON.stringify(DEFAULT_MPP_DATA));
    let mppUnitStatusFilter = 'ALL';
    let mppPlanChartInstance = null;

    function parseNumFlexible(val) {
      if (val === null || val === undefined) return 0;
      const cleaned = String(val).replace(/[^0-9.,-]/g, '').replace(',', '.');
      const num = parseFloat(cleaned);
      return Number.isFinite(num) ? Math.round(num * 100) / 100 : 0;
    }

    function normalizePhoneId(raw) {
      const v = String(raw || '').replace(/\s+/g, '').trim();
      if (/^8\d{8,12}$/.test(v)) return '0' + v;
      return v;
    }

    function normalizeStrukturalLabel(raw) {
      const v = String(raw || '').trim();
      if (!v) return '-';
      if (v.toLowerCase() === 'terampil') return 'Terampil';
      if (v.toLowerCase() === 'tidak terampil') return 'Tidak Terampil';
      return v;
    }

    function formatFlexibleDateLabel(raw) {
      const s = String(raw || '').trim();
      if (!s) return '-';
      if (/^\d{5}$/.test(s)) {
        const dt = excelSerialToUtcDate(Number(s));
        return `${pad2(dt.getUTCDate())} ${MONTH_SHORT_ID[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
      }
      const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (slash) {
        const d = Number(slash[1]), m = Number(slash[2]), y = Number(slash[3]);
        if (m >= 1 && m <= 12) return `${pad2(d)} ${MONTH_SHORT_ID[m - 1]} ${y}`;
      }
      return s;
    }

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderMppDashboard() {
      const k = mppData.kpis || {};
      const setElText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val ?? ''); };

      setElText('mppHeaderSubtitle', mppData.subtitle || 'Monitoring Komposisi Tenaga Kerja Infrastruktur & Pengelompokan Kategori Unit Alat Berat');
      setElText('mppLastUpdatedText', `Terakhir Diperbarui: ${mppData.lastUpdated || '-'}`);
      setElText('mppKpiManpower', k.totalManpower ?? mppData.infrastruktur.length);
      setElText('mppKpiManpowerSub', `Plan: ${k.planManpowerTotal ?? '-'} • Deviasi: ${k.deviasiTotal ?? '-'}`);
      setElText('mppKpiRatio', k.ratioOperatorUnit ?? '-');
      setElText('mppKpiUnits', k.totalUnits ?? '-');
      setElText('mppKpiUnitsSub', `${k.breakdownTotal ?? (mppData.breakdownMajor || []).length} Unit Breakdown Mayor`);
      setElText('mppKpiCategories', k.totalCategories ?? (mppData.unitCategories || []).length);
      setElText('mppInfraSubtitleCount', (mppData.infrastruktur || []).length);

      if (activeTopSection === 'mpp') {
        setElText('topBarPeriodChip', `${k.totalManpower ?? (mppData.infrastruktur || []).length} Manpower • ${k.totalUnits ?? '-'} Unit`);
      }

      renderMppPlanTable();
      renderMppPlanChart();
      renderMppUnits();
      renderMppBreakdown();
      renderMppManpowerTable();
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function excelRoundUp(val) {
      const n = Number(val) || 0;
      if (n === 0) return 0;
      return n > 0 ? Math.ceil(n) : -Math.ceil(Math.abs(n));
    }

    function renderMppPlanTable() {
      const tbody = document.getElementById('mppPlanTableBody');
      if (!tbody) return;
      const rows = mppData.manpowerPlan || [];
      const k = mppData.kpis || {};

      tbody.innerHTML = rows.map(r => {
        const roundedDev = excelRoundUp(r.deviasi);
        const isDeficit = roundedDev < 0 || String(r.status).toLowerCase() === 'kurang';
        const statusBadge = isDeficit
          ? '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 t-rose border border-rose-500/30">Kurang</span>'
          : '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 t-emerald border border-emerald-500/30">Cukup</span>';

        return `
          <tr class="hover:bg-blue-500/5 transition">
            <td class="py-3 px-4 font-semibold ui-text">${escapeHtml(r.jabatan)}</td>
            <td class="py-3 px-3 text-right font-mono ui-text-muted tabular-nums">${r.popUnit}</td>
            <td class="py-3 px-3 text-right font-mono font-bold ui-text tabular-nums">${r.existMp}</td>
            <td class="py-3 px-3 text-right font-mono ui-text-secondary tabular-nums">${r.planMp}</td>
            <td class="py-3 px-3 text-right font-mono font-bold tabular-nums ${roundedDev < 0 ? 't-rose' : 't-emerald'}">${roundedDev}</td>
            <td class="py-3 px-4 text-center">${statusBadge}</td>
          </tr>
        `;
      }).join('');

      const roundedTotalDev = excelRoundUp(k.deviasiTotal);
      const elExist = document.getElementById('mppPlanTotalExist');
      const elTarget = document.getElementById('mppPlanTotalTarget');
      const elDev = document.getElementById('mppPlanTotalDev');
      const elBadge = document.getElementById('mppPlanDeficitBadge');
      if (elExist) elExist.textContent = String(k.totalManpower ?? '');
      if (elTarget) elTarget.textContent = String(k.planManpowerTotal ?? '');
      if (elDev) elDev.textContent = String(roundedTotalDev);
      if (elBadge) elBadge.textContent = String(roundedTotalDev);
    }

    function renderMppPlanChart() {
      const canvas = document.getElementById('mppPlanChart');
      if (!canvas || typeof Chart === 'undefined') return;
      const rows = mppData.manpowerPlan || [];
      const pal = getChartPalette();

      const shortLabels = rows.map(r => r.jabatan
        .replace('Operator Excavator PC 200/300', 'Op. EX 200/300')
        .replace('Operator Excavator Breaker 200', 'Op. Breaker 200')
        .replace('Operator Motor Grader', 'Op. Grader')
        .replace('Operator Compactor', 'Op. Compactor')
        .replace('Operator Bulldozer', 'Op. Bulldozer')
        .replace('Driver Dump Truck', 'Driver DT'));

      const mppBarValueLabelsPlugin = {
        id: 'mppBarValueLabels',
        afterDatasetsDraw(chart) {
          const { ctx } = chart;
          ctx.save();
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = pal.legendColor;

          chart.data.datasets.forEach((dataset, datasetIndex) => {
            const meta = chart.getDatasetMeta(datasetIndex);
            if (!meta.hidden) {
              meta.data.forEach((barElement, index) => {
                const rawVal = dataset.data[index];
                if (rawVal === null || rawVal === undefined) return;
                ctx.fillText(String(rawVal), barElement.x + 6, barElement.y);
              });
            }
          });
          ctx.restore();
        }
      };

      if (mppPlanChartInstance) mppPlanChartInstance.destroy();
      mppPlanChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        plugins: [mppBarValueLabelsPlugin],
        data: {
          labels: shortLabels,
          datasets: [
            { label: 'Exist MP', data: rows.map(r => r.existMp), backgroundColor: '#2563EB', borderRadius: 5 },
            { label: 'Plan MP', data: rows.map(r => excelRoundUp(r.planMp)), backgroundColor: '#F59E0B', borderRadius: 5 }
          ]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          layout: { padding: { left: 4, right: 44 } },
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 12, color: pal.legendColor, font: { size: 11, family: 'Inter' } }
            }
          },
          scales: {
            x: {
              beginAtZero: true,
              suggestedMax: 90,
              ticks: { color: pal.tickColor, font: { size: 10, family: 'JetBrains Mono' } },
              grid: { color: pal.gridColor }
            },
            y: {
              afterFit(axis) {
                axis.width = Math.max(axis.width, 108);
              },
              ticks: { color: pal.tickColor, font: { size: 11, family: 'Inter' } },
              grid: { display: false }
            }
          }
        }
      });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (activeTopSection === 'mpp' && mppPlanChartInstance) mppPlanChartInstance.update('none');
        });
      }
    }

    function getUnitStatusGroup(statusArmada) {
      const s = String(statusArmada || '').toLowerCase();
      if (s.includes('breakdown')) return 'BREAKDOWN';
      if (s.includes('rental')) return 'RENTAL';
      if (s.includes('jembatan')) return 'JEMBATAN';
      if (s.includes('standby')) return 'STANDBY';
      return 'SENDIRI';
    }

    function selectMppUnitStatus(filterKey) {
      mppUnitStatusFilter = filterKey;
      renderMppUnits();
    }

    function renderMppUnits() {
      const pillsEl = document.getElementById('mppUnitFilterPills');
      const gridEl = document.getElementById('mppUnitCardsGrid');
      if (!pillsEl || !gridEl) return;

      const cats = mppData.unitCategories || [];
      const k = mppData.kpis || {};
      const headingEl = document.getElementById('mppUnitHeading');
      if (headingEl) {
        headingEl.textContent = `Pengelompokan Kategori Unit Alat Berat (${cats.length} Kategori • ${k.totalUnits ?? cats.reduce((acc, x) => acc + (Number(x.jumlah) || 0), 0)} Unit)`;
      }
      const pillDefs = [
        { id: 'ALL', label: 'Semua Kategori' },
        { id: 'SENDIRI', label: 'Sendiri & Running' },
        { id: 'RENTAL', label: 'Rental' },
        { id: 'JEMBATAN', label: 'Alokasi Jembatan' },
        { id: 'BREAKDOWN', label: 'Breakdown Mayor' },
        { id: 'STANDBY', label: 'Standby' }
      ];

      pillsEl.innerHTML = pillDefs.map(p => {
        const count = p.id === 'ALL'
          ? cats.length
          : cats.filter(c => getUnitStatusGroup(c.statusArmada) === p.id).length;
        const isActive = mppUnitStatusFilter === p.id;
        return `
          <button type="button" onclick="selectMppUnitStatus('${p.id}')" aria-pressed="${isActive}" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition focus-ring ${
            isActive ? 'bg-blue-600 text-white border-blue-600' : 'ui-subtle ui-text-secondary hover:border-blue-500'
          }">
            <span>${p.label}</span>
            <span class="px-1.5 py-0.2 rounded font-mono text-[10px] tabular-nums ${isActive ? 'bg-white/20 text-white' : 'ui-card ui-text-muted'}">${count}</span>
          </button>
        `;
      }).join('');

      const filtered = mppUnitStatusFilter === 'ALL'
        ? cats
        : cats.filter(c => getUnitStatusGroup(c.statusArmada) === mppUnitStatusFilter);

      gridEl.innerHTML = filtered.map(c => {
        const grp = getUnitStatusGroup(c.statusArmada);
        let badgeCls = 'bg-blue-500/15 t-blue border-blue-500/30';
        if (grp === 'BREAKDOWN') badgeCls = 'bg-rose-500/15 t-rose border-rose-500/30';
        else if (grp === 'RENTAL') badgeCls = 'bg-amber-500/15 t-amber border-amber-500/30';
        else if (grp === 'JEMBATAN') badgeCls = 'bg-indigo-500/15 t-indigo border-indigo-500/30';
        else if (grp === 'STANDBY') badgeCls = 'ui-subtle ui-text-muted ui-border';

        const hullsHtml = (c.hullNumbers && c.hullNumbers.length > 0)
          ? c.hullNumbers.map(h => `<span class="px-2 py-0.5 rounded-md ui-card font-mono text-[11px] font-bold ui-text tabular-nums">${escapeHtml(h)}</span>`).join('')
          : '<span class="text-[11px] ui-text-faint italic">Tidak ada daftar nomor lambung tercantum</span>';

        return `
          <div class="ui-subtle rounded-xl p-3.5 space-y-2.5 flex flex-col justify-between">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h4 class="text-xs sm:text-sm font-extrabold ui-text truncate">${escapeHtml(c.kategori)}</h4>
                <span class="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badgeCls}">${escapeHtml(c.statusArmada)}</span>
              </div>
              <div class="text-right shrink-0">
                <span class="font-display text-lg font-extrabold ui-text font-mono tabular-nums">${c.jumlah}</span>
                <span class="block text-[10px] font-mono ui-text-faint tabular-nums">${c.pctTotal}%</span>
              </div>
            </div>
            <div class="w-full h-1.5 rounded-full overflow-hidden" style="background-color: var(--border-default);">
              <div class="h-full bg-blue-600 rounded-full" style="width: ${Math.min(100, Math.max(4, Number(c.pctTotal) * 2.5))}%;"></div>
            </div>
            <div class="flex flex-wrap gap-1 pt-0.5">${hullsHtml}</div>
          </div>
        `;
      }).join('');
    }

    function renderMppBreakdown() {
      const listEl = document.getElementById('mppBreakdownList');
      const badgeEl = document.getElementById('mppBreakdownCountBadge');
      if (!listEl) return;
      const items = mppData.breakdownMajor || [];
      if (badgeEl) badgeEl.textContent = String(items.length);

      listEl.innerHTML = items.map(item => `
        <div class="ui-subtle rounded-xl p-3 flex items-center justify-between gap-3 border-l-4 border-l-rose-600">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg bg-rose-500/15 t-rose font-mono text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">${item.no}</span>
            <div class="min-w-0">
              <p class="font-mono text-sm font-extrabold ui-text tabular-nums">${escapeHtml(item.noLambung)}</p>
              <p class="text-[11px] ui-text-muted truncate">${escapeHtml(item.kategori)}</p>
            </div>
          </div>
          <span class="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold shrink-0">${escapeHtml(item.statusUnit)}</span>
        </div>
      `).join('');
    }

    function populateMppManpowerFilters() {
      const jabSel = document.getElementById('mppJabatanFilter');
      const pohSel = document.getElementById('mppPohFilter');
      const list = mppData.infrastruktur || [];

      if (jabSel) {
        const cur = jabSel.value;
        const jabs = Array.from(new Set(list.map(x => x.jabatan).filter(Boolean))).sort();
        jabSel.innerHTML = '<option value="ALL">Semua Jabatan</option>' +
          jabs.map(j => `<option value="${escapeHtml(j)}">${escapeHtml(j)}</option>`).join('');
        if (jabs.includes(cur)) jabSel.value = cur;
      }
      if (pohSel) {
        const cur = pohSel.value;
        const pohs = Array.from(new Set(list.map(x => x.poh).filter(Boolean))).sort();
        pohSel.innerHTML = '<option value="ALL">Semua POH</option>' +
          pohs.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');
        if (pohs.includes(cur)) pohSel.value = cur;
      }
    }

    function getFilteredMppManpower() {
      const list = mppData.infrastruktur || [];
      const q = (document.getElementById('mppSearchInput')?.value || '').trim().toLowerCase();
      const jab = document.getElementById('mppJabatanFilter')?.value || 'ALL';
      const strk = document.getElementById('mppStrukturalFilter')?.value || 'ALL';
      const poh = document.getElementById('mppPohFilter')?.value || 'ALL';

      return list.filter(item => {
        if (jab !== 'ALL' && item.jabatan !== jab) return false;
        if (strk !== 'ALL' && item.struktural !== strk) return false;
        if (poh !== 'ALL' && item.poh !== poh) return false;
        if (q) {
          const hay = `${item.nik} ${item.nama} ${item.jabatan} ${item.poh} ${item.noHp} ${item.nikScm} ${item.tempatLahir}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function renderMppManpowerTable() {
      const tbody = document.getElementById('mppManpowerTableBody');
      if (!tbody) return;
      const total = (mppData.infrastruktur || []).length;
      const rows = getFilteredMppManpower();

      const shownEl = document.getElementById('mppManpowerShownCount');
      const totalEl = document.getElementById('mppManpowerTotalCount');
      if (shownEl) shownEl.textContent = String(rows.length);
      if (totalEl) totalEl.textContent = String(total);

      if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" class="py-10 text-center ui-text-faint">Tidak ada data personil Infrastruktur yang cocok dengan pencarian/filter.</td></tr>';
        return;
      }

      tbody.innerHTML = rows.map((p, idx) => {
        const isTerampil = String(p.struktural).toLowerCase() === 'terampil';
        const strBadge = isTerampil
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 t-emerald border border-emerald-500/30">Terampil</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ui-subtle ui-text-muted">Tidak Terampil</span>';

        return `
          <tr onclick="openMppDetailModal('${escapeHtml(p.nik)}')" class="cursor-pointer hover:bg-blue-500/10 transition">
            <td class="py-2.5 px-3 text-center font-mono ui-text-faint tabular-nums">${idx + 1}</td>
            <td class="py-2.5 px-3 font-mono font-bold t-blue whitespace-nowrap tabular-nums">${escapeHtml(p.nik)}</td>
            <td class="py-2.5 px-3 font-bold ui-text whitespace-nowrap">${escapeHtml(p.nama)}</td>
            <td class="py-2.5 px-3 ui-text-secondary whitespace-nowrap">${escapeHtml(p.jabatan)}</td>
            <td class="py-2.5 px-3 whitespace-nowrap">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-500/10 t-blue border border-blue-500/20">${escapeHtml(p.statusTenaga || p.statusKaryawan || '-')}</span>
            </td>
            <td class="py-2.5 px-3 font-mono ui-text-muted whitespace-nowrap tabular-nums">${escapeHtml(p.doh || '-')}</td>
            <td class="py-2.5 px-3 text-center font-mono font-bold ui-text whitespace-nowrap tabular-nums">${escapeHtml(p.rosterKerja || '-')}</td>
            <td class="py-2.5 px-3 ui-text-secondary whitespace-nowrap">${escapeHtml(p.poh || '-')}</td>
            <td class="py-2.5 px-3 font-mono ui-text-muted whitespace-nowrap tabular-nums">${escapeHtml(p.noHp || '-')}</td>
            <td class="py-2.5 px-3 font-mono ui-text-muted whitespace-nowrap tabular-nums">${escapeHtml(p.nikScm || '-')}</td>
            <td class="py-2.5 px-3 text-center whitespace-nowrap">${strBadge}</td>
          </tr>
        `;
      }).join('');
    }

    function openMppDetailModal(nik) {
      const emp = (mppData.infrastruktur || []).find(x => x.nik === nik);
      if (!emp) return;

      document.getElementById('mppDetailJabatan').textContent = `${emp.jabatan} • ${emp.divisi}`;
      document.getElementById('mppDetailNama').textContent = `${emp.nama} (NIK: ${emp.nik})`;

      const fields = [
        ['NIK Perusahaan', emp.nik],
        ['NIK (SCM)', emp.nikScm || '-'],
        ['Divisi / Departemen', emp.divisi || '-'],
        ['Lokasi Kerja', emp.lokasi || '-'],
        ['Jabatan', emp.jabatan || '-'],
        ['Status Tenaga Kerja', emp.statusTenaga || emp.statusKaryawan || '-'],
        ['Date of Hire (DOH)', emp.doh || '-'],
        ['Roster Kerja', emp.rosterKerja || '-'],
        ['Point of Hire (POH)', emp.poh || '-'],
        ['No Handphone', emp.noHp || '-'],
        ['Kualifikasi Struktural', emp.struktural || '-'],
        ['Agama', emp.agama || '-'],
        ['Jenis Kelamin', emp.jenisKelamin || '-'],
        ['Tempat / Tgl Lahir', `${emp.tempatLahir || '-'}, ${emp.tanggalLahir || '-'}`]
      ];

      document.getElementById('mppDetailBody').innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${fields.map(([k, v]) => `
            <div class="ui-subtle rounded-xl p-3">
              <span class="text-[10px] font-bold uppercase tracking-wider ui-text-faint block">${escapeHtml(k)}</span>
              <span class="text-xs sm:text-sm font-bold ui-text mt-0.5 block break-words">${escapeHtml(v)}</span>
            </div>
          `).join('')}
        </div>
      `;

      const jumpBtn = document.getElementById('btnJumpToRooster');
      if (jumpBtn) {
        jumpBtn.onclick = () => jumpToRoosterByNik(emp.nik);
      }
      document.getElementById('mppDetailModal').classList.remove('hidden');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function closeMppDetailModal() {
      const m = document.getElementById('mppDetailModal');
      if (m) m.classList.add('hidden');
    }

    function jumpToRoosterByNik(nik) {
      closeMppDetailModal();
      switchTopSection('rooster');
      switchMainMode('employee');
      quickSelectNik(nik);
    }

    function exportMppManpowerCsv() {
      const rows = getFilteredMppManpower();
      const headers = ['NIK', 'NAMA', 'DEVISI/DEP', 'JABATAN', 'LOKASI', 'STATUS', 'DOH', 'ROSTER', 'POH', 'NO HP', 'NIK (SCM)', 'STRUKTURAL', 'JENIS KELAMIN', 'TEMPAT LAHIR', 'TANGGAL LAHIR'];
      const lines = [headers.join(',')].concat(rows.map(r => [
        r.nik, r.nama, r.divisi, r.jabatan, r.lokasi, r.statusTenaga, r.doh, r.rosterKerja, r.poh, r.noHp, r.nikScm, r.struktural, r.jenisKelamin, r.tempatLahir, r.tanggalLahir
      ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')));
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Dashboard_MPP_Infrastruktur.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast(`CSV Manpower (${rows.length} baris) berhasil diunduh.`, 'success');
    }

    function inferUnitStatusLabel(catName) {
      const u = String(catName || '').toUpperCase();
      if (u.includes('BD MAJOR') || u.includes('BREAKDOWN')) return 'Breakdown Mayor';
      if (u.includes('RENTAL GFM') || u.includes('RENT GFM')) return 'Rental (GFM)';
      if (u.includes('RENTAL INFRA SCM')) return 'Rental Infra (SCM)';
      if (u.includes('RENTAL')) return 'Rental';
      if (u.includes('PINJAM JEMBATAN')) return 'Pinjam Jembatan';
      if (u.includes('JEMBATAN')) return 'Alokasi Jembatan';
      if (u.includes('STANDBY')) return 'Standby (No Job)';
      if (u.includes('DT INFRA')) return 'Running Project';
      return 'Digunakan Sendiri';
    }

    function inferHullCategoryLabel(hull) {
      const u = String(hull || '').toUpperCase().trim();
      if (u.startsWith('DT')) return 'DT INFRA';
      if (u.startsWith('DZ')) return 'DOZER';
      if (u.startsWith('CP')) return 'COMPACT';
      if (u.startsWith('MG')) return 'MOTORGRADER';
      if (u.startsWith('EB')) return 'EXCA BREAKER';
      if (u.startsWith('EC')) return 'EXCA CAPIT';
      if (u.startsWith('WT')) return 'WATER TRUCK';
      if (u.startsWith('EX')) return 'PC 200';
      return 'ALAT BERAT';
    }

    function parseUnitSheetRows(unitRows, dashStatusMap, dashJumlahMap, dashBdCatMap, totalUnitsForPct) {
      if (!Array.isArray(unitRows) || unitRows.length < 2) return null;
      let hdrIdx = unitRows.findIndex(r => r && String(r[0] || '').trim().toUpperCase() === 'NO');
      if (hdrIdx < 0) {
        hdrIdx = unitRows.findIndex(r => r && r.slice(1).filter(c => String(c || '').trim() !== '').length >= 3);
      }
      if (hdrIdx < 0) return null;

      const hdrRow = unitRows[hdrIdx] || [];
      const maxCols = Math.max(hdrRow.length, ...unitRows.map(r => (r ? r.length : 0)));
      const unitCategories = [];
      const breakdownMajor = [];
      const pctDenom = Math.max(1, Number(totalUnitsForPct) || 64);

      for (let col = 1; col < maxCols; col++) {
        const catName = String(hdrRow[col] || '').trim();
        if (!catName) continue;

        const hullNumbers = [];
        for (let r = hdrIdx + 1; r < unitRows.length; r++) {
          const val = String((unitRows[r] && unitRows[r][col]) || '').trim();
          if (val) hullNumbers.push(val);
        }

        const key = catName.toUpperCase();
        const jumlah = hullNumbers.length > 0
          ? hullNumbers.length
          : (dashJumlahMap[key] !== undefined ? dashJumlahMap[key] : 0);
        const statusArmada = (dashStatusMap[key] && dashStatusMap[key].trim())
          ? dashStatusMap[key]
          : inferUnitStatusLabel(catName);

        unitCategories.push({
          kategori: catName,
          jumlah,
          pctTotal: Math.round((jumlah / pctDenom) * 1000) / 10,
          statusArmada,
          hullNumbers
        });

        if (key.includes('BD MAJOR') || key.includes('BREAKDOWN')) {
          hullNumbers.forEach((hull, idx) => {
            const hKey = hull.toUpperCase();
            breakdownMajor.push({
              no: idx + 1,
              noLambung: hull,
              kategori: dashBdCatMap[hKey] || inferHullCategoryLabel(hull),
              statusUnit: 'Breakdown Mayor'
            });
          });
        }
      }

      if (unitCategories.length === 0) return null;
      return { unitCategories, breakdownMajor };
    }

    function parseDashboardMppCsvRows(dashRows, infraRows, unitRows = null) {
      const parsedInfra = [];
      for (let i = 1; i < infraRows.length; i++) {
        const r = infraRows[i];
        if (!r || (!r[0] && !r[1])) continue;
        parsedInfra.push({
          nik: (r[0] || '').trim(),
          nama: (r[1] || '').trim(),
          divisi: (r[2] || '').trim(),
          jabatan: (r[3] || '').trim(),
          lokasi: (r[4] || '').trim(),
          statusTenaga: (r[5] || '').trim(),
          doh: formatFlexibleDateLabel(r[6]),
          rosterKerja: (r[7] || '').trim(),
          poh: (r[8] || '').trim(),
          noHp: normalizePhoneId(r[9]),
          agama: (r[10] || '').trim(),
          nikScm: (r[11] || '').trim(),
          struktural: normalizeStrukturalLabel(r[12]),
          statusKaryawan: (r[13] || '').trim(),
          jenisKelamin: (r[14] || '').trim(),
          tempatLahir: (r[15] || '').trim(),
          tanggalLahir: formatFlexibleDateLabel(r[16])
        });
      }

      if (parsedInfra.length === 0 || dashRows.length < 5) return null;

      const headerIdx = dashRows.findIndex(r => r && String(r[1] || '').trim().toUpperCase() === 'JABATAN');
      if (headerIdx < 1) return null;

      let kpiRow = dashRows[headerIdx - 1] || [];
      for (let i = headerIdx - 1; i >= 0; i--) {
        if (dashRows[i] && parseInt(dashRows[i][1], 10) > 0) {
          kpiRow = dashRows[i];
          break;
        }
      }

      const planRows = [];
      let planTotalRow = null;
      for (let i = headerIdx + 1; i < dashRows.length; i++) {
        const dr = dashRows[i] || [];
        const jab = String(dr[1] || '').trim();
        if (!jab) break;
        if (jab.toUpperCase().includes('TOTAL PERSONEL')) {
          planTotalRow = dr;
          break;
        }
        planRows.push({
          jabatan: jab,
          popUnit: parseNumFlexible(dr[2]),
          existMp: parseNumFlexible(dr[3]),
          planMp: parseNumFlexible(dr[4]),
          deviasi: parseNumFlexible(dr[5]),
          status: (dr[6] || '').trim()
        });
      }

      const dashStatusMap = {};
      const dashJumlahMap = {};
      const dashCatRows = [];
      for (let i = headerIdx + 1; i < dashRows.length; i++) {
        const dr = dashRows[i] || [];
        const kat = String(dr[8] || '').trim();
        if (!kat) continue;
        if (kat.toUpperCase().includes('TOTAL UNIT')) break;
        const pctRaw = String(dr[10] || '').trim();
        const pctVal = pctRaw.includes('%')
          ? parseNumFlexible(pctRaw)
          : Math.round(parseNumFlexible(pctRaw) * 1000) / 10;
        const jml = parseNumFlexible(dr[9]);
        const st = (dr[11] || '').trim();
        dashStatusMap[kat.toUpperCase()] = st;
        dashJumlahMap[kat.toUpperCase()] = jml;
        dashCatRows.push({
          kategori: kat,
          jumlah: jml,
          pctTotal: Math.round(pctVal * 10) / 10,
          statusArmada: st,
          hullNumbers: String(dr[14] || '').split(',').map(x => x.trim()).filter(Boolean)
        });
      }

      const dashBdCatMap = {};
      const dashBdRows = [];
      for (let i = headerIdx + 1; i < dashRows.length; i++) {
        const dr = dashRows[i] || [];
        const lambung = String(dr[18] || '').trim();
        const noRaw = String(dr[17] || '').trim();
        if (noRaw.toUpperCase().includes('TOTAL') || lambung.toUpperCase().includes('TOTAL')) break;
        if (lambung) {
          const katUnit = (dr[19] || '').trim();
          dashBdCatMap[lambung.toUpperCase()] = katUnit;
          dashBdRows.push({
            no: parseInt(noRaw, 10) || (dashBdRows.length + 1),
            noLambung: lambung,
            kategori: katUnit,
            statusUnit: (dr[20] || '').trim() || 'Breakdown Mayor'
          });
        }
      }

      const totalUnitsKpi = parseInt(kpiRow[8], 10) || mppData.kpis.totalUnits;
      const fromUnitSheet = parseUnitSheetRows(unitRows, dashStatusMap, dashJumlahMap, dashBdCatMap, totalUnitsKpi);
      const finalUnitCats = (fromUnitSheet && fromUnitSheet.unitCategories.length)
        ? fromUnitSheet.unitCategories
        : (dashCatRows.length ? dashCatRows : mppData.unitCategories);
      const finalBreakdown = (fromUnitSheet && fromUnitSheet.breakdownMajor.length)
        ? fromUnitSheet.breakdownMajor
        : (dashBdRows.length ? dashBdRows : mppData.breakdownMajor);

      let updatedStamp = mppData.lastUpdated;
      for (let i = 0; i < headerIdx; i++) {
        const rowTxt = (dashRows[i] || []).join(' ');
        const m = rowTxt.match(/Terakhir Diperbarui:\s*([0-9/\s:]+)/i);
        if (m) {
          updatedStamp = m[1].trim();
          break;
        }
      }

      return {
        title: mppData.title,
        subtitle: mppData.subtitle,
        lastUpdated: updatedStamp,
        kpis: {
          totalManpower: parseInt(kpiRow[1], 10) || parsedInfra.length,
          ratioOperatorUnit: parseNumFlexible(kpiRow[4]) || mppData.kpis.ratioOperatorUnit,
          totalUnits: totalUnitsKpi,
          totalCategories: parseInt(kpiRow[13], 10) || finalUnitCats.length,
          planManpowerTotal: (planTotalRow && parseInt(planTotalRow[4], 10)) || mppData.kpis.planManpowerTotal,
          deviasiTotal: (planTotalRow && parseInt(planTotalRow[5], 10)) || mppData.kpis.deviasiTotal,
          breakdownTotal: finalBreakdown.length
        },
        manpowerPlan: planRows.length ? planRows : mppData.manpowerPlan,
        unitCategories: finalUnitCats,
        breakdownMajor: finalBreakdown,
        infrastruktur: parsedInfra
      };
    }

    async function syncMppFromSheets(isManual = false) {
      try {
        let dashRows = null;
        let unitRows = null;
        let infraRows = null;
        let sourceUsed = 'MPP Sheets Live';

        try {
          const [dashRes, unitRes, infraRes] = await Promise.all([
            fetch(`${MPP_DASHBOARD_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' }),
            fetch(`${MPP_UNIT_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' }),
            fetch(`${MPP_INFRA_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' })
          ]);
          if (!dashRes.ok || !unitRes.ok || !infraRes.ok) throw new Error('HTTP error fetching Dashboard_MPP CSV');
          const [dashCsv, unitCsv, infraCsv] = await Promise.all([dashRes.text(), unitRes.text(), infraRes.text()]);
          dashRows = dashCsv.split(/\r?\n/).map(parseCsvOrTsvLine);
          unitRows = unitCsv.split(/\r?\n/).map(parseCsvOrTsvLine);
          infraRows = infraCsv.split(/\r?\n/).map(parseCsvOrTsvLine);
        } catch (_csvErr) {
          const [dashJsonp, unitJsonp, infraJsonp] = await Promise.all([
            fetchGvizMatrixJsonp(MPP_SHEET_ID, 'Dashboard'),
            fetchGvizMatrixJsonp(MPP_SHEET_ID, 'Unit'),
            fetchGvizMatrixJsonp(MPP_SHEET_ID, 'Infrastruktur')
          ]);
          dashRows = dashJsonp;
          unitRows = unitJsonp;
          infraRows = infraJsonp;
          sourceUsed = 'MPP Sheets Live (JSONP)';
        }

        const parsedMpp = parseDashboardMppCsvRows(dashRows, infraRows, unitRows);
        if (parsedMpp) {
          mppData = parsedMpp;
          populateMppManpowerFilters();
          if (activeTopSection === 'mpp') {
            renderMppDashboard();
            updateLastUpdatedBadge(sourceUsed, false);
          }
          if (isManual) showToast(`Dashboard MPP tersinkron (${mppData.infrastruktur.length} personil • ${mppData.unitCategories.length} kategori unit).`, 'success');
          return { ok: true, count: mppData.infrastruktur.length, source: sourceUsed };
        } else {
          throw new Error('Struktur data Dashboard_MPP tidak dikenali');
        }
      } catch (err) {
        console.warn('Sync Dashboard_MPP gagal, memakai snapshot data MPP lokal:', err);
        if (isManual) showToast('Gagal terhubung ke Google Sheets MPP. Menampilkan snapshot data lokal.', 'warning');
        return { ok: false };
      }
    }
  