/* ==========================================================================
   REHMAN INVENTORY PRO — Operations, Finance & Governance Screens
   (Customers, Suppliers, Expenses, Profit & Loss, Reports, Staff, Settings, Backup)
   ========================================================================== */

(function (global) {
  'use strict';

  function C() { return global.RehmanScreensCore; }

  function renderCustomers(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var q = (ctx.search || '').toLowerCase();
    var tierFilter = ctx.filters.custTier || 'all';

    var vipCount = state.customers.filter(function (c) { return c.tier === 'VIP Corporate'; }).length;
    var topCust = state.customers.slice().sort(function (a, b) { return b.totalSpent - a.totalSpent; })[0];

    var filtered = state.customers.filter(function (c) {
      return (tierFilter === 'all' || c.tier === tierFilter) &&
        (!q || (c.id + ' ' + c.name + ' ' + c.contact + ' ' + c.city + ' ' + c.tier).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-customers" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export CRM</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-customer" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">person_add</span><span>Add Customer</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        C().kpiCard({ title: 'Active Client Accounts', value: state.customers.length, sub: 'Lahore B2B, Corporate & Showroom', icon: 'groups' }) +
        C().kpiCard({ title: 'VIP Corporate Tier', value: vipCount + ' Accounts', sub: 'Priority credit & dedicated dispatch', icon: 'workspace_premium', prestige: true }) +
        C().kpiCard({ title: 'Total Receivables', value: S.formatPKR(m.totalReceivables), sub: 'Open corporate credit balances', icon: 'payments', valColor: 'text-[var(--warning)]', iconBg: 'bg-[var(--warning-bg)] border border-[var(--warning-border)] text-[var(--warning)]' }) +
        C().kpiCard({ title: 'Top Lifetime Buyer', value: topCust ? S.formatCompactPKR(topCust.totalSpent) : '-', sub: topCust ? topCust.name : '-', icon: 'military_tech', subColor: 'text-[var(--success)]' }) +
      '</section>';

    var rowsHtml = filtered.map(function (c) {
      var util = c.creditLimit > 0 ? Math.min(100, Math.round((c.receivable / c.creditLimit) * 100)) : 0;
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + C().esc(c.id) + '</td>' +
          '<td class="px-4 py-3.5"><div class="text-sm font-medium text-[var(--text-primary)]">' + C().esc(c.name) + '</div><div class="text-[11px] text-[var(--text-muted)]">' + C().esc(c.contact) + ' • ' + C().esc(c.phone) + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + C().esc(c.city) + '</td>' +
          '<td class="px-4 py-3.5">' + C().badgeHtml(c.tier) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums text-[var(--text-primary)]">' + C().esc(S.formatPKR(c.totalSpent)) + '</td>' +
          '<td class="px-4 py-3.5 text-right">' +
            '<div class="font-mono text-xs font-semibold tabular-nums ' + (c.receivable > 0 ? 'text-[var(--warning)]' : 'text-[var(--success)]') + '">' + C().esc(S.formatPKR(c.receivable)) + '</div>' +
            '<div class="text-[10px] text-[var(--text-muted)] tabular-nums">Limit ' + C().esc(S.formatCompactPKR(c.creditLimit)) + ' (' + util + '%)</div>' +
          '</td>' +
          '<td class="px-4 py-3.5 text-right whitespace-nowrap">' +
            (c.receivable > 0
              ? '<button type="button" data-action="receive-cust-pay:' + C().esc(c.id) + '" class="vip-btn-primary px-2.5 py-1 rounded-md text-[11px] font-semibold">Receive Payment</button>'
              : '<span class="text-xs text-[var(--success)] font-medium">Settled</span>') +
          '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="7" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No customers match.</td></tr>';

    return (
      C().pageHeader('Customers & Receivables CRM', 'Manage VIP corporate buyers, wholesale credit limits, and outstanding PKR collections.', actions, 'Client Ledger') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<select data-filter="custTier" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' +
          '<option value="all"' + (tierFilter === 'all' ? ' selected' : '') + '>All Client Tiers</option>' +
          '<option value="VIP Corporate"' + (tierFilter === 'VIP Corporate' ? ' selected' : '') + '>VIP Corporate</option>' +
          '<option value="Wholesale B2B"' + (tierFilter === 'Wholesale B2B' ? ' selected' : '') + '>Wholesale B2B</option>' +
          '<option value="Retail Showroom"' + (tierFilter === 'Retail Showroom' ? ' selected' : '') + '>Retail Showroom</option>' +
        '</select>' +
        '<span class="text-xs text-[var(--text-muted)]">' + filtered.length + ' verified accounts</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">Client ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Customer &amp; Contact</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Location</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Tier</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Total Business</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Receivable / Limit</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Settlement</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderSuppliers(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var q = (ctx.search || '').toLowerCase();
    var catFilter = ctx.filters.supCat || 'all';

    var totalSupplied = state.suppliers.reduce(function (a, s) { return a + (Number(s.totalSupplied) || 0); }, 0);

    var filtered = state.suppliers.filter(function (s) {
      return (catFilter === 'all' || s.category === catFilter) &&
        (!q || (s.id + ' ' + s.name + ' ' + s.contact + ' ' + s.city + ' ' + s.ntn).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-suppliers" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export Vendors</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-supplier" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">local_shipping</span><span>Add Supplier</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        C().kpiCard({ title: 'Verified Suppliers', value: state.suppliers.length + ' OEMs', sub: 'Authorized distributors & factories', icon: 'local_shipping' }) +
        C().kpiCard({ title: 'Cumulative Volume', value: S.formatPKR(totalSupplied), sub: 'YTD certified procurement', icon: 'account_balance', prestige: true }) +
        C().kpiCard({ title: 'Outstanding Payables', value: S.formatPKR(m.totalPayables), sub: 'Open vendor credit invoices', icon: 'payments', valColor: 'text-[var(--warning)]', iconBg: 'bg-[var(--warning-bg)] border border-[var(--warning-border)] text-[var(--warning)]' }) +
        C().kpiCard({ title: 'On-Time SLA', value: '97.4%', sub: 'Average 2.8-day Lahore intake', icon: 'verified', subColor: 'text-[var(--success)]' }) +
      '</section>';

    var catOpts = '<option value="all">All Categories</option>' + state.categories.map(function (c) {
      return '<option value="' + C().esc(c.name) + '"' + (catFilter === c.name ? ' selected' : '') + '>' + C().esc(c.name) + '</option>';
    }).join('');

    var rowsHtml = filtered.map(function (s) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + C().esc(s.id) + '</td>' +
          '<td class="px-4 py-3.5"><div class="text-sm font-medium text-[var(--text-primary)]">' + C().esc(s.name) + '</div><div class="text-[11px] text-[var(--text-muted)]">' + C().esc(s.contact) + ' • NTN ' + C().esc(s.ntn) + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + C().esc(s.category) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + C().esc(s.city) + '<div class="text-[11px] text-[var(--text-muted)]">Lead: ' + C().esc(s.leadTime) + ' • ★ ' + C().esc(s.rating) + '</div></td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums text-[var(--text-primary)]">' + C().esc(S.formatPKR(s.totalSupplied)) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-right tabular-nums ' + (s.payable > 0 ? 'text-[var(--warning)]' : 'text-[var(--success)]') + '">' + C().esc(S.formatPKR(s.payable)) + '</td>' +
          '<td class="px-4 py-3.5 text-right whitespace-nowrap">' +
            (s.payable > 0
              ? '<button type="button" data-action="pay-supplier:' + C().esc(s.id) + '" class="vip-btn-primary px-2.5 py-1 rounded-md text-[11px] font-semibold">Pay Balance</button>'
              : '<span class="text-xs text-[var(--success)] font-medium">Cleared</span>') +
          '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="7" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No suppliers match.</td></tr>';

    return (
      C().pageHeader('Suppliers & Vendor Payables', 'Manage authorized brand distributors, NTN compliance records, lead times, and vendor settlements.', actions, 'Vendor Network') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<select data-filter="supCat" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' + catOpts + '</select>' +
        '<span class="text-xs text-[var(--text-muted)]">' + filtered.length + ' verified suppliers</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">Vendor ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Supplier &amp; NTN</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Specialty</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Hub &amp; SLA</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Total Supplied</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Payable Due</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Action</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderExpenses(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var q = (ctx.search || '').toLowerCase();
    var catFilter = ctx.filters.expCat || 'all';

    var freightTotal = state.expenses.filter(function (e) { return e.category === 'Freight & Logistics'; }).reduce(function (a, e) { return a + (Number(e.amount) || 0); }, 0);
    var payrollTotal = state.expenses.filter(function (e) { return e.category === 'Payroll'; }).reduce(function (a, e) { return a + (Number(e.amount) || 0); }, 0);

    var filtered = state.expenses.filter(function (e) {
      return (catFilter === 'all' || e.category === catFilter) &&
        (!q || (e.id + ' ' + e.title + ' ' + e.category + ' ' + e.method + ' ' + e.status).toLowerCase().indexOf(q) >= 0);
    });

    var actions =
      '<button type="button" data-action="export-expenses" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export Expense Sheet</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-expense" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">add_card</span><span>Record Expense</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        C().kpiCard({ title: "Today's Expenses", value: S.formatPKR(m.todayExpenses), sub: 'Logistics & utility vouchers', icon: 'receipt_long' }) +
        C().kpiCard({ title: 'Monthly Expenses', value: S.formatPKR(m.totalExpenses), sub: 'Within 8.0% budget cap', icon: 'account_balance_wallet', prestige: true }) +
        C().kpiCard({ title: 'Warehouse & Freight', value: S.formatPKR(freightTotal), sub: 'Container & depot transit', icon: 'local_shipping' }) +
        C().kpiCard({ title: 'Staff Payroll (Lahore)', value: S.formatPKR(payrollTotal), sub: state.staff.length + ' staff members', icon: 'groups', subColor: 'text-[var(--success)]' }) +
      '</section>';

    var rowsHtml = filtered.map(function (e) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + C().esc(e.id) + '</td>' +
          '<td class="px-4 py-3.5 text-sm font-medium text-[var(--text-primary)]">' + C().esc(e.title) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + C().esc(e.category) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)]">' + C().esc(e.method) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + C().esc(S.formatPKR(e.amount)) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">' + C().esc(e.date) + '</td>' +
          '<td class="px-4 py-3.5">' + C().badgeHtml(e.status) + '</td>' +
          '<td class="px-4 py-3.5 text-right whitespace-nowrap">' +
            (e.status === 'Pending'
              ? '<button type="button" data-action="approve-expense:' + C().esc(e.id) + '" class="vip-btn-primary px-2.5 py-1 rounded-md text-[11px] font-semibold">Approve</button>'
              : '<span class="text-xs text-[var(--text-muted)]">Signed</span>') +
          '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="8" class="px-4 py-8 text-center text-sm text-[var(--text-muted)]">No expense vouchers match.</td></tr>';

    return (
      C().pageHeader('Expenses & Operating Ledger', 'Monitor warehouse rent, freight logistics, staff payroll, and utility vouchers in PKR.', actions, 'Cost Control') +
      kpis +
      '<div class="vip-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
        '<select data-filter="expCat" class="vip-input px-3 py-1.5 rounded-lg text-xs font-medium">' +
          '<option value="all"' + (catFilter === 'all' ? ' selected' : '') + '>All Categories</option>' +
          '<option value="Freight & Logistics"' + (catFilter === 'Freight & Logistics' ? ' selected' : '') + '>Freight &amp; Logistics</option>' +
          '<option value="Utilities"' + (catFilter === 'Utilities' ? ' selected' : '') + '>Utilities</option>' +
          '<option value="Warehouse Rent"' + (catFilter === 'Warehouse Rent' ? ' selected' : '') + '>Warehouse Rent</option>' +
          '<option value="Payroll"' + (catFilter === 'Payroll' ? ' selected' : '') + '>Payroll</option>' +
          '<option value="Procurement & Imports"' + (catFilter === 'Procurement & Imports' ? ' selected' : '') + '>Procurement &amp; Imports</option>' +
        '</select>' +
        '<span class="text-xs text-[var(--text-muted)]">Approved by ' + C().esc(state.settings.ownerName) + '</span>' +
      '</div>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">Voucher ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Expense Title</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Category</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Payment Method</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Amount (PKR)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Date</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Status</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Approval</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  function renderProfitLoss(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var m = S.getMetrics();
    var period = ctx.filters.plPeriod || 'Dec 2026';

    var mult = period === 'FY 2026' ? 11.2 : (period === 'Q4 2026' ? 2.95 : 1);
    var revenue = Math.round(m.decRevenue * mult);
    var cogs = Math.round(revenue * 0.725);
    var grossProfit = revenue - cogs;
    var opex = Math.round(m.totalExpenses * mult);
    var ebitda = grossProfit - opex;
    var taxProvision = Math.round(Math.max(0, ebitda) * 0.08);
    var netProfit = ebitda - taxProvision;
    var netMargin = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : '0.0';

    var actions =
      '<select data-filter="plPeriod" class="vip-input px-3 py-2 rounded-lg text-xs font-semibold">' +
        '<option value="Dec 2026"' + (period === 'Dec 2026' ? ' selected' : '') + '>December 2026</option>' +
        '<option value="Q4 2026"' + (period === 'Q4 2026' ? ' selected' : '') + '>Q4 2026 (Oct–Dec)</option>' +
        '<option value="FY 2026"' + (period === 'FY 2026' ? ' selected' : '') + '>FY 2026 Full Year</option>' +
      '</select>' +
      '<button type="button" data-action="export-pl" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Export CSV</span>' +
      '</button>' +
      '<button type="button" data-action="print-page" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">print</span><span>Print Statement</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        C().kpiCard({ title: 'Gross Revenue (' + period + ')', value: S.formatPKR(revenue), sub: 'Wholesale, Corporate & POS', icon: 'payments' }) +
        C().kpiCard({ title: 'Cost of Goods Sold', value: S.formatPKR(cogs), sub: '72.5% weighted SKU cost', icon: 'inventory_2' }) +
        C().kpiCard({ title: 'Gross Profit', value: S.formatPKR(grossProfit), sub: '27.5% gross margin', icon: 'trending_up', subColor: 'text-[var(--success)]' }) +
        C().kpiCard({ title: 'Net Operating Profit', value: S.formatPKR(netProfit), sub: netMargin + '% net margin after tax', icon: 'account_balance', prestige: true }) +
      '</section>';

    // Group expenses for P&L line items
    var expByCat = {};
    state.expenses.forEach(function (e) {
      expByCat[e.category] = (expByCat[e.category] || 0) + Math.round((Number(e.amount) || 0) * mult);
    });

    var expLines = Object.keys(expByCat).map(function (cat) {
      return (
        '<tr>' +
          '<td class="px-5 py-3 pl-8 text-xs text-[var(--text-secondary)]">Operating Expense — ' + C().esc(cat) + '</td>' +
          '<td class="px-5 py-3 font-mono text-xs text-right tabular-nums text-[var(--error)]">(' + C().esc(S.formatPKR(expByCat[cat])) + ')</td>' +
          '<td class="px-5 py-3 font-mono text-xs text-right tabular-nums text-[var(--text-muted)]">' + ((expByCat[cat] / Math.max(1, revenue)) * 100).toFixed(1) + '%</td>' +
        '</tr>'
      );
    }).join('');

    var statement =
      '<section id="print-area" class="vip-table-wrap rounded-xl overflow-hidden">' +
        '<div class="p-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">' +
          '<div>' +
            '<h2 class="font-headline text-lg font-bold text-[var(--text-primary)]">Executive Income Statement (P&amp;L) — ' + C().esc(period) + '</h2>' +
            '<p class="text-xs text-[var(--text-muted)]">' + C().esc(state.settings.businessName) + ' • NTN ' + C().esc(state.settings.ntn) + ' • Prepared for ' + C().esc(state.settings.ownerName) + '</p>' +
          '</div>' +
          '<span class="badge-gold px-3 py-1 rounded-full text-xs font-semibold">Audited Ledger Format</span>' +
        '</div>' +
        '<div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
          '<thead><tr>' +
            '<th class="px-5 py-3 text-xs font-semibold th-gold">Account Line Item</th>' +
            '<th class="px-5 py-3 text-xs font-semibold text-right">Amount (PKR)</th>' +
            '<th class="px-5 py-3 text-xs font-semibold text-right">% of Revenue</th>' +
          '</tr></thead>' +
          '<tbody>' +
            '<tr><td class="px-5 py-3 text-sm font-semibold text-[var(--text-primary)]">Gross Sales Revenue (B2B + Corporate + Showroom)</td><td class="px-5 py-3 font-mono text-sm font-bold text-right tabular-nums text-[var(--text-primary)]">' + C().esc(S.formatPKR(revenue)) + '</td><td class="px-5 py-3 font-mono text-xs text-right tabular-nums">100.0%</td></tr>' +
            '<tr><td class="px-5 py-3 pl-8 text-xs text-[var(--text-secondary)]">Less: Cost of Goods Sold (COGS)</td><td class="px-5 py-3 font-mono text-xs text-right tabular-nums text-[var(--error)]">(' + C().esc(S.formatPKR(cogs)) + ')</td><td class="px-5 py-3 font-mono text-xs text-right tabular-nums text-[var(--text-muted)]">72.5%</td></tr>' +
            '<tr class="bg-[var(--gold-tint)]"><td class="px-5 py-3.5 text-sm font-bold text-[var(--gold-bright)]">Gross Profit</td><td class="px-5 py-3.5 font-mono text-sm font-bold text-right tabular-nums text-[var(--gold-bright)]">' + C().esc(S.formatPKR(grossProfit)) + '</td><td class="px-5 py-3.5 font-mono text-xs font-bold text-right tabular-nums text-[var(--gold-bright)]">27.5%</td></tr>' +
            expLines +
            '<tr><td class="px-5 py-3 text-sm font-semibold text-[var(--text-primary)]">EBITDA / Operating Income</td><td class="px-5 py-3 font-mono text-sm font-semibold text-right tabular-nums text-[var(--text-primary)]">' + C().esc(S.formatPKR(ebitda)) + '</td><td class="px-5 py-3 font-mono text-xs text-right tabular-nums">' + ((ebitda / Math.max(1, revenue)) * 100).toFixed(1) + '%</td></tr>' +
            '<tr><td class="px-5 py-3 pl-8 text-xs text-[var(--text-secondary)]">Less: FBR Corporate &amp; Turnover Tax Provision (Est. 8%)</td><td class="px-5 py-3 font-mono text-xs text-right tabular-nums text-[var(--warning)]">(' + C().esc(S.formatPKR(taxProvision)) + ')</td><td class="px-5 py-3 font-mono text-xs text-right tabular-nums text-[var(--text-muted)]">' + ((taxProvision / Math.max(1, revenue)) * 100).toFixed(1) + '%</td></tr>' +
            '<tr class="bg-[var(--success-bg)]"><td class="px-5 py-4 text-base font-bold text-[var(--success)]">Net Profit After Tax</td><td class="px-5 py-4 font-mono text-base font-bold text-right tabular-nums text-[var(--success)]">' + C().esc(S.formatPKR(netProfit)) + '</td><td class="px-5 py-4 font-mono text-sm font-bold text-right tabular-nums text-[var(--success)]">' + netMargin + '%</td></tr>' +
          '</tbody>' +
        '</table></div>' +
      '</section>';

    return C().pageHeader('Profit & Loss Financial Statement', 'Executive income statement, COGS margins, operating expense ratios, and FBR tax provisions.', actions, 'Financial Intelligence') + kpis + statement;
  }

  function renderReports(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var activeReport = ctx.filters.reportType || 'valuation';

    var reportCards = [
      { id: 'valuation', title: 'Inventory Valuation', desc: 'Cost vs retail value across 4 Lahore hubs', icon: 'warehouse' },
      { id: 'low-stock', title: 'Low Stock & Reorder', desc: 'Critical SKUs below threshold needing POs', icon: 'warning' },
      { id: 'top-skus', title: 'Margin & SKU Ranking', desc: 'Profitability % per SKU & unit potential', icon: 'workspace_premium' },
      { id: 'receivables', title: 'Receivables Aging', desc: 'Customer credit utilization & balances due', icon: 'groups' },
      { id: 'payables', title: 'Vendor Payables', desc: 'Supplier balances & procurement volume', icon: 'local_shipping' },
      { id: 'tax', title: 'FBR / GST Summary', desc: 'Monthly taxable turnover & ' + state.settings.taxRate + '% GST estimate', icon: 'account_balance' }
    ];

    var cardsHtml = reportCards.map(function (rc) {
      var active = activeReport === rc.id;
      return (
        '<button type="button" data-action="select-report:' + rc.id + '" class="text-left rounded-xl p-4 flex items-start gap-3 transition-all ' + (active ? 'vip-card-prestige' : 'vip-card vip-card-interactive') + '">' +
          '<span class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ' + (active ? 'bg-amber-400/20 text-[#F3D578]' : 'bg-[var(--gold-tint)] text-[var(--gold-bright)]') + '">' +
            '<span class="material-symbols-outlined text-[20px]">' + rc.icon + '</span>' +
          '</span>' +
          '<div>' +
            '<h3 class="font-headline text-sm font-bold ' + (active ? 'text-[#F3D578]' : 'text-[var(--text-primary)]') + '">' + C().esc(rc.title) + '</h3>' +
            '<p class="text-xs ' + (active ? 'text-slate-300' : 'text-[var(--text-muted)]') + ' mt-0.5">' + C().esc(rc.desc) + '</p>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    var tableHead = '';
    var tableRows = '';
    var reportTitle = '';

    if (activeReport === 'valuation') {
      reportTitle = 'Warehouse Inventory Valuation Report';
      tableHead = '<th class="px-4 py-3 text-xs th-gold">Warehouse Hub</th><th class="px-4 py-3 text-xs text-right">SKUs</th><th class="px-4 py-3 text-xs text-right">Units</th><th class="px-4 py-3 text-xs text-right">Cost Valuation</th><th class="px-4 py-3 text-xs text-right">Retail Potential</th>';
      tableRows = state.warehouses.map(function (wh) {
        var prods = state.products.filter(function (p) { return p.warehouse === wh; });
        var units = prods.reduce(function (a, p) { return a + p.stock; }, 0);
        var costV = prods.reduce(function (a, p) { return a + p.stock * p.cost; }, 0);
        var retV = prods.reduce(function (a, p) { return a + p.stock * p.price; }, 0);
        return '<tr><td class="px-4 py-3 font-medium text-sm">' + C().esc(wh) + '</td><td class="px-4 py-3 font-mono text-xs text-right tabular-nums">' + prods.length + '</td><td class="px-4 py-3 font-mono text-xs text-right tabular-nums">' + units + '</td><td class="px-4 py-3 font-mono text-sm font-semibold text-right tabular-nums">' + C().esc(S.formatPKR(costV)) + '</td><td class="px-4 py-3 font-mono text-sm font-bold text-right tabular-nums text-[var(--gold-bright)]">' + C().esc(S.formatPKR(retV)) + '</td></tr>';
      }).join('');
    } else if (activeReport === 'low-stock') {
      reportTitle = 'Low Stock & Reorder Action Sheet';
      tableHead = '<th class="px-4 py-3 text-xs th-gold">SKU</th><th class="px-4 py-3 text-xs">Product</th><th class="px-4 py-3 text-xs">Warehouse</th><th class="px-4 py-3 text-xs text-right">On Hand</th><th class="px-4 py-3 text-xs text-right">Reorder Level</th><th class="px-4 py-3 text-xs">Alert</th>';
      var alerts = state.products.filter(function (p) { return S.getStockStatus(p) !== 'In Stock'; });
      tableRows = alerts.map(function (p) {
        return '<tr><td class="px-4 py-3 font-mono text-xs text-[var(--gold-bright)]">' + C().esc(p.sku) + '</td><td class="px-4 py-3 text-sm font-medium">' + C().esc(p.name) + '</td><td class="px-4 py-3 text-xs text-[var(--text-muted)]">' + C().esc(p.warehouse) + '</td><td class="px-4 py-3 font-mono text-xs font-bold text-right text-[var(--warning)]">' + p.stock + '</td><td class="px-4 py-3 font-mono text-xs text-right">' + p.reorderLevel + '</td><td class="px-4 py-3">' + C().badgeHtml(S.getStockStatus(p)) + '</td></tr>';
      }).join('') || '<tr><td colspan="6" class="px-4 py-6 text-center text-sm text-[var(--success)]">All SKUs are above reorder thresholds!</td></tr>';
    } else if (activeReport === 'top-skus') {
      reportTitle = 'SKU Margin & Profitability Ranking';
      tableHead = '<th class="px-4 py-3 text-xs th-gold">SKU</th><th class="px-4 py-3 text-xs">Product</th><th class="px-4 py-3 text-xs text-right">Unit Profit</th><th class="px-4 py-3 text-xs text-right">Gross Margin</th><th class="px-4 py-3 text-xs text-right">Stock Profit Potential</th>';
      tableRows = state.products.slice().sort(function (a, b) { return (b.price - b.cost) - (a.price - a.cost); }).map(function (p) {
        var unitProf = p.price - p.cost;
        var pct = p.price > 0 ? ((unitProf / p.price) * 100).toFixed(1) : '0.0';
        return '<tr><td class="px-4 py-3 font-mono text-xs text-[var(--gold-bright)]">' + C().esc(p.sku) + '</td><td class="px-4 py-3 text-sm font-medium">' + C().esc(p.name) + '</td><td class="px-4 py-3 font-mono text-xs text-right text-[var(--success)]">' + C().esc(S.formatPKR(unitProf)) + '</td><td class="px-4 py-3 font-mono text-xs text-right font-semibold">' + pct + '%</td><td class="px-4 py-3 font-mono text-sm font-bold text-right">' + C().esc(S.formatPKR(unitProf * p.stock)) + '</td></tr>';
      }).join('');
    } else if (activeReport === 'receivables') {
      reportTitle = 'Corporate Receivables Aging Report';
      tableHead = '<th class="px-4 py-3 text-xs th-gold">Client</th><th class="px-4 py-3 text-xs">Tier</th><th class="px-4 py-3 text-xs text-right">Credit Limit</th><th class="px-4 py-3 text-xs text-right">Balance Due</th><th class="px-4 py-3 text-xs text-right">Available Credit</th>';
      tableRows = state.customers.map(function (c) {
        return '<tr><td class="px-4 py-3 text-sm font-medium">' + C().esc(c.name) + '</td><td class="px-4 py-3">' + C().badgeHtml(c.tier) + '</td><td class="px-4 py-3 font-mono text-xs text-right">' + C().esc(S.formatPKR(c.creditLimit)) + '</td><td class="px-4 py-3 font-mono text-xs font-bold text-right text-[var(--warning)]">' + C().esc(S.formatPKR(c.receivable)) + '</td><td class="px-4 py-3 font-mono text-xs text-right text-[var(--success)]">' + C().esc(S.formatPKR(Math.max(0, c.creditLimit - c.receivable))) + '</td></tr>';
      }).join('');
    } else if (activeReport === 'payables') {
      reportTitle = 'Supplier Procurement & Payables Summary';
      tableHead = '<th class="px-4 py-3 text-xs th-gold">Vendor</th><th class="px-4 py-3 text-xs">NTN</th><th class="px-4 py-3 text-xs text-right">Total Supplied</th><th class="px-4 py-3 text-xs text-right">Payable Due</th><th class="px-4 py-3 text-xs">Lead Time</th>';
      tableRows = state.suppliers.map(function (s) {
        return '<tr><td class="px-4 py-3 text-sm font-medium">' + C().esc(s.name) + '</td><td class="px-4 py-3 font-mono text-xs">' + C().esc(s.ntn) + '</td><td class="px-4 py-3 font-mono text-xs text-right">' + C().esc(S.formatPKR(s.totalSupplied)) + '</td><td class="px-4 py-3 font-mono text-xs font-bold text-right text-[var(--warning)]">' + C().esc(S.formatPKR(s.payable)) + '</td><td class="px-4 py-3 text-xs">' + C().esc(s.leadTime) + '</td></tr>';
      }).join('');
    } else {
      reportTitle = 'FBR Monthly GST & Turnover Summary';
      var m = S.getMetrics();
      var rate = Number(state.settings.taxRate || 18);
      var gstOut = Math.round(m.decRevenue * (rate / 100));
      var gstIn = Math.round(m.totalPurchases * (rate / 100));
      tableHead = '<th class="px-4 py-3 text-xs th-gold">Tax Component</th><th class="px-4 py-3 text-xs">FBR Filing Basis</th><th class="px-4 py-3 text-xs text-right">Base Amount</th><th class="px-4 py-3 text-xs text-right">Tax (' + rate + '%)</th>';
      tableRows =
        '<tr><td class="px-4 py-3 text-sm font-medium">Output Sales Tax (Dec 2026)</td><td class="px-4 py-3 text-xs">Standard Rated Supplies</td><td class="px-4 py-3 font-mono text-xs text-right">' + C().esc(S.formatPKR(m.decRevenue)) + '</td><td class="px-4 py-3 font-mono text-sm font-bold text-right">' + C().esc(S.formatPKR(gstOut)) + '</td></tr>' +
        '<tr><td class="px-4 py-3 text-sm font-medium">Input Sales Tax Credit</td><td class="px-4 py-3 text-xs">Verified OEM Purchases</td><td class="px-4 py-3 font-mono text-xs text-right">' + C().esc(S.formatPKR(m.totalPurchases)) + '</td><td class="px-4 py-3 font-mono text-sm font-bold text-right text-[var(--success)]">(' + C().esc(S.formatPKR(gstIn)) + ')</td></tr>' +
        '<tr class="bg-[var(--gold-tint)]"><td class="px-4 py-3.5 text-sm font-bold text-[var(--gold-bright)]">Net Sales Tax Payable</td><td class="px-4 py-3.5 text-xs">NTN ' + C().esc(state.settings.ntn) + '</td><td class="px-4 py-3.5"></td><td class="px-4 py-3.5 font-mono text-base font-bold text-right text-[var(--gold-bright)]">' + C().esc(S.formatPKR(Math.max(0, gstOut - gstIn))) + '</td></tr>';
    }

    var actions =
      '<button type="button" data-action="export-active-report:' + activeReport + '" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Download CSV</span>' +
      '</button>' +
      '<button type="button" data-action="print-page" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">print</span><span>Print Report</span>' +
      '</button>';

    return (
      C().pageHeader('Executive Reports & Analytics Hub', 'Live multi-dimensional ERP reports ready for audit, procurement, and FBR tax compliance.', actions, '6 Live Reports') +
      '<section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 no-print">' + cardsHtml + '</section>' +
      '<section id="print-area" class="vip-table-wrap rounded-xl overflow-hidden">' +
        '<div class="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">' +
          '<h2 class="font-headline text-base font-bold text-[var(--text-primary)]">' + C().esc(reportTitle) + '</h2>' +
          '<span class="text-xs text-[var(--text-muted)]">Generated ' + C().esc(S.todayFormatted()) + '</span>' +
        '</div>' +
        '<div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
          '<thead><tr>' + tableHead + '</tr></thead>' +
          '<tbody>' + tableRows + '</tbody>' +
        '</table></div>' +
      '</section>'
    );
  }

  function renderStaff(ctx) {
    var S = global.RehmanStore;
    var state = S.getState();
    var q = (ctx.search || '').toLowerCase();

    var onDuty = state.staff.filter(function (st) { return st.shift === 'On Duty'; }).length;
    var totalPayroll = state.staff.reduce(function (a, st) { return a + (Number(st.salary) || 0); }, 0);

    var filtered = state.staff.filter(function (st) {
      return !q || (st.id + ' ' + st.name + ' ' + st.role + ' ' + st.hub + ' ' + st.department).toLowerCase().indexOf(q) >= 0;
    });

    var actions =
      '<button type="button" data-action="run-all-payroll" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">payments</span><span>Mark Payroll Paid</span>' +
      '</button>' +
      '<button type="button" data-action="open-modal-staff" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">person_add</span><span>Add Staff Member</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        C().kpiCard({ title: 'Total Team Size', value: state.staff.length + ' Members', sub: 'Executive, Sales, Finance & Logistics', icon: 'badge' }) +
        C().kpiCard({ title: 'Active On Duty', value: onDuty + ' / ' + state.staff.length, sub: 'Across 4 Lahore facilities', icon: 'verified_user', subColor: 'text-[var(--success)]' }) +
        C().kpiCard({ title: 'Monthly Staff Payroll', value: S.formatPKR(totalPayroll), sub: 'Salaried operational staff', icon: 'account_balance_wallet', prestige: true }) +
        C().kpiCard({ title: 'RBAC Access Tiers', value: '5 Roles', sub: 'Granular ERP security permissions', icon: 'admin_panel_settings' }) +
      '</section>';

    var rowsHtml = filtered.map(function (st) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + C().esc(st.id) + '</td>' +
          '<td class="px-4 py-3.5"><div class="flex items-center gap-2.5"><div class="w-8 h-8 rounded-full bg-[var(--gold-tint)] border border-[var(--border-gold)] flex items-center justify-center font-headline text-xs font-bold text-[var(--gold-bright)] shrink-0">' + C().esc(st.initials) + '</div><div><div class="text-sm font-medium text-[var(--text-primary)]">' + C().esc(st.name) + '</div><div class="text-[11px] text-[var(--text-muted)]">' + C().esc(st.phone) + '</div></div></div></td>' +
          '<td class="px-4 py-3.5"><div class="text-xs font-medium text-[var(--text-primary)]">' + C().esc(st.role) + '</div><div class="text-[11px] text-[var(--text-muted)]">' + C().esc(st.department) + ' • ' + C().esc(st.accessLevel) + '</div></td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-secondary)]">' + C().esc(st.hub) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-right tabular-nums">' + (st.salary > 0 ? C().esc(S.formatPKR(st.salary)) : '<span class="text-[var(--gold-bright)]">Owner Draw</span>') + '</td>' +
          '<td class="px-4 py-3.5"><button type="button" data-action="toggle-shift:' + C().esc(st.id) + '" title="Toggle Shift Status">' + C().badgeHtml(st.shift) + '</button></td>' +
          '<td class="px-4 py-3.5">' + C().badgeHtml(st.payrollStatus) + '</td>' +
        '</tr>'
      );
    }).join('');

    var rbacMatrix =
      '<section class="vip-table-wrap rounded-xl overflow-hidden">' +
        '<div class="p-4 border-b border-[var(--border-subtle)]"><h2 class="font-headline text-base font-bold text-[var(--text-primary)]">Role-Based Access Control (RBAC) Matrix</h2><p class="text-xs text-[var(--text-muted)]">Module privileges assigned per Lahore operational role</p></div>' +
        '<div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse text-xs">' +
          '<thead><tr><th class="px-4 py-3 th-gold">Role Tier</th><th class="px-4 py-3">Inventory &amp; Stock</th><th class="px-4 py-3">POS &amp; Sales</th><th class="px-4 py-3">Purchases &amp; Vendors</th><th class="px-4 py-3">P&amp;L &amp; Expenses</th><th class="px-4 py-3">Settings &amp; Backup</th></tr></thead>' +
          '<tbody>' +
            '<tr><td class="px-4 py-3 font-semibold text-[var(--gold-bright)]">Full VIP Admin (Owner)</td><td class="px-4 py-3 text-[var(--success)]">Full Control</td><td class="px-4 py-3 text-[var(--success)]">Full Control</td><td class="px-4 py-3 text-[var(--success)]">Full Control</td><td class="px-4 py-3 text-[var(--success)]">Approve &amp; Lock</td><td class="px-4 py-3 text-[var(--success)]">Full Control</td></tr>' +
            '<tr><td class="px-4 py-3 font-semibold">Warehouse Manager</td><td class="px-4 py-3 text-[var(--success)]">Stock In/Out &amp; Edit</td><td class="px-4 py-3 text-[var(--text-muted)]">Dispatch View</td><td class="px-4 py-3 text-[var(--success)]">Receive GRNs</td><td class="px-4 py-3 text-[var(--text-muted)]">No Access</td><td class="px-4 py-3 text-[var(--text-muted)]">No Access</td></tr>' +
            '<tr><td class="px-4 py-3 font-semibold">Senior Accountant</td><td class="px-4 py-3 text-[var(--text-secondary)]">Valuation Read</td><td class="px-4 py-3 text-[var(--success)]">Settle Invoices</td><td class="px-4 py-3 text-[var(--success)]">Vendor Payables</td><td class="px-4 py-3 text-[var(--success)]">Full Ledger &amp; FBR</td><td class="px-4 py-3 text-[var(--text-secondary)]">Export Only</td></tr>' +
            '<tr><td class="px-4 py-3 font-semibold">Sales &amp; POS Lead</td><td class="px-4 py-3 text-[var(--text-secondary)]">Stock Check</td><td class="px-4 py-3 text-[var(--success)]">Create Invoices</td><td class="px-4 py-3 text-[var(--text-muted)]">No Access</td><td class="px-4 py-3 text-[var(--text-muted)]">No Access</td><td class="px-4 py-3 text-[var(--text-muted)]">No Access</td></tr>' +
          '</tbody>' +
        '</table></div>' +
      '</section>';

    return (
      C().pageHeader('Staff Management & Permissions', 'Manage Lahore headquarters & hub personnel, payroll status, shift attendance, and RBAC security.', actions, 'Team & Security') +
      kpis +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">Emp ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Staff Member</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Role &amp; Access</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Assigned Hub</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Monthly Salary</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Shift (Click Toggle)</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Payroll</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>' +
      rbacMatrix
    );
  }

  function renderSettings() {
    var S = global.RehmanStore;
    var st = S.getState().settings;

    var actions =
      '<button type="button" data-action="save-settings" class="vip-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">save</span><span>Save Configuration</span>' +
      '</button>';

    return (
      C().pageHeader('Enterprise Settings', 'Configure business identity, PKR tax rules, warehouse thresholds, theme appearance, and cloud backups.', actions, 'System Config') +
      '<section class="vip-card-prestige rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
        '<div class="flex items-center gap-4">' +
          '<div class="w-14 h-14 rounded-full bg-[#090B10] border-2 border-[#D4AF37] flex items-center justify-center font-headline text-xl font-bold text-[#F3D578] shrink-0">AR</div>' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-2"><h2 class="font-headline text-lg font-bold text-white">' + C().esc(st.ownerName) + '</h2><span class="px-2.5 py-0.5 rounded-full bg-[#D4AF37] text-[#090B10] text-[11px] font-bold">VIP Owner</span></div>' +
            '<p class="text-xs text-slate-300 mt-1">' + C().esc(st.businessName) + ' • ' + C().esc(st.location) + ' • NTN: ' + C().esc(st.ntn) + '</p>' +
          '</div>' +
        '</div>' +
        '<span class="font-mono text-xs text-[#F3D578] tabular-nums">License: ' + C().esc(st.license) + '</span>' +
      '</section>' +

      '<section class="grid grid-cols-1 lg:grid-cols-2 gap-5">' +
        '<article class="vip-card rounded-xl p-5 flex flex-col gap-4">' +
          '<header class="pb-3 border-b border-[var(--border-subtle)]"><h2 class="font-headline text-base font-bold text-[var(--text-primary)]">Business &amp; Location Details</h2></header>' +
          '<div class="flex flex-col gap-3.5">' +
            '<div><label class="block text-xs font-medium text-[var(--text-muted)] mb-1">Enterprise Name</label><input id="set-biz-name" type="text" value="' + C().esc(st.businessName) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
            '<div><label class="block text-xs font-medium text-[var(--text-muted)] mb-1">Business Owner</label><input id="set-owner-name" type="text" value="' + C().esc(st.ownerName) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
            '<div><label class="block text-xs font-medium text-[var(--text-muted)] mb-1">Headquarters Address</label><input id="set-location" type="text" value="' + C().esc(st.location) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-medium text-[var(--text-muted)] mb-1">NTN Number</label><input id="set-ntn" type="text" value="' + C().esc(st.ntn) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
              '<div><label class="block text-xs font-medium text-[var(--text-muted)] mb-1">GST Tax Rate (%)</label><input id="set-tax" type="number" min="0" max="50" value="' + C().esc(st.taxRate) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
            '</div>' +
          '</div>' +
        '</article>' +

        '<article class="vip-card rounded-xl p-5 flex flex-col gap-4">' +
          '<header class="pb-3 border-b border-[var(--border-subtle)]"><h2 class="font-headline text-base font-bold text-[var(--text-primary)]">Currency, Theme &amp; Operational Controls</h2></header>' +
          '<div class="flex flex-col gap-3.5">' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div><label class="block text-xs font-medium text-[var(--text-muted)] mb-1">Primary Currency</label><select id="set-currency" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option value="PKR"' + (st.currency === 'PKR' ? ' selected' : '') + '>PKR — Pakistani Rupee</option><option value="USD"' + (st.currency === 'USD' ? ' selected' : '') + '>USD — US Dollar</option></select></div>' +
              '<div><label class="block text-xs font-medium text-[var(--text-muted)] mb-1">Low Stock Threshold</label><input id="set-threshold" type="number" min="1" max="500" value="' + C().esc(st.lowStockThreshold) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
            '</div>' +
            '<div class="flex items-center justify-between py-2.5 border-b border-[var(--border-subtle)]">' +
              '<div><p class="text-sm font-semibold text-[var(--text-primary)]">Low Stock Auto-Alerts</p><p class="text-xs text-[var(--text-muted)]">Trigger notifications when SKUs drop below threshold</p></div>' +
              '<input id="set-alerts" type="checkbox"' + (st.lowStockAlerts ? ' checked' : '') + ' class="w-5 h-5 rounded border-[var(--border-subtle)] text-[#D4AF37] focus:ring-[#D4AF37]">' +
            '</div>' +
            '<div class="flex items-center justify-between py-2.5 border-b border-[var(--border-subtle)]">' +
              '<div><p class="text-sm font-semibold text-[var(--text-primary)]">Daily Cloud Backup (02:00 PKT)</p><p class="text-xs text-[var(--text-muted)]">Encrypted AES-256 snapshot of all Lahore ledgers</p></div>' +
              '<input id="set-backup" type="checkbox"' + (st.dailyCloudBackup ? ' checked' : '') + ' class="w-5 h-5 rounded border-[var(--border-subtle)] text-[#D4AF37] focus:ring-[#D4AF37]">' +
            '</div>' +
            '<div class="flex items-center justify-between pt-1">' +
              '<div><p class="text-sm font-semibold text-[var(--text-primary)]">Interface Theme Edition</p><p class="text-xs text-[var(--text-muted)]">Switch between VIP Obsidian Gold &amp; Executive Light</p></div>' +
              '<button type="button" data-action="toggle-theme" class="vip-btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold">Toggle Theme</button>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</section>' +

      '<section class="vip-card rounded-xl p-5 border border-[var(--error-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">' +
        '<div>' +
          '<h2 class="font-headline text-base font-bold text-[var(--error)]">Audit Lock &amp; Fiscal Year Closure</h2>' +
          '<p class="text-xs text-[var(--text-muted)] mt-0.5">Closing FY 2026 archives all completed PKR transactions and locks historical ledgers for FBR compliance.</p>' +
        '</div>' +
        '<button type="button" data-action="close-fiscal-year" class="px-4 py-2 rounded-lg text-xs font-bold badge-error hover:opacity-90 shrink-0">' + (st.fiscalYearClosed ? 'FY 2026 Locked ✓' : 'Close Fiscal Year') + '</button>' +
      '</section>'
    );
  }

  function renderBackup() {
    var S = global.RehmanStore;
    var state = S.getState();

    var actions =
      '<button type="button" data-action="download-json-backup" class="vip-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px] text-[var(--gold)]">download</span><span>Download JSON Backup</span>' +
      '</button>' +
      '<button type="button" data-action="create-snapshot" class="vip-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold">' +
        '<span class="material-symbols-outlined text-[18px]">cloud_sync</span><span>Create Instant Snapshot</span>' +
      '</button>';

    var kpis =
      '<section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' +
        C().kpiCard({ title: 'Last Verified Backup', value: state.backups[0] ? state.backups[0].id : 'None', sub: state.backups[0] ? state.backups[0].createdAt : '-', icon: 'cloud_done', subColor: 'text-[var(--success)]' }) +
        C().kpiCard({ title: 'Encryption Standard', value: 'AES-256-GCM', sub: 'Zero-knowledge Lahore ledger vault', icon: 'enhanced_encryption', prestige: true }) +
        C().kpiCard({ title: 'Saved Snapshots', value: state.backups.length + ' Points', sub: 'Instant point-in-time recovery', icon: 'history' }) +
        C().kpiCard({ title: 'Auto-Sync Schedule', value: state.settings.dailyCloudBackup ? '02:00 PKT' : 'Manual', sub: 'Daily automated cloud mirror', icon: 'schedule' }) +
      '</section>';

    var rowsHtml = state.backups.map(function (b) {
      return (
        '<tr>' +
          '<td class="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--gold-bright)] tabular-nums">' + C().esc(b.id) + '</td>' +
          '<td class="px-4 py-3.5 text-sm font-medium text-[var(--text-primary)]">' + C().esc(b.label) + '</td>' +
          '<td class="px-4 py-3.5 text-xs text-[var(--text-muted)] tabular-nums">' + C().esc(b.createdAt) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-[var(--text-secondary)] tabular-nums">' + C().esc(b.size) + '</td>' +
          '<td class="px-4 py-3.5 font-mono text-xs text-[var(--text-secondary)]">' + C().esc(b.encryption) + '</td>' +
          '<td class="px-4 py-3.5">' + C().badgeHtml(b.status) + '</td>' +
          '<td class="px-4 py-3.5 text-right whitespace-nowrap">' +
            '<button type="button" data-action="download-json-backup" class="vip-btn-secondary px-2.5 py-1 rounded-md text-[11px] font-semibold">Download</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      C().pageHeader('Backup & Restore Vault', 'Protect your REHMAN INVENTORY PRO database with encrypted snapshots, JSON exports, and instant restore.', actions, 'Vault Protected') +
      kpis +
      '<section class="grid grid-cols-1 lg:grid-cols-2 gap-5">' +
        '<article class="vip-card rounded-xl p-5 flex flex-col justify-between gap-4">' +
          '<div>' +
            '<h2 class="font-headline text-base font-bold text-[var(--text-primary)]">Restore Database from JSON File</h2>' +
            '<p class="text-xs text-[var(--text-muted)] mt-1">Upload a previously exported REHMAN INVENTORY PRO `.json` backup file to restore all products, sales, customers, and ledgers.</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-3">' +
            '<input id="restore-json-input" type="file" accept=".json,application/json" class="vip-input text-xs rounded-lg p-2 flex-1">' +
            '<button type="button" data-action="restore-json-file" class="vip-btn-primary px-4 py-2 rounded-lg text-xs font-semibold">Restore Now</button>' +
          '</div>' +
        '</article>' +
        '<article class="vip-card rounded-xl p-5 border border-[var(--warning-border)] flex flex-col justify-between gap-4">' +
          '<div>' +
            '<h2 class="font-headline text-base font-bold text-[var(--warning)]">Reset Demo Ledger State</h2>' +
            '<p class="text-xs text-[var(--text-muted)] mt-1">Restore all 15 modules back to the clean Lahore VIP enterprise baseline dataset.</p>' +
          '</div>' +
          '<div><button type="button" data-action="reset-factory" class="badge-warning px-4 py-2 rounded-lg text-xs font-bold hover:opacity-90">Reset to Factory Baseline</button></div>' +
        '</article>' +
      '</section>' +
      '<div class="vip-table-wrap rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="vip-table w-full text-left border-collapse">' +
        '<thead><tr>' +
          '<th class="px-4 py-3 text-xs font-semibold th-gold">Snapshot ID</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Description</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Timestamp</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Size</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Encryption</th>' +
          '<th class="px-4 py-3 text-xs font-semibold">Status</th>' +
          '<th class="px-4 py-3 text-xs font-semibold text-right">Archive</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></div>'
    );
  }

  global.RehmanScreensOps = {
    renderCustomers: renderCustomers,
    renderSuppliers: renderSuppliers,
    renderExpenses: renderExpenses,
    renderProfitLoss: renderProfitLoss,
    renderReports: renderReports,
    renderStaff: renderStaff,
    renderSettings: renderSettings,
    renderBackup: renderBackup
  };
})(window);
