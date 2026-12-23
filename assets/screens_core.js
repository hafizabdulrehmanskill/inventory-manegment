/* ==========================================================================
   REHMAN INVENTORY PRO — Core Screens (Dashboard, Products, Categories,
   Stock In, Stock Out, Sales, Purchases)
   ========================================================================== */

(function (global) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isDark() {
    return !document.documentElement.classList.contains('theme-light');
  }

  function badgeHtml(status) {
    var s = String(status || '').toLowerCase();
    var cls = 'badge-gold';
    var dot = 'bg-[var(--gold-bright)]';
    if (['paid', 'completed', 'verified', 'approved', 'in stock', 'active', 'received', 'dispatched', 'on duty'].indexOf(s) >= 0) {
      cls = 'badge-success';
      dot = 'bg-[var(--success)]';
    } else if (['pending', 'partial', 'low stock', 'in transit', 'ordered', 'on leave', 'claim filed'].indexOf(s) >= 0) {
      cls = 'badge-warning';
      dot = 'bg-[var(--warning)]';
    } else if (['out of stock', 'overdue', 'inactive', 'rejected'].indexOf(s) >= 0) {
      cls = 'badge-error';
      dot = 'bg-[var(--error)]';
    }
    return (
      '<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ' + cls + '">' +
      '<span class="w-1.5 h-1.5 rounded-full ' + dot + '"></span>' +
      '<span>' + esc(status) + '</span>' +
      '</span>'
    );
  }

  function kpiCard(opts) {
    var prestige = opts.prestige;
    var cardClass = prestige
      ? 'vip-card-prestige rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3 transition-transform hover:-translate-y-0.5'
      : 'vip-card vip-card-interactive rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3';
    var titleColor = prestige ? 'text-[#F3D578]' : 'text-[var(--text-muted)]';
    var valColor = prestige ? 'text-[#F3D578]' : (opts.valColor || 'text-[var(--text-primary)]');
    var subColor = prestige ? 'text-slate-300' : (opts.subColor || 'text-[var(--text-muted)]');
    var iconBg = opts.iconBg || (prestige ? 'bg-amber-500/15 border border-amber-400/40 text-[#F3D578]' : 'bg-[var(--gold-tint)] border border-[var(--border-gold)] text-[var(--gold-bright)]');
    var clickAttr = opts.onClick ? ' data-action="' + esc(opts.onClick) + '" role="button" tabindex="0" class="' + cardClass + ' cursor-pointer"' : ' class="' + cardClass + '"';

    return (
      '<article' + clickAttr + '>' +
        '<header class="flex items-center justify-between gap-2">' +
          '<h2 class="text-xs font-semibold uppercase tracking-wider ' + titleColor + '">' + esc(opts.title) + '</h2>' +
          '<span class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ' + iconBg + '">' +
            '<span class="material-symbols-outlined text-[20px]">' + esc(opts.icon) + '</span>' +
          '</span>' +
        '</header>' +
        '<div class="flex flex-col gap-1">' +
          '<p class="font-headline text-2xl font-bold tracking-tight tabular-nums ' + valColor + '">' + esc(opts.value) + '</p>' +
          '<p class="text-xs ' + subColor + '">' + esc(opts.sub) + '</p>' +
        '</div>' +
      '</article>'
    );
  }

  function pageHeader(title, subtitle, actionsHtml, badgeText) {
    return (
      '<section class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">' +
        '<div class="flex flex-col gap-1">' +
          '<div class="flex flex-wrap items-center gap-2.5">' +
            '<h1 class="font-headline text-2xl font-bold tracking-tight text-[var(--text-primary)]">' + esc(title) + '</h1>' +
            (badgeText ? '<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full badge-gold text-[11px] font-semibold"><span class="w-1.5 h-1.5 rounded-full bg-[var(--success)]"></span>' + esc(badgeText) + '</span>' : '') +
          '</div>' +
          '<p class="text-sm text-[var(--text-muted)]">' + esc(subtitle) + '</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-2.5">' + (actionsHtml || '') + '</div>' +
      '</section>'
    );
  }

  function renderDashboard(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var dark = isDark();
    var query = (ctx.search || '').toLowerCase();
    var txnFilter = ctx.filters.txnType || 'all';

    // Dynamic Stock Health ratios
    var totalStockPlusRes = Math.max(1, m.totalUnits + m.totalReserved);
    var lowUnits = state.products.reduce(function (a, p) {
      return S.getStockStatus(p) !== 'In Stock' ? a + (Number(p.stock) || 0) : a;
    }, 0);
    var healthyUnits = Math.max(0, m.totalUnits - lowUnits);
    var pctIn = Math.round((healthyUnits / totalStockPlusRes) * 100);
    var pctRes = Math.round((m.totalReserved / totalStockPlusRes) * 100);
    var pctLow = Math.max(0, 100 - pctIn - pctRes);
    var circ = 326.7;
    var lenIn = Math.round((pctIn / 100) * circ);
    var lenRes = Math.round((pctRes / 100) * circ);
    var lenLow = Math.max(0, Math.round(circ - lenIn - lenRes));

    // Expense breakdown by category
    var expGroups = {};
    state.expenses.forEach(function (e) {
      expGroups[e.category] = (expGroups[e.category] || 0) + (Number(e.amount) || 0);
    });
    var expEntries = Object.keys(expGroups).map(function (k) {
      return { name: k, amount: expGroups[k] };
    }).sort(function (a, b) { return b.amount - a.amount; }).slice(0, 4);
    var maxExp = Math.max(1, expEntries.length ? expEntries[0].amount : 1);

    var filteredTxns = state.transactions.filter(function (t) {
      var matchType = txnFilter === 'all' || t.type === txnFilter;
      var matchQ = !query || (t.id + ' ' + t.product + ' ' + t.type + ' ' + t.status).toLowerCase().indexOf(query) >= 0;
      return matchType && matchQ;
    });

    var actions =
      '<button type="button" data-action="export-pl" class="vip-btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export P&amp;L</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-sale" class="vip-btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">point_of_sale</span><span>New Sale Invoice</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-stock-in" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">add_box</span><span>Record Stock In</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        kpiCard({ title: 'Total Products', value: m.totalSkus + ' SKUs', sub: state.categories.length + ' active product categories', icon: 'inventory_2', onClick: 'nav:products' }) +
        kpiCard({ title: 'Total Stock', value: m.totalUnits.toLocaleString('en-US') + ' Units', sub: 'Across ' + state.warehouses.length + ' Lahore Warehouses', icon: 'warehouse', onClick: 'nav:products' }) +
        kpiCard({ title: "Today's Sales", value: S.formatPKR(m.todaySales), sub: 'Live verified POS & B2B orders', icon: 'payments', subColor: 'text-[var(--success)]', onClick: 'nav:sales' }) +
        kpiCard({ title: "Today's Profit", value: S.formatPKR(m.todayProfit), sub: '24.8% net margin today', icon: 'trending_up', subColor: 'text-[var(--success)]', iconBg: 'bg-[var(--success-bg)] border border-[var(--success-border)] text-[var(--success)]', onClick: 'nav:profit-loss' }) +
        kpiCard({ title: "Today's Expenses", value: S.formatPKR(m.todayExpenses), sub: 'Logistics & utility vouchers', icon: 'receipt_long', onClick: 'nav:expenses' }) +
        kpiCard({ title: 'Monthly Profit', value: S.formatPKR(m.monthlyProfit), sub: '+18.6% vs Nov 2026', icon: 'account_balance_wallet', subColor: 'text-[var(--success)]', onClick: 'nav:profit-loss' }) +
        kpiCard({ title: 'Yearly Profit (FY 2026)', value: S.formatPKR(m.yearlyProfit), sub: '+22.4% YoY executive growth', icon: 'workspace_premium', prestige: true, onClick: 'nav:reports' }) +
        kpiCard({ title: 'Low Stock Alerts', value: m.alertCount + ' SKUs', sub: m.outOfStockCount + ' out of stock • Reorder now', icon: 'warning', valColor: 'text-[var(--warning)]', iconBg: 'bg-[var(--warning-bg)] border border-[var(--warning-border)] text-[var(--warning)]', onClick: 'nav:products' }) +
      '</section>';

    var gridLine = dark ? 'rgba(148,163,184,0.14)' : '#E2E6EE';
    var axisText = dark ? '#94A3B8' : '#64748B';
    var lineStroke = dark ? 'url(#vipGoldStroke)' : '#0F1D3A';
    var areaFill = dark ? 'url(#vipGoldArea)' : 'url(#salesNavyFill)';
    var targetStroke = dark ? '#94A3B8' : '#D4AF37';
    var barMuted = dark ? 'url(#vipBarSlate)' : '#23304E';
    var barAccent = dark ? 'url(#vipBarGold)' : '#D4AF37';
    var donutTrack = dark ? 'rgba(148,163,184,0.16)' : '#E5EAF2';
    var donutMain = dark ? 'url(#vipGoldStroke)' : '#0F1D3A';
    var donutCenter = dark ? '#F8FAFC' : '#0F172A';

    var chartsRow1 =
      '<section class="grid grid-cols-1 lg:grid-cols-12 gap-5">' +
        '<article class="lg:col-span-7 vip-card rounded-xl p-5 flex flex-col justify-between gap-4">' +
          '<header class="flex flex-wrap items-center justify-between gap-3">' +
            '<div>' +
              '<h2 class="font-headline text-base font-semibold text-[var(--text-primary)]">Sales Overview</h2>' +
              '<p class="text-xs text-[var(--text-muted)]">Daily sales trajectory vs target benchmark (PKR Millions)</p>' +
            '</div>' +
            '<div class="flex items-center gap-4 text-xs">' +
              '<span class="inline-flex items-center gap-1.5 text-[var(--text-secondary)]"><span class="w-2.5 h-2.5 rounded-full ' + (dark ? 'bg-[#F3D578]' : 'bg-[#0F1D3A]') + '"></span>Actual Sales</span>' +
              '<span class="inline-flex items-center gap-1.5 text-[var(--text-muted)]"><span class="w-2.5 h-2.5 rounded-full ' + (dark ? 'bg-slate-400' : 'bg-[#D4AF37]') + '"></span>Target</span>' +
            '</div>' +
          '</header>' +
          '<div class="w-full overflow-x-auto">' +
            '<svg viewBox="0 0 640 225" class="w-full h-56" role="img" aria-label="Sales Overview chart">' +
              '<defs>' +
                '<linearGradient id="vipGoldArea" x1="0" y1="0" x2="0" y2="1">' +
                  '<stop offset="0%" stop-color="#F3D578" stop-opacity="0.38"/><stop offset="65%" stop-color="#D4AF37" stop-opacity="0.10"/><stop offset="100%" stop-color="#D4AF37" stop-opacity="0"/>' +
                '</linearGradient>' +
                '<linearGradient id="salesNavyFill" x1="0" y1="0" x2="0" y2="1">' +
                  '<stop offset="0%" stop-color="#0F1D3A" stop-opacity="0.22"/><stop offset="100%" stop-color="#0F1D3A" stop-opacity="0.01"/>' +
                '</linearGradient>' +
                '<linearGradient id="vipGoldStroke" x1="0" y1="0" x2="1" y2="0">' +
                  '<stop offset="0%" stop-color="#9A7B1C"/><stop offset="50%" stop-color="#D4AF37"/><stop offset="100%" stop-color="#F3D578"/>' +
                '</linearGradient>' +
              '</defs>' +
              '<line x1="48" y1="25" x2="620" y2="25" stroke="' + gridLine + '" stroke-width="1"/>' +
              '<line x1="48" y1="70" x2="620" y2="70" stroke="' + gridLine + '" stroke-width="1"/>' +
              '<line x1="48" y1="115" x2="620" y2="115" stroke="' + gridLine + '" stroke-width="1"/>' +
              '<line x1="48" y1="160" x2="620" y2="160" stroke="' + gridLine + '" stroke-width="1"/>' +
              '<line x1="48" y1="195" x2="620" y2="195" stroke="' + gridLine + '" stroke-width="1.5"/>' +
              '<text x="40" y="29" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">2.5M</text>' +
              '<text x="40" y="74" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">1.8M</text>' +
              '<text x="40" y="119" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">1.2M</text>' +
              '<text x="40" y="164" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">0.6M</text>' +
              '<text x="40" y="199" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">0</text>' +
              '<path d="M58,132 L138,125 L218,118 L298,108 L378,102 L458,92 L538,84 L610,76" fill="none" stroke="' + targetStroke + '" stroke-width="1.8" stroke-dasharray="5 4"/>' +
              '<path d="M58,145 L138,116 L218,124 L298,95 L378,86 L458,64 L538,54 L610,36 L610,195 L58,195 Z" fill="' + areaFill + '"/>' +
              '<path d="M58,145 L138,116 L218,124 L298,95 L378,86 L458,64 L538,54 L610,36" fill="none" stroke="' + lineStroke + '" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"/>' +
              '<circle cx="138" cy="116" r="4.5" fill="' + (dark ? '#11141D' : '#FFFFFF') + '" stroke="#D4AF37" stroke-width="2"><title>04 Dec: PKR 1.15M</title></circle>' +
              '<circle cx="298" cy="95" r="4.5" fill="' + (dark ? '#11141D' : '#FFFFFF') + '" stroke="#D4AF37" stroke-width="2"><title>08 Dec: PKR 1.42M</title></circle>' +
              '<circle cx="458" cy="64" r="4.5" fill="' + (dark ? '#11141D' : '#FFFFFF') + '" stroke="#D4AF37" stroke-width="2"><title>12 Dec: PKR 1.85M</title></circle>' +
              '<circle cx="610" cy="36" r="6" fill="#F3D578" stroke="#0F1D3A" stroke-width="2"><title>16 Dec: ' + esc(S.formatCompactPKR(m.todaySales)) + '</title></circle>' +
              '<text x="58" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">02 Dec</text>' +
              '<text x="138" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">04 Dec</text>' +
              '<text x="218" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">06 Dec</text>' +
              '<text x="298" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">08 Dec</text>' +
              '<text x="378" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">10 Dec</text>' +
              '<text x="458" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">12 Dec</text>' +
              '<text x="538" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">14 Dec</text>' +
              '<text x="610" y="216" text-anchor="middle" fill="' + (dark ? '#F3D578' : '#0F172A') + '" font-weight="600" font-size="11">16 Dec</text>' +
            '</svg>' +
          '</div>' +
        '</article>' +

        '<article class="lg:col-span-5 vip-card rounded-xl p-5 flex flex-col justify-between gap-4">' +
          '<header class="flex items-center justify-between gap-2">' +
            '<div>' +
              '<h2 class="font-headline text-base font-semibold text-[var(--text-primary)]">Monthly Revenue</h2>' +
              '<p class="text-xs text-[var(--text-muted)]">H2 2026 Gross Revenue (PKR Millions)</p>' +
            '</div>' +
            '<span class="px-2.5 py-1 rounded-full badge-gold text-[11px] font-semibold tabular-nums">Dec Peak: ' + esc(S.formatCompactPKR(m.decRevenue)) + '</span>' +
          '</header>' +
          '<div class="w-full">' +
            '<svg viewBox="0 0 420 225" class="w-full h-56" role="img" aria-label="Monthly Revenue bar chart">' +
              '<defs>' +
                '<linearGradient id="vipBarGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F3D578"/><stop offset="100%" stop-color="#9A7B1C"/></linearGradient>' +
                '<linearGradient id="vipBarSlate" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1E293B"/></linearGradient>' +
              '</defs>' +
              '<line x1="40" y1="30" x2="405" y2="30" stroke="' + gridLine + '" stroke-width="1"/>' +
              '<line x1="40" y1="85" x2="405" y2="85" stroke="' + gridLine + '" stroke-width="1"/>' +
              '<line x1="40" y1="140" x2="405" y2="140" stroke="' + gridLine + '" stroke-width="1"/>' +
              '<line x1="40" y1="195" x2="405" y2="195" stroke="' + gridLine + '" stroke-width="1.5"/>' +
              '<text x="34" y="34" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">40M</text>' +
              '<text x="34" y="89" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">25M</text>' +
              '<text x="34" y="144" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">10M</text>' +
              '<text x="34" y="199" text-anchor="end" fill="' + axisText + '" font-family="Source Code Pro" font-size="11">0</text>' +
              '<rect x="58" y="95" width="34" height="100" rx="6" fill="' + barMuted + '"><title>Jul: PKR 22.4M</title></rect>' +
              '<rect x="118" y="80" width="34" height="115" rx="6" fill="' + barMuted + '"><title>Aug: PKR 25.8M</title></rect>' +
              '<rect x="178" y="88" width="34" height="107" rx="6" fill="' + barMuted + '"><title>Sep: PKR 24.1M</title></rect>' +
              '<rect x="238" y="66" width="34" height="129" rx="6" fill="' + barMuted + '"><title>Oct: PKR 28.9M</title></rect>' +
              '<rect x="298" y="54" width="34" height="141" rx="6" fill="' + barMuted + '"><title>Nov: PKR 31.6M</title></rect>' +
              '<rect x="358" y="36" width="34" height="159" rx="6" fill="' + barAccent + '"><title>Dec: ' + esc(S.formatCompactPKR(m.decRevenue)) + '</title></rect>' +
              '<text x="75" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">Jul</text>' +
              '<text x="135" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">Aug</text>' +
              '<text x="195" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">Sep</text>' +
              '<text x="255" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">Oct</text>' +
              '<text x="315" y="216" text-anchor="middle" fill="' + axisText + '" font-size="11">Nov</text>' +
              '<text x="375" y="216" text-anchor="middle" fill="' + (dark ? '#F3D578' : '#0F172A') + '" font-weight="600" font-size="11">Dec</text>' +
            '</svg>' +
          '</div>' +
        '</article>' +
      '</section>';

    var expBarsHtml = expEntries.map(function (item, idx) {
      var w = Math.max(12, Math.round((item.amount / maxExp) * 100));
      var barCls = idx === 0
        ? 'bg-gradient-to-r from-[#9A7B1C] to-[#F3D578]'
        : (idx === 1 ? 'bg-[#D4AF37]' : (idx === 2 ? 'bg-slate-400' : 'bg-slate-500'));
      return (
        '<div class="flex flex-col gap-1.5">' +
          '<div class="flex items-center justify-between text-xs">' +
            '<span class="font-medium text-[var(--text-primary)] truncate pr-2">' + esc(item.name) + '</span>' +
            '<span class="font-mono text-[var(--text-secondary)] tabular-nums shrink-0">' + esc(S.formatPKR(item.amount)) + '</span>' +
          '</div>' +
          '<div class="w-full h-2 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">' +
            '<div class="h-full rounded-full ' + barCls + '" style="width:' + w + '%"></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var chartsRow2 =
      '<section class="grid grid-cols-1 lg:grid-cols-3 gap-5">' +
        '<article class="vip-card rounded-xl p-5 flex flex-col justify-between gap-4">' +
          '<header class="flex items-start justify-between gap-2">' +
            '<div><h2 class="font-headline text-base font-semibold text-[var(--text-primary)]">Profit &amp; Loss</h2><p class="text-xs text-[var(--text-muted)]">Quarterly Revenue vs Net Profit</p></div>' +
            '<span class="text-xs font-semibold text-[var(--success)] tabular-nums">+24.8% Margin</span>' +
          '</header>' +
          '<svg viewBox="0 0 320 170" class="w-full h-44">' +
            '<line x1="20" y1="140" x2="305" y2="140" stroke="' + gridLine + '" stroke-width="1"/>' +
            '<rect x="34" y="50" width="20" height="90" rx="4" fill="' + (dark ? '#334155' : '#0F1D3A') + '"/><rect x="58" y="97" width="20" height="43" rx="4" fill="' + barAccent + '"/><text x="56" y="160" text-anchor="middle" fill="' + axisText + '" font-size="11">Q1</text>' +
            '<rect x="104" y="37" width="20" height="103" rx="4" fill="' + (dark ? '#334155' : '#0F1D3A') + '"/><rect x="128" y="87" width="20" height="53" rx="4" fill="' + barAccent + '"/><text x="126" y="160" text-anchor="middle" fill="' + axisText + '" font-size="11">Q2</text>' +
            '<rect x="174" y="29" width="20" height="111" rx="4" fill="' + (dark ? '#334155' : '#0F1D3A') + '"/><rect x="198" y="77" width="20" height="63" rx="4" fill="' + barAccent + '"/><text x="196" y="160" text-anchor="middle" fill="' + axisText + '" font-size="11">Q3</text>' +
            '<rect x="244" y="14" width="20" height="126" rx="4" fill="' + (dark ? '#475569' : '#0F1D3A') + '"/><rect x="268" y="63" width="20" height="77" rx="4" fill="' + barAccent + '"/><text x="266" y="160" text-anchor="middle" fill="' + (dark ? '#F3D578' : '#0F172A') + '" font-weight="600" font-size="11">Q4</text>' +
          '</svg>' +
          '<footer class="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">' +
            '<span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full ' + (dark ? 'bg-slate-500' : 'bg-[#0F1D3A]') + '"></span>Gross Revenue</span>' +
            '<span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#D4AF37]"></span>Net Profit</span>' +
          '</footer>' +
        '</article>' +

        '<article class="vip-card rounded-xl p-5 flex flex-col justify-between gap-4">' +
          '<header><div><h2 class="font-headline text-base font-semibold text-[var(--text-primary)]">Stock Overview</h2><p class="text-xs text-[var(--text-muted)]">Live warehouse health distribution</p></div></header>' +
          '<div class="flex items-center gap-4">' +
            '<svg viewBox="0 0 140 140" class="w-32 h-32 shrink-0">' +
              '<circle cx="70" cy="70" r="52" fill="none" stroke="' + donutTrack + '" stroke-width="16"/>' +
              '<circle cx="70" cy="70" r="52" fill="none" stroke="' + donutMain + '" stroke-width="16" stroke-dasharray="' + lenIn + ' ' + circ + '" stroke-dashoffset="0" transform="rotate(-90 70 70)"/>' +
              '<circle cx="70" cy="70" r="52" fill="none" stroke="#94A3B8" stroke-width="16" stroke-dasharray="' + lenRes + ' ' + circ + '" stroke-dashoffset="-' + lenIn + '" transform="rotate(-90 70 70)"/>' +
              '<circle cx="70" cy="70" r="52" fill="none" stroke="#FBBF24" stroke-width="16" stroke-dasharray="' + lenLow + ' ' + circ + '" stroke-dashoffset="-' + (lenIn + lenRes) + '" transform="rotate(-90 70 70)"/>' +
              '<text x="70" y="67" text-anchor="middle" fill="' + donutCenter + '" font-family="Red Hat Text" font-weight="700" font-size="16">' + esc(m.totalUnits) + '</text>' +
              '<text x="70" y="83" text-anchor="middle" fill="' + axisText + '" font-size="10">Units</text>' +
            '</svg>' +
            '<div class="flex-1 flex flex-col gap-2.5 text-xs">' +
              '<div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-[var(--text-primary)]"><span class="w-2.5 h-2.5 rounded-full bg-[#D4AF37]"></span>Healthy</span><span class="font-mono font-semibold tabular-nums">' + pctIn + '%</span></div>' +
              '<div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-[var(--text-primary)]"><span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span>Reserved</span><span class="font-mono font-semibold tabular-nums">' + pctRes + '%</span></div>' +
              '<div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-[var(--text-primary)]"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>Low Stock</span><span class="font-mono font-semibold text-[var(--warning)] tabular-nums">' + pctLow + '%</span></div>' +
            '</div>' +
          '</div>' +
          '<footer class="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">' +
            '<span class="text-[var(--text-muted)]">Live Stock Valuation</span>' +
            '<span class="font-mono font-bold text-[var(--gold-bright)] tabular-nums">' + esc(S.formatPKR(m.totalValuation)) + '</span>' +
          '</footer>' +
        '</article>' +

        '<article class="vip-card rounded-xl p-5 flex flex-col justify-between gap-4">' +
          '<header><div><h2 class="font-headline text-base font-semibold text-[var(--text-primary)]">Expense Analysis</h2><p class="text-xs text-[var(--text-muted)]">December 2026 operating spend breakdown</p></div></header>' +
          '<div class="flex flex-col gap-3">' + expBarsHtml + '</div>' +
          '<footer class="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">' +
            '<span class="text-[var(--text-muted)]">Monthly Ledger Total</span>' +
            '<span class="font-mono font-bold text-[var(--text-primary)] tabular-nums">' + esc(S.formatPKR(m.totalExpenses)) + '</span>' +
          '</footer>' +
        '</article>' +
      '</section>';

    var rowsHtml = filteredTxns.map(function (t) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + esc(t.id) + '</td>' +
          '<td class="px-4 py-3.5 text-sm font-medium text-[var(--text-primary)]">' + esc(t.product) + '</td>' +
          '<td class="px-4 py-3.5 text-xs font-semibold text-[var(--text-secondary)]">' + esc(t.type) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums text-[var(--text-secondary)]">' + esc(t.qty) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + esc(S.formatPKR(t.amount)) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">' + esc(t.date) + '</td>' +
          '<td class="px-4 py-3.5">' + badgeHtml(t.status) + '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="7" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No matching transactions found.</td></tr>';

    var txnSection =
      '<section class="flex flex-col gap-3">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
          '<div>' +
            '<h2 class="font-headline text-lg font-semibold text-[var(--text-primary)]">Recent Transactions</h2>' +
            '<p class="text-xs text-[var(--text-muted)]">Latest verified sales, stock movements, and supplier purchases in PKR</p>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            '<select data-filter="txnType" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' +
              '<option value="all"' + (txnFilter === 'all' ? ' selected' : '') + '>All Types</option>' +
              '<option value="Sale"' + (txnFilter === 'Sale' ? ' selected' : '') + '>Sale</option>' +
              '<option value="Stock In (+)"' + (txnFilter === 'Stock In (+)' ? ' selected' : '') + '>Stock In (+)</option>' +
              '<option value="Purchase"' + (txnFilter === 'Purchase' ? ' selected' : '') + '>Purchase</option>' +
              '<option value="Stock Out (-)"' + (txnFilter === 'Stock Out (-)' ? ' selected' : '') + '>Stock Out (-)</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="vip-table-wrap rounded-xl overflow-hidden">' +
          '<div class="overflow-x-auto">' +
            '<table class="vip-table w-full text-left border-collapse">' +
              '<thead><tr>' +
                '<th class="px-4 py-3 text-xs font-semibold th-gold">Transaction ID</th>' +
                '<th class="px-4 py-3 text-xs font-semibold">Product / Description</th>' +
                '<th class="px-4 py-3 text-xs font-semibold">Type</th>' +
                '<th class="px-4 py-3 text-xs font-semibold text-right">Quantity</th>' +
                '<th class="px-4 py-3 text-xs font-semibold text-right">Amount (PKR)</th>' +
                '<th class="px-4 py-3 text-xs font-semibold">Date</th>' +
                '<th class="px-4 py-3 text-xs font-semibold">Status</th>' +
              '</tr></thead>' +
              '<tbody>' + rowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</section>';

    return pageHeader('Executive Overview', 'Real-time inventory valuation, cash flow, and multi-warehouse performance in PKR for Lahore operations.', actions, 'Live Ledger') + kpis + chartsRow1 + chartsRow2 + txnSection;
  }

  function renderProducts(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var q = (ctx.search || '').toLowerCase();
    var catFilter = ctx.filters.prodCat || 'all';
    var statusFilter = ctx.filters.prodStatus || 'all';
    var whFilter = ctx.filters.prodWh || 'all';

    var filtered = state.products.filter(function (p) {
      var st = S.getStockStatus(p);
      return (catFilter === 'all' || p.category === catFilter) &&
        (statusFilter === 'all' || st === statusFilter) &&
        (whFilter === 'all' || p.warehouse === whFilter) &&
        (!q || (p.sku + ' ' + p.name + ' ' + p.category + ' ' + p.warehouse).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-products" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export CSV</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-import-csv" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">upload_file</span><span>Import CSV</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-product" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">add</span><span>Add New Product</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        kpiCard({ title: 'Active SKUs', value: m.totalSkus, sub: state.categories.length + ' product categories', icon: 'qr_code_2' }) +
        kpiCard({ title: 'Total Stock Units', value: m.totalUnits.toLocaleString('en-US'), sub: m.totalReserved + ' units reserved on orders', icon: 'warehouse' }) +
        kpiCard({ title: 'Stock Valuation', value: S.formatPKR(m.totalValuation), sub: 'Weighted average cost basis', icon: 'account_balance', prestige: true }) +
        kpiCard({ title: 'Low & Out of Stock', value: m.alertCount + ' SKUs', sub: m.outOfStockCount + ' out of stock • Reorder needed', icon: 'warning', valColor: 'text-[var(--warning)]', iconBg: 'bg-[var(--warning-bg)] border border-[var(--warning-border)] text-[var(--warning)]' }) +
      '</section>';

    var catOptions = '<option value="all">All Categories</option>' + state.categories.map(function (c) {
      return '<option value="' + esc(c.name) + '"' + (catFilter === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
    var whOptions = '<option value="all">All Warehouses</option>' + state.warehouses.map(function (w) {
      return '<option value="' + esc(w) + '"' + (whFilter === w ? ' selected' : '') + '>' + esc(w) + '</option>';
    }).join('');

    var rowsHtml = filtered.map(function (p) {
      var status = S.getStockStatus(p);
      var margin = p.price > 0 ? (((p.price - p.cost) / p.price) * 100).toFixed(1) : '0.0';
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + esc(p.sku) + '</td>' +
          '<td class="px-4 py-3.5"><div class="text-sm font-medium text-[var(--text-primary)]">' + esc(p.name) + '</div><div class="text-[11px] text-[var(--text-muted)]">' + esc(p.warehouse) + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + esc(p.category) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums text-[var(--text-muted)]">' + esc(S.formatPKR(p.cost)) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + esc(S.formatPKR(p.price)) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums text-[var(--success)]">' + margin + '%</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-right tabular-nums text-[var(--text-primary)]">' + esc(p.stock) + ' Units</td>' +
          '<td class="px-4 py-3.5">' + badgeHtml(status) + '</td>' +
          '<td class="px-4 py-3.5 text-right whitespace-nowrap">' +
            '<button type="button" data-action="edit-product:' + esc(p.id) + '" title="Edit SKU" class="p-1.5 rounded-md hover:bg-[var(--gold-tint)] text-[var(--text-muted)] hover:text-[var(--gold-bright)]"><span class="material-symbols-outlined text-[18px]">edit</span></button>' +
            '<button type="button" data-action="quick-stock-in:' + esc(p.sku) + '" title="Quick Stock In (+)" class="p-1.5 rounded-md hover:bg-[var(--success-bg)] text-[var(--text-muted)] hover:text-[var(--success)]"><span class="material-symbols-outlined text-[18px]">add_box</span></button>' +
            '<button type="button" data-action="delete-product:' + esc(p.id) + '" title="Delete SKU" class="p-1.5 rounded-md hover:bg-[var(--error-bg)] text-[var(--text-muted)] hover:text-[var(--error)]"><span class="material-symbols-outlined text-[18px]">delete</span></button>' +
          '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="9" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No products match the active filters.</td></tr>';

    return (
      pageHeader('Products Catalog', 'Manage SKU pricing, wholesale cost margins, and multi-warehouse stock levels across Lahore.', actions, m.totalSkus + ' Active SKUs') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<div class="flex flex-wrap items-center gap-2.5">' +
          '<select data-filter="prodCat" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' + catOptions + '</select>' +
          '<select data-filter="prodWh" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' + whOptions + '</select>' +
          '<select data-filter="prodStatus" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' +
            '<option value="all"' + (statusFilter === 'all' ? ' selected' : '') + '>All Stock Levels</option>' +
            '<option value="In Stock"' + (statusFilter === 'In Stock' ? ' selected' : '') + '>In Stock</option>' +
            '<option value="Low Stock"' + (statusFilter === 'Low Stock' ? ' selected' : '') + '>Low Stock</option>' +
            '<option value="Out of Stock"' + (statusFilter === 'Out of Stock' ? ' selected' : '') + '>Out of Stock</option>' +
          '</select>' +
        '</div>' +
        '<span class="text-xs text-[var(--text-muted)] tabular-nums">Showing ' + filtered.length + ' of ' + state.products.length + ' SKUs</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">SKU Code</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Product &amp; Warehouse</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Category</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Cost (PKR)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Selling Price</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Margin</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Stock Qty</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Status</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Actions</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderCategories(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var q = (ctx.search || '').toLowerCase();

    var enriched = state.categories.map(function (c) {
      var prods = state.products.filter(function (p) { return p.category === c.name; });
      var units = prods.reduce(function (a, p) { return a + (Number(p.stock) || 0); }, 0);
      var val = prods.reduce(function (a, p) { return a + ((Number(p.stock) || 0) * (Number(p.cost) || 0)); }, 0);
      return { cat: c, skuCount: prods.length, units: units, valuation: val };
    });

    var top = enriched.slice().sort(function (a, b) { return b.valuation - a.valuation; })[0];
    var highestMargin = state.categories.slice().sort(function (a, b) { return b.targetMargin - a.targetMargin; })[0];

    var actions =
      '<button type="button" data-action="open-modal-category" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">create_new_folder</span><span>Add Category</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        kpiCard({ title: 'Total Categories', value: state.categories.length, sub: 'Structured ERP divisions', icon: 'category' }) +
        kpiCard({ title: 'Top Valuation Category', value: top ? top.cat.name : '-', sub: top ? S.formatCompactPKR(top.valuation) + ' inventory value' : '-', icon: 'workspace_premium', prestige: true }) +
        kpiCard({ title: 'Highest Target Margin', value: highestMargin ? highestMargin.targetMargin + '%' : '0%', sub: highestMargin ? highestMargin.name : '-', icon: 'trending_up', subColor: 'text-[var(--success)]' }) +
        kpiCard({ title: 'Total Categorized Units', value: enriched.reduce(function (a, e) { return a + e.units; }, 0).toLocaleString('en-US'), sub: 'Across all Lahore hubs', icon: 'inventory' }) +
      '</section>';

    var filtered = enriched.filter(function (item) {
      return !q || (item.cat.name + ' ' + item.cat.code + ' ' + item.cat.manager + ' ' + item.cat.description).toLowerCase().indexOf(q) >= 0;
    });

    var cardsHtml = filtered.map(function (item) {
      var c = item.cat;
      return (
        '<article class="vip-card vip-card-interactive rounded-xl p-5 flex flex-col justify-between gap-4">' +
          '<div class="flex items-start justify-between gap-3">' +
            '<div>' +
              '<span class="font-mono text-[11px] font-semibold text-[var(--gold-bright)]">' + esc(c.code) + '</span>' +
              '<h3 class="font-headline text-lg font-bold text-[var(--text-primary)] mt-0.5">' + esc(c.name) + '</h3>' +
              '<p class="text-xs text-[var(--text-muted)] mt-1">' + esc(c.description) + '</p>' +
            '</div>' +
            badgeHtml(c.status) +
          '</div>' +
          '<div class="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs">' +
            '<div><span class="text-[var(--text-muted)] block">SKUs</span><span class="font-mono font-bold text-sm tabular-nums">' + item.skuCount + '</span></div>' +
            '<div><span class="text-[var(--text-muted)] block">Units</span><span class="font-mono font-bold text-sm tabular-nums">' + item.units + '</span></div>' +
            '<div><span class="text-[var(--text-muted)] block">Target Margin</span><span class="font-mono font-bold text-sm text-[var(--success)] tabular-nums">' + c.targetMargin + '%</span></div>' +
          '</div>' +
          '<div class="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">' +
            '<span class="font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + esc(S.formatPKR(item.valuation)) + '</span>' +
            '<div class="flex items-center gap-1.5">' +
              '<button type="button" data-action="view-cat-products:' + esc(c.name) + '" class="vip-btn-secondary px-2.5 py-1 rounded-md text-[11px] font-semibold">View SKUs</button>' +
              '<button type="button" data-action="delete-category:' + esc(c.id) + '" title="Delete category" class="p-1 rounded-md hover:bg-[var(--error-bg)] text-[var(--text-muted)] hover:text-[var(--error)]"><span class="material-symbols-outlined text-[16px]">delete</span></button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    return (
      pageHeader('Categories & Margin Architecture', 'Organize product lines, category supervisors, and PKR gross margin benchmarks.', actions, 'Inventory Taxonomy') +
      kpis +
      '<section class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">' + cardsHtml + '</section>'
    );
  }

  function renderStockIn(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var q = (ctx.search || '').toLowerCase();
    var wh = ctx.filters.inWh || 'all';

    var totalUnitsIn = state.stockIn.reduce(function (a, r) { return a + (Number(r.qty) || 0); }, 0);
    var totalValIn = state.stockIn.reduce(function (a, r) { return a + (Number(r.total) || 0); }, 0);

    var filtered = state.stockIn.filter(function (r) {
      return (wh === 'all' || r.warehouse === wh) &&
        (!q || (r.id + ' ' + r.sku + ' ' + r.productName + ' ' + r.supplier + ' ' + r.warehouse).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-stock-in" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export GRN Ledger</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-stock-in" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">add_box</span><span>Record Stock In (+)</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        kpiCard({ title: 'Total Units Received', value: totalUnitsIn.toLocaleString('en-US') + ' Units', sub: state.stockIn.length + ' verified GRN lots', icon: 'add_box', iconBg: 'bg-[var(--success-bg)] border border-[var(--success-border)] text-[var(--success)]' }) +
        kpiCard({ title: 'Stock In Valuation', value: S.formatPKR(totalValIn), sub: 'Added to Lahore warehouse assets', icon: 'account_balance', prestige: true }) +
        kpiCard({ title: 'Latest GRN Lot', value: state.stockIn[0] ? state.stockIn[0].id : '-', sub: state.stockIn[0] ? state.stockIn[0].date : '-', icon: 'fact_check' }) +
        kpiCard({ title: 'Receiving Hubs', value: state.warehouses.length + ' Active', sub: 'Main HQ, Gulberg, Shah Alam, Sundar', icon: 'warehouse' }) +
      '</section>';

    var whOptions = '<option value="all">All Warehouses</option>' + state.warehouses.map(function (w) {
      return '<option value="' + esc(w) + '"' + (wh === w ? ' selected' : '') + '>' + esc(w) + '</option>';
    }).join('');

    var rowsHtml = filtered.map(function (r) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + esc(r.id) + '</td>' +
          '<td class="px-4 py-3.5"><div class="text-sm font-medium text-[var(--text-primary)]">' + esc(r.productName) + '</div><div class="font-mono text-[11px] text-[var(--text-muted)]">' + esc(r.sku) + ' • ' + esc(r.notes || '') + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + esc(r.supplier) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + esc(r.warehouse) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-bold text-right tabular-nums text-[var(--success)]">+' + esc(r.qty) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + esc(S.formatPKR(r.total)) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">' + esc(r.date) + '</td>' +
          '<td class="px-4 py-3.5">' + badgeHtml(r.status) + '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="8" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No Stock In records match.</td></tr>';

    return (
      pageHeader('Stock In (+) Receiving Ledger', 'Log inbound supplier deliveries, Goods Received Notes (GRN), and real-time warehouse replenishment.', actions, 'Inbound Logistics') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<select data-filter="inWh" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' + whOptions + '</select>' +
        '<span class="text-xs text-[var(--text-muted)]">All GRNs increment live product inventory automatically</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">GRN ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Product &amp; Batch Notes</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Supplier</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Warehouse Hub</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Qty (+)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Total Cost (PKR)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Date</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Status</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderStockOut(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var q = (ctx.search || '').toLowerCase();
    var reason = ctx.filters.outReason || 'all';

    var totalUnitsOut = state.stockOut.reduce(function (a, r) { return a + (Number(r.qty) || 0); }, 0);
    var totalValOut = state.stockOut.reduce(function (a, r) { return a + (Number(r.total) || 0); }, 0);
    var damagedUnits = state.stockOut.filter(function (r) { return r.reason === 'Damaged / Defective'; }).reduce(function (a, r) { return a + (Number(r.qty) || 0); }, 0);

    var filtered = state.stockOut.filter(function (r) {
      return (reason === 'all' || r.reason === reason) &&
        (!q || (r.id + ' ' + r.sku + ' ' + r.productName + ' ' + r.destination + ' ' + r.reason).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-stock-out" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export Dispatch Log</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-stock-out" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">indeterminate_check_box</span><span>Record Stock Out (-)</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        kpiCard({ title: 'Total Units Dispatched', value: totalUnitsOut.toLocaleString('en-US') + ' Units', sub: state.stockOut.length + ' outbound gate passes', icon: 'indeterminate_check_box' }) +
        kpiCard({ title: 'Outbound Value', value: S.formatPKR(totalValOut), sub: 'Dispatches, transfers & claims', icon: 'local_shipping', prestige: true }) +
        kpiCard({ title: 'Damaged / RMA Units', value: damagedUnits + ' Units', sub: 'Tracked for vendor claim recovery', icon: 'report_problem', valColor: 'text-[var(--warning)]', iconBg: 'bg-[var(--warning-bg)] border border-[var(--warning-border)] text-[var(--warning)]' }) +
        kpiCard({ title: 'Inter-Hub Transfers', value: state.stockOut.filter(function (r) { return r.reason === 'Inter-Warehouse Transfer'; }).length + ' Batches', sub: 'Lahore depot balancing', icon: 'sync_alt' }) +
      '</section>';

    var rowsHtml = filtered.map(function (r) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + esc(r.id) + '</td>' +
          '<td class="px-4 py-3.5"><div class="text-sm font-medium text-[var(--text-primary)]">' + esc(r.productName) + '</div><div class="font-mono text-[11px] text-[var(--text-muted)]">' + esc(r.sku) + ' • ' + esc(r.notes || '') + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs font-semibold text-[var(--text-secondary)]">' + esc(r.reason) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + esc(r.destination) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-bold text-right tabular-nums text-[var(--warning)]">-' + esc(r.qty) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + esc(S.formatPKR(r.total)) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">' + esc(r.date) + '</td>' +
          '<td class="px-4 py-3.5">' + badgeHtml(r.status) + '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="8" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No Stock Out records match.</td></tr>';

    return (
      pageHeader('Stock Out (-) Dispatch & Adjustments', 'Control gate passes, inter-warehouse transfers, showroom displays, and damaged stock write-offs.', actions, 'Outbound Control') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<select data-filter="outReason" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' +
          '<option value="all"' + (reason === 'all' ? ' selected' : '') + '>All Dispatch Reasons</option>' +
          '<option value="Client Dispatch"' + (reason === 'Client Dispatch' ? ' selected' : '') + '>Client Dispatch</option>' +
          '<option value="Inter-Warehouse Transfer"' + (reason === 'Inter-Warehouse Transfer' ? ' selected' : '') + '>Inter-Warehouse Transfer</option>' +
          '<option value="Showroom Display"' + (reason === 'Showroom Display' ? ' selected' : '') + '>Showroom Display</option>' +
          '<option value="Damaged / Defective"' + (reason === 'Damaged / Defective' ? ' selected' : '') + '>Damaged / Defective</option>' +
        '</select>' +
        '<span class="text-xs text-[var(--text-muted)]">Stock deductions validate against live warehouse quantities</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">Gate Pass ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Product &amp; Notes</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Reason</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Destination</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Qty (-)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Value (PKR)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Date</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Status</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderSales(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var q = (ctx.search || '').toLowerCase();
    var payFilter = ctx.filters.payStatus || 'all';

    var avgOrder = state.sales.length ? Math.round(m.totalSalesRevenue / state.sales.length) : 0;

    var filtered = state.sales.filter(function (s) {
      return (payFilter === 'all' || s.status === payFilter) &&
        (!q || (s.id + ' ' + s.customer + ' ' + s.channel + ' ' + s.status).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-sales" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export Sales Register</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-sale" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">receipt</span><span>Create Sale Invoice</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        kpiCard({ title: "Today's Sales", value: S.formatPKR(m.todaySales), sub: 'Active day billing', icon: 'payments' }) +
        kpiCard({ title: 'December Revenue', value: S.formatPKR(m.decRevenue), sub: '+18.6% vs Nov 2026', icon: 'trending_up', prestige: true }) +
        kpiCard({ title: 'Receivables Pending', value: S.formatPKR(m.totalReceivables), sub: 'Corporate credit balances', icon: 'schedule', valColor: 'text-[var(--warning)]', iconBg: 'bg-[var(--warning-bg)] border border-[var(--warning-border)] text-[var(--warning)]' }) +
        kpiCard({ title: 'Average Order Value', value: S.formatPKR(avgOrder), sub: 'B2B & Showroom blend', icon: 'shopping_cart' }) +
      '</section>';

    var rowsHtml = filtered.map(function (s) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + esc(s.id) + '</td>' +
          '<td class="px-4 py-3.5"><div class="text-sm font-medium text-[var(--text-primary)]">' + esc(s.customer) + '</div><div class="text-[11px] text-[var(--text-muted)]">' + esc(s.paymentMethod) + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + esc(s.channel) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums text-[var(--text-secondary)]">' + esc(s.itemsCount) + ' Units</td>' +
          '<td class="px-4 py-3.5 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + esc(S.formatPKR(s.total)) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">' + esc(s.date) + '</td>' +
          '<td class="px-4 py-3.5">' + badgeHtml(s.status) + '</td>' +
          '<td class="px-4 py-3.5 text-right whitespace-nowrap">' +
            '<button type="button" data-action="view-invoice:' + esc(s.id) + '" title="View & Print VIP Invoice" class="p-1.5 rounded-md hover:bg-[var(--gold-tint)] text-[var(--text-muted)] hover:text-[var(--gold-bright)]"><span class="material-symbols-outlined text-[18px]">print</span></button>' +
            (s.status !== 'Paid' ? '<button type="button" data-action="mark-sale-paid:' + esc(s.id) + '" title="Mark Fully Paid" class="p-1.5 rounded-md hover:bg-[var(--success-bg)] text-[var(--text-muted)] hover:text-[var(--success)]"><span class="material-symbols-outlined text-[18px]">check_circle</span></button>' : '') +
          '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="8" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No invoices match the filter.</td></tr>';

    return (
      pageHeader('Sales & Invoices', 'Track wholesale orders, retail POS billing, printable luxury invoices, and PKR settlements.', actions, 'POS & B2B Billing') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<select data-filter="payStatus" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' +
          '<option value="all"' + (payFilter === 'all' ? ' selected' : '') + '>All Payment Statuses</option>' +
          '<option value="Paid"' + (payFilter === 'Paid' ? ' selected' : '') + '>Paid</option>' +
          '<option value="Partial"' + (payFilter === 'Partial' ? ' selected' : '') + '>Partial</option>' +
          '<option value="Pending"' + (payFilter === 'Pending' ? ' selected' : '') + '>Pending</option>' +
        '</select>' +
        '<span class="text-xs text-[var(--text-muted)] tabular-nums">December 2026 Ledger • ' + filtered.length + ' Invoices</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">Invoice ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Customer &amp; Method</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Channel</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Items</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Total (PKR)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Date</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Status</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Actions</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderPurchases(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var q = (ctx.search || '').toLowerCase();
    var poStatus = ctx.filters.poStatus || 'all';

    var openPOs = state.purchases.filter(function (p) { return p.status !== 'Received'; }).length;

    var filtered = state.purchases.filter(function (p) {
      return (poStatus === 'all' || p.status === poStatus) &&
        (!q || (p.id + ' ' + p.supplier + ' ' + p.productName + ' ' + p.sku).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-purchases" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export POs</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-purchase" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">shopping_bag</span><span>New Purchase Order</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        kpiCard({ title: 'Monthly Procurement', value: S.formatPKR(m.totalPurchases), sub: state.purchases.length + ' Purchase Orders', icon: 'shopping_bag', prestige: true }) +
        kpiCard({ title: 'Open / In-Transit POs', value: openPOs + ' Orders', sub: 'Awaiting Lahore warehouse intake', icon: 'local_shipping' }) +
        kpiCard({ title: 'Supplier Payables Due', value: S.formatPKR(m.totalPayables), sub: 'Across verified OEMs', icon: 'account_balance_wallet', valColor: 'text-[var(--warning)]', iconBg: 'bg-[var(--warning-bg)] border border-[var(--warning-border)] text-[var(--warning)]' }) +
        kpiCard({ title: 'Average Lead Time', value: '2.8 Days', sub: 'Karachi & Lahore vendor network', icon: 'schedule' }) +
      '</section>';

    var rowsHtml = filtered.map(function (p) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + esc(p.id) + '</td>' +
          '<td class="px-4 py-3.5"><div class="text-sm font-medium text-[var(--text-primary)]">' + esc(p.productName) + '</div><div class="font-mono text-[11px] text-[var(--text-muted)]">' + esc(p.sku) + ' • ' + esc(p.warehouse) + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + esc(p.supplier) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums text-[var(--text-secondary)]">' + esc(p.qty) + ' Units</td>' +
          '<td class="px-4 py-3.5 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + esc(S.formatPKR(p.total)) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">' + esc(p.expectedDate) + '</td>' +
          '<td class="px-4 py-3.5">' + badgeHtml(p.status) + '</td>' +
          '<td class="px-4 py-3.5 text-right whitespace-nowrap">' +
            (p.status !== 'Received'
              ? '<button type="button" data-action="receive-po:' + esc(p.id) + '" class="vip-btn-primary px-2.5 py-1 rounded-md text-[11px] font-semibold">Receive Stock</button>'
              : badgeHtml(p.paymentStatus)) +
          '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="8" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No Purchase Orders found.</td></tr>';

    return (
      pageHeader('Purchases & Procurement Orders', 'Issue vendor Purchase Orders, track inbound freight, and receive shipments directly into inventory.', actions, 'Procurement') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<select data-filter="poStatus" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' +
          '<option value="all"' + (poStatus === 'all' ? ' selected' : '') + '>All PO Statuses</option>' +
          '<option value="Received"' + (poStatus === 'Received' ? ' selected' : '') + '>Received</option>' +
          '<option value="In Transit"' + (poStatus === 'In Transit' ? ' selected' : '') + '>In Transit</option>' +
          '<option value="Ordered"' + (poStatus === 'Ordered' ? ' selected' : '') + '>Ordered</option>' +
        '</select>' +
        '<span class="text-xs text-[var(--text-muted)]">Clicking "Receive Stock" automatically generates a GRN &amp; updates SKU stock</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">PO Number</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Item &amp; Target Hub</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Supplier</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Qty</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Total (PKR)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">ETA / Date</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Delivery</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Action / Payment</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  global.RehmanScreensCore = {
    esc: esc,
    badgeHtml: badgeHtml,
    kpiCard: kpiCard,
    pageHeader: pageHeader,
    renderDashboard: renderDashboard,
    renderProducts: renderProducts,
    renderCategories: renderCategories,
    renderStockIn: renderStockIn,
    renderStockOut: renderStockOut,
    renderSales: renderSales,
    renderPurchases: renderPurchases
  };
})(window);
