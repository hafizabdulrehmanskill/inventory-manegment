/* ==========================================================================
   REHMAN INVENTORY PRO — Main Interactive Controller, Modals, Exports & i18n
   ========================================================================== */

(function (global) {
  'use strict';

  var NAV_ITEMS = [
    { id: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
    { id: 'products', icon: 'inventory_2', label: 'Products' },
    { id: 'categories', icon: 'category', label: 'Categories' },
    { id: 'stock-in', icon: 'add_box', label: 'Stock In (+)', iconClass: 'text-[var(--success)]' },
    { id: 'stock-out', icon: 'indeterminate_check_box', label: 'Stock Out (-)', iconClass: 'text-[var(--gold)]' },
    { id: 'sales', icon: 'point_of_sale', label: 'Sales' },
    { id: 'purchases', icon: 'shopping_bag', label: 'Purchases' },
    { id: 'customers', icon: 'groups', label: 'Customers' },
    { id: 'suppliers', icon: 'local_shipping', label: 'Suppliers' },
    { id: 'expenses', icon: 'receipt_long', label: 'Expenses' },
    { id: 'profit-loss', icon: 'account_balance', label: 'Profit & Loss' },
    { id: 'reports', icon: 'analytics', label: 'Reports' },
    { id: 'staff', icon: 'badge', label: 'Staff Management' },
    { id: 'settings', icon: 'settings', label: 'Settings' },
    { id: 'backup', icon: 'cloud_sync', label: 'Backup & Restore' }
  ];

  var ctx = {
    route: 'dashboard',
    search: '',
    filters: {
      txnType: 'all',
      prodCat: 'all',
      prodStatus: 'all',
      prodWh: 'all',
      inWh: 'all',
      outReason: 'all',
      payStatus: 'all',
      poStatus: 'all',
      custTier: 'all',
      supCat: 'all',
      expCat: 'all',
      plPeriod: 'Dec 2026',
      reportType: 'valuation'
    }
  };

  function S() { return global.RehmanStore; }
  function Core() { return global.RehmanScreensCore; }
  function Ops() { return global.RehmanScreensOps; }
  function esc(v) { return Core().esc(v); }

  function showToast(msg, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var badgeCls = type === 'error' ? 'badge-error' : (type === 'warning' ? 'badge-warning' : 'badge-gold');
    var icon = type === 'error' ? 'error' : (type === 'warning' ? 'warning' : 'verified');
    var el = document.createElement('div');
    el.className = 'vip-card rounded-xl px-4 py-3 flex items-center gap-3 shadow-2xl border border-[var(--border-gold)] transition-all duration-200 max-w-sm';
    el.innerHTML =
      '<span class="w-7 h-7 rounded-full flex items-center justify-center shrink-0 ' + badgeCls + '">' +
        '<span class="material-symbols-outlined text-[16px]">' + icon + '</span>' +
      '</span>' +
      '<span class="text-xs font-medium text-[var(--text-primary)]">' + esc(msg) + '</span>';
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 200);
    }, 3200);
  }

  function applyThemeAndLang() {
    var st = S().getState().settings;
    var root = document.documentElement;
    if (st.theme === 'light') {
      root.classList.add('theme-light');
      root.classList.remove('dark');
    } else {
      root.classList.remove('theme-light');
      root.classList.add('dark');
    }

    var lang = st.language === 'UR' ? 'UR' : 'EN';
    root.lang = lang === 'UR' ? 'ur' : 'en';
    root.dir = lang === 'UR' ? 'rtl' : 'ltr';

    var dict = S().I18N[lang];
    var searchEl = document.getElementById('global-search');
    if (searchEl) searchEl.placeholder = dict.searchPlaceholder;
    var langSel = document.getElementById('language-select');
    if (langSel) langSel.value = lang;

    var themeLabel = document.getElementById('theme-toggle-label');
    var themeIcon = document.getElementById('theme-toggle-icon');
    if (themeLabel) themeLabel.textContent = st.theme === 'light' ? dict.themeDark : dict.themeLight;
    if (themeIcon) themeIcon.textContent = st.theme === 'light' ? 'dark_mode' : 'light_mode';

    var ownerNameEl = document.getElementById('header-owner-name');
    var ownerTitleEl = document.getElementById('header-owner-title');
    if (ownerNameEl) ownerNameEl.textContent = st.ownerName;
    if (ownerTitleEl) ownerTitleEl.textContent = dict.ownerTitle;

    var hqEl = document.getElementById('sidebar-hq-title');
    var vipEl = document.getElementById('sidebar-vip-sub');
    if (hqEl) hqEl.textContent = dict.hqBadge;
    if (vipEl) vipEl.textContent = dict.vipBadge;
  }

  function renderSidebar() {
    var nav = document.getElementById('main-nav');
    if (!nav) return;
    var lang = S().getState().settings.language === 'UR' ? 'UR' : 'EN';
    var dict = S().I18N[lang].nav;

    nav.innerHTML = NAV_ITEMS.map(function (item) {
      var active = ctx.route === item.id;
      var label = dict[item.id] || item.label;
      var iconColor = active ? 'text-[#F3D578]' : (item.iconClass || '');
      return (
        '<a href="#' + item.id + '" data-nav="' + item.id + '" class="nav-item ' + (active ? 'active' : '') + ' flex items-center gap-3 px-3.5 py-2 rounded-lg text-[13px] font-medium">' +
          '<span class="material-symbols-outlined text-[18px] ' + iconColor + '">' + item.icon + '</span>' +
          '<span class="truncate">' + esc(label) + '</span>' +
        '</a>'
      );
    }).join('');
  }

  function renderNotifications() {
    var state = S().getState();
    var unread = state.notifications.filter(function (n) { return !n.read; }).length;
    var badge = document.getElementById('notif-badge');
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread > 0 ? 'inline-flex' : 'none';
    }
    var list = document.getElementById('notif-list');
    if (!list) return;
    list.innerHTML = state.notifications.map(function (n) {
      var dotCls = n.type === 'error' ? 'bg-[var(--error)]' : (n.type === 'warning' ? 'bg-[var(--warning)]' : (n.type === 'success' ? 'bg-[var(--success)]' : 'bg-[var(--gold)]'));
      return (
        '<button type="button" data-action="notif-jump:' + esc(n.id) + ':' + esc(n.target) + '" class="w-full text-left p-3 rounded-lg hover:bg-[var(--bg-surface-hover)] border-b border-[var(--border-subtle)] last:border-none flex items-start gap-2.5 transition-colors">' +
          '<span class="w-2 h-2 rounded-full mt-1.5 shrink-0 ' + dotCls + '"></span>' +
          '<div class="flex-1 min-w-0">' +
            '<p class="text-xs font-semibold text-[var(--text-primary)] ' + (n.read ? 'opacity-65' : '') + '">' + esc(n.title) + '</p>' +
            '<p class="text-[11px] text-[var(--text-muted)] mt-0.5">' + esc(n.detail) + '</p>' +
            '<span class="text-[10px] text-[var(--gold-bright)] mt-1 block">' + esc(n.time) + '</span>' +
          '</div>' +
        '</button>'
      );
    }).join('');
  }

  function renderRoute() {
    var main = document.getElementById('app-main');
    if (!main) return;
    var map = {
      'dashboard': Core().renderDashboard,
      'products': Core().renderProducts,
      'categories': Core().renderCategories,
      'stock-in': Core().renderStockIn,
      'stock-out': Core().renderStockOut,
      'sales': Core().renderSales,
      'purchases': Core().renderPurchases,
      'customers': Ops().renderCustomers,
      'suppliers': Ops().renderSuppliers,
      'expenses': Ops().renderExpenses,
      'profit-loss': Ops().renderProfitLoss,
      'reports': Ops().renderReports,
      'staff': Ops().renderStaff,
      'settings': Ops().renderSettings,
      'backup': Ops().renderBackup
    };

    var renderer = map[ctx.route] || Core().renderDashboard;
    main.innerHTML = renderer(ctx);
    renderSidebar();
    renderNotifications();

    var dateEl = document.getElementById('header-date');
    if (dateEl) dateEl.textContent = S().todayFormatted();
  }

  function navigate(route) {
    var valid = NAV_ITEMS.some(function (n) { return n.id === route; });
    ctx.route = valid ? route : 'dashboard';
    if (global.location.hash !== '#' + ctx.route) {
      global.location.hash = '#' + ctx.route;
    }
    renderRoute();
    closeMobileSidebar();
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openMobileSidebar() {
    var sb = document.getElementById('app-sidebar');
    var bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.remove('-translate-x-full');
    if (bd) bd.classList.remove('hidden');
  }

  function closeMobileSidebar() {
    var sb = document.getElementById('app-sidebar');
    var bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.add('-translate-x-full');
    if (bd) bd.classList.add('hidden');
  }

  // ========================================================================
  // MODALS SYSTEM
  // ========================================================================
  function openModal(title, bodyHtml, maxWidth) {
    var backdrop = document.getElementById('modal-backdrop');
    var panel = document.getElementById('modal-panel');
    var titleEl = document.getElementById('modal-title');
    var bodyEl = document.getElementById('modal-body');
    if (!backdrop || !panel || !titleEl || !bodyEl) return;

    panel.style.maxWidth = maxWidth || '560px';
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    backdrop.classList.remove('hidden');
    backdrop.classList.add('flex');
  }

  function closeModal() {
    var backdrop = document.getElementById('modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.add('hidden');
    backdrop.classList.remove('flex');
  }

  function openProductModal(editId) {
    var state = S().getState();
    var p = editId ? state.products.find(function (x) { return x.id === editId; }) : null;
    var catOpts = state.categories.map(function (c) {
      return '<option value="' + esc(c.name) + '"' + (p && p.category === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
    var whOpts = state.warehouses.map(function (w) {
      return '<option value="' + esc(w) + '"' + (p && p.warehouse === w ? ' selected' : '') + '>' + esc(w) + '</option>';
    }).join('');

    openModal(p ? 'Edit Product (' + p.sku + ')' : 'Add New Product SKU',
      '<form id="form-product" data-edit-id="' + esc(editId || '') + '" class="flex flex-col gap-3.5">' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">SKU Code *</label><input name="sku" required value="' + esc(p ? p.sku : 'SKU-NEW-' + Math.floor(100 + Math.random() * 900)) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Category *</label><select name="category" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + catOpts + '</select></div>' +
        '</div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Product Name *</label><input name="name" required value="' + esc(p ? p.name : '') + '" placeholder="e.g., Haier 2.0 Ton Inverter AC" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Warehouse Hub</label><select name="warehouse" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + whOpts + '</select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Reorder Threshold</label><input name="reorderLevel" type="number" min="1" value="' + esc(p ? p.reorderLevel : 15) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="grid grid-cols-3 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Cost (PKR) *</label><input name="cost" type="number" min="0" required value="' + esc(p ? p.cost : '') + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Selling Price *</label><input name="price" type="number" min="0" required value="' + esc(p ? p.price : '') + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Initial Stock *</label><input name="stock" type="number" min="0" required value="' + esc(p ? p.stock : 25) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">' + (p ? 'Update Product' : 'Save Product') + '</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openImportCsvModal() {
    openModal('Import Products via CSV',
      '<form id="form-import-csv" class="flex flex-col gap-3.5">' +
        '<p class="text-xs text-[var(--text-muted)]">Paste CSV rows (<code>SKU,Name,Category,Warehouse,Cost,Price,Stock</code>) or upload a <code>.csv</code> file.</p>' +
        '<textarea name="csvText" rows="5" class="vip-input w-full px-3 py-2 rounded-lg text-xs font-mono" placeholder="SKU-HR-990,Haier 12kg Twin Tub Washer,Home Appliances,Lahore Main HQ,42000,51500,30"></textarea>' +
        '<div class="flex items-center justify-between pt-2">' +
          '<button type="button" data-action="download-csv-template" class="text-xs font-semibold text-[var(--gold-bright)] hover:underline">Download Sample CSV Template</button>' +
          '<div class="flex gap-2">' +
            '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
            '<button type="submit" class="vip-btn-primary px-4 py-2 rounded-lg text-xs font-semibold">Import SKUs</button>' +
          '</div>' +
        '</div>' +
      '</form>'
    );
  }

  function openCategoryModal() {
    openModal('Add New Product Category',
      '<form id="form-category" class="flex flex-col gap-3.5">' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Category Name *</label><input name="name" required placeholder="e.g., Smart Lighting" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Code *</label><input name="code" required value="CAT-' + Math.floor(700 + Math.random() * 200) + '" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Supervisor</label><input name="manager" value="Tariq Mahmood" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Target Margin (%)</label><input name="targetMargin" type="number" step="0.5" value="18.0" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Description</label><input name="description" placeholder="Brief division summary..." class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Create Category</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openStockInModal(preSku) {
    var state = S().getState();
    var prodOpts = state.products.map(function (p) {
      return '<option value="' + esc(p.sku) + '"' + (preSku === p.sku ? ' selected' : '') + '>' + esc(p.sku) + ' — ' + esc(p.name) + ' (Curr: ' + p.stock + ')</option>';
    }).join('');
    var supOpts = state.suppliers.map(function (s) {
      return '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>';
    }).join('');
    var whOpts = state.warehouses.map(function (w) {
      return '<option value="' + esc(w) + '">' + esc(w) + '</option>';
    }).join('');

    openModal('Record Stock In (+) — GRN Receiving',
      '<form id="form-stock-in" class="flex flex-col gap-3.5">' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Select Product *</label><select name="sku" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + prodOpts + '</select></div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Supplier</label><select name="supplier" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + supOpts + '</select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Receiving Warehouse</label><select name="warehouse" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + whOpts + '</select></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Quantity (+) *</label><input name="qty" type="number" min="1" required value="20" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Unit Cost Override (optional)</label><input name="unitCost" type="number" min="0" placeholder="Auto SKU cost" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Batch / Gate Notes</label><input name="notes" placeholder="e.g., Container lot #LHR-2026" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Confirm Stock In (+)</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openStockOutModal() {
    var state = S().getState();
    var prodOpts = state.products.filter(function (p) { return p.stock > 0; }).map(function (p) {
      return '<option value="' + esc(p.sku) + '">' + esc(p.sku) + ' — ' + esc(p.name) + ' (Avail: ' + p.stock + ')</option>';
    }).join('');

    openModal('Record Stock Out (-) — Dispatch / Adjustment',
      '<form id="form-stock-out" class="flex flex-col gap-3.5">' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Select Product *</label><select name="sku" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + prodOpts + '</select></div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Reason *</label><select name="reason" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' +
            '<option value="Client Dispatch">Client Dispatch</option>' +
            '<option value="Inter-Warehouse Transfer">Inter-Warehouse Transfer</option>' +
            '<option value="Showroom Display">Showroom Display</option>' +
            '<option value="Damaged / Defective">Damaged / Defective</option>' +
          '</select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Quantity (-) *</label><input name="qty" type="number" min="1" required value="2" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Destination / Recipient *</label><input name="destination" required placeholder="e.g., Gulberg III Hub or Client Site" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Gate Pass Notes</label><input name="notes" placeholder="Reference or authorization note" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Authorize Stock Out (-)</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openSaleModal() {
    var state = S().getState();
    var custOpts = state.customers.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + ' (' + esc(c.tier) + ')</option>';
    }).join('') + '<option value="WALKIN">Walk-in Showroom VIP Client</option>';

    var prodOpts = state.products.filter(function (p) { return p.stock > 0; }).map(function (p) {
      return '<option value="' + esc(p.sku) + '">' + esc(p.sku) + ' — ' + esc(p.name) + ' | ' + S().formatPKR(p.price) + ' (Stock: ' + p.stock + ')</option>';
    }).join('');

    openModal('Create VIP Sale Invoice',
      '<form id="form-sale" class="flex flex-col gap-3.5">' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Customer *</label><select name="customerId" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + custOpts + '</select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Sales Channel</label><select name="channel" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>Wholesale B2B</option><option>Corporate Contract</option><option>Direct Dispatch</option><option>Retail Showroom</option></select></div>' +
        '</div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Product SKU *</label><select name="sku" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + prodOpts + '</select></div>' +
        '<div class="grid grid-cols-3 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Quantity *</label><input name="qty" type="number" min="1" required value="5" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Discount (PKR)</label><input name="discount" type="number" min="0" value="0" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Payment Status</label><select name="status" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option value="Paid">Paid</option><option value="Partial">Partial (50%)</option><option value="Pending">Pending (Credit)</option></select></div>' +
        '</div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Payment Method</label><select name="paymentMethod" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>Meezan Bank Transfer</option><option>HBL Corporate</option><option>Cash Drawer (HQ)</option><option>Bank Cheque</option><option>Credit Terms (15 Days)</option></select></div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Issue Invoice &amp; Deduct Stock</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openInvoicePreview(invId) {
    var state = S().getState();
    var inv = state.sales.find(function (s) { return s.id === invId; });
    if (!inv) return;
    var itemsHtml = (inv.items || []).map(function (it) {
      return '<tr><td class="py-2 font-mono text-xs">' + esc(it.sku) + '</td><td class="py-2 text-xs font-medium">' + esc(it.name) + '</td><td class="py-2 text-xs text-right font-mono">' + it.qty + '</td><td class="py-2 text-xs text-right font-mono">' + esc(S().formatPKR(it.price)) + '</td><td class="py-2 text-xs text-right font-mono font-bold">' + esc(S().formatPKR(it.qty * it.price)) + '</td></tr>';
    }).join('');

    openModal('VIP Tax Invoice — ' + inv.id,
      '<div id="print-area" class="flex flex-col gap-4 text-[var(--text-primary)]">' +
        '<div class="flex items-start justify-between border-b border-[var(--border-gold)] pb-3">' +
          '<div><h3 class="font-headline text-lg font-bold text-[var(--gold-bright)]">' + esc(state.settings.businessName) + '</h3><p class="text-xs text-[var(--text-muted)]">' + esc(state.settings.location) + ' • NTN: ' + esc(state.settings.ntn) + '</p></div>' +
          '<div class="text-right"><p class="font-mono text-sm font-bold">' + esc(inv.id) + '</p><p class="text-xs text-[var(--text-muted)]">' + esc(inv.date) + '</p></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-3 text-xs">' +
          '<div><span class="text-[var(--text-muted)] block">Billed To:</span><strong class="text-sm">' + esc(inv.customer) + '</strong><span class="block text-[var(--text-muted)]">' + esc(inv.channel) + '</span></div>' +
          '<div class="text-right"><span class="text-[var(--text-muted)] block">Settlement:</span><strong>' + esc(inv.paymentMethod) + '</strong><div class="mt-1">' + Core().badgeHtml(inv.status) + '</div></div>' +
        '</div>' +
        '<table class="w-full text-left border-collapse border-t border-b border-[var(--border-subtle)]">' +
          '<thead><tr class="text-[11px] text-[var(--text-muted)] border-b border-[var(--border-subtle)]"><th class="py-2">SKU</th><th class="py-2">Description</th><th class="py-2 text-right">Qty</th><th class="py-2 text-right">Rate</th><th class="py-2 text-right">Amount</th></tr></thead>' +
          '<tbody>' + itemsHtml + '</tbody>' +
        '</table>' +
        '<div class="flex flex-col items-end gap-1 text-xs">' +
          '<div>Subtotal: <span class="font-mono font-semibold">' + esc(S().formatPKR(inv.subtotal)) + '</span></div>' +
          '<div>Discount: <span class="font-mono">' + esc(S().formatPKR(inv.discount || 0)) + '</span></div>' +
          '<div class="text-base font-bold text-[var(--gold-bright)]">Grand Total: <span class="font-mono">' + esc(S().formatPKR(inv.total)) + '</span></div>' +
        '</div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)] no-print">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Close</button>' +
          '<button type="button" data-action="print-page" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Print VIP Invoice</button>' +
        '</div>' +
      '</div>',
      '680px'
    );
  }

  function openPurchaseModal() {
    var state = S().getState();
    var supOpts = state.suppliers.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>'; }).join('');
    var prodOpts = state.products.map(function (p) { return '<option value="' + esc(p.sku) + '">' + esc(p.sku) + ' — ' + esc(p.name) + '</option>'; }).join('');
    var whOpts = state.warehouses.map(function (w) { return '<option value="' + esc(w) + '">' + esc(w) + '</option>'; }).join('');

    openModal('New Supplier Purchase Order',
      '<form id="form-purchase" class="flex flex-col gap-3.5">' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Supplier *</label><select name="supplierId" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + supOpts + '</select></div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Product SKU *</label><select name="sku" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + prodOpts + '</select></div>' +
        '<div class="grid grid-cols-3 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Order Qty *</label><input name="qty" type="number" min="1" required value="30" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Warehouse</label><select name="warehouse" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + whOpts + '</select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Expected Date</label><input name="expectedDate" value="22 Dec 2026" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '</div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Issue Purchase Order</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openCustomerModal() {
    openModal('Add New Customer Account',
      '<form id="form-customer" class="flex flex-col gap-3.5">' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Business / Client Name *</label><input name="name" required placeholder="e.g., Bahria Town Solar Corp" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Contact Person *</label><input name="contact" required class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Phone *</label><input name="phone" required value="+92 300 " class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="grid grid-cols-3 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Area / City</label><input name="city" value="Lahore" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Client Tier</label><select name="tier" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>VIP Corporate</option><option>Wholesale B2B</option><option>Retail Showroom</option></select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Credit Limit (PKR)</label><input name="creditLimit" type="number" value="2500000" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Save Customer</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openSupplierModal() {
    var catOpts = S().getState().categories.map(function (c) { return '<option>' + esc(c.name) + '</option>'; }).join('');
    openModal('Register Verified Supplier',
      '<form id="form-supplier" class="flex flex-col gap-3.5">' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Company Name *</label><input name="name" required placeholder="e.g., Gree Pakistan Distribution" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Contact Person *</label><input name="contact" required class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Phone *</label><input name="phone" required value="+92 42 " class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="grid grid-cols-3 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Specialty</label><select name="category" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + catOpts + '</select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">NTN</label><input name="ntn" value="4401928-3" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Lead Time</label><input name="leadTime" value="3 Days" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '</div>' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Hub / City</label><input name="city" value="Lahore" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Add Supplier</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openExpenseModal() {
    openModal('Record Operating Expense Voucher',
      '<form id="form-expense" class="flex flex-col gap-3.5">' +
        '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Expense Title *</label><input name="title" required placeholder="e.g., Gulberg Warehouse Diesel Generator Fuel" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Category</label><select name="category" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>Freight &amp; Logistics</option><option>Utilities</option><option>Warehouse Rent</option><option>Payroll</option><option>Procurement &amp; Imports</option></select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Payment Method</label><select name="method" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>Meezan Bank Transfer</option><option>HBL Corporate</option><option>Bank Cheque</option><option>Cash Petty</option></select></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Amount (PKR) *</label><input name="amount" type="number" min="1" required class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Approval Status</label><select name="status" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>Approved</option><option>Pending</option></select></div>' +
        '</div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Record Voucher</button>' +
        '</div>' +
      '</form>'
    );
  }

  function openStaffModal() {
    var whOpts = S().getState().warehouses.map(function (w) { return '<option>' + esc(w) + '</option>'; }).join('');
    openModal('Onboard Staff Member',
      '<form id="form-staff" class="flex flex-col gap-3.5">' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Full Name *</label><input name="name" required class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Phone *</label><input name="phone" required value="+92 300 " class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Job Title *</label><input name="role" required placeholder="e.g., Dispatch Officer" class="vip-input w-full px-3 py-2 rounded-lg text-sm"></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Access Role</label><select name="accessLevel" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>Warehouse Clerk</option><option>Sales &amp; POS</option><option>Accountant</option><option>Warehouse Manager</option><option>Auditor (Read)</option></select></div>' +
        '</div>' +
        '<div class="grid grid-cols-3 gap-3">' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Department</label><select name="department" class="vip-input w-full px-3 py-2 rounded-lg text-sm"><option>Logistics</option><option>Sales</option><option>Finance</option><option>Audit</option></select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Assigned Hub</label><select name="hub" class="vip-input w-full px-3 py-2 rounded-lg text-sm">' + whOpts + '</select></div>' +
          '<div><label class="block text-xs text-[var(--text-muted)] mb-1">Salary (PKR)</label><input name="salary" type="number" min="0" value="55000" class="vip-input w-full px-3 py-2 rounded-lg text-sm font-mono"></div>' +
        '</div>' +
        '<div class="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">' +
          '<button type="button" data-action="close-modal" class="vip-btn-secondary px-4 py-2 rounded-lg text-xs font-semibold">Cancel</button>' +
          '<button type="submit" class="vip-btn-primary px-5 py-2 rounded-lg text-xs font-semibold">Add Member</button>' +
        '</div>' +
      '</form>'
    );
  }

  // ========================================================================
  // EVENT HANDLERS (DELEGATED)
  // ========================================================================
  function handleAction(actionStr) {
    var parts = actionStr.split(':');
    var cmd = parts[0];
    var arg1 = parts[1];
    var arg2 = parts[2];
    var state = S().getState();

    if (cmd === 'nav') {
      navigate(arg1);
    } else if (cmd === 'close-modal') {
      closeModal();
    } else if (cmd === 'toggle-theme') {
      state.settings.theme = state.settings.theme === 'light' ? 'dark' : 'light';
      S().save();
      applyThemeAndLang();
      renderRoute();
      showToast('Switched to ' + (state.settings.theme === 'light' ? 'Executive Light Edition' : 'VIP Obsidian Gold Edition'));
    } else if (cmd === 'print-page') {
      global.print();
    } else if (cmd === 'open-modal-product') {
      openProductModal(null);
    } else if (cmd === 'edit-product') {
      openProductModal(arg1);
    } else if (cmd === 'delete-product') {
      state.products = state.products.filter(function (p) { return p.id !== arg1; });
      S().save();
      renderRoute();
      showToast('Product removed from catalog', 'warning');
    } else if (cmd === 'open-modal-import-csv') {
      openImportCsvModal();
    } else if (cmd === 'download-csv-template') {
      S().exportCSV('rehman_products_template.csv', ['SKU', 'Name', 'Category', 'Warehouse', 'Cost', 'Price', 'Stock'], [
        ['SKU-HR-990', 'Haier 12kg Twin Tub Washer', 'Home Appliances', 'Lahore Main HQ', 42000, 51500, 30]
      ]);
      showToast('Sample CSV template downloaded');
    } else if (cmd === 'open-modal-category') {
      openCategoryModal();
    } else if (cmd === 'delete-category') {
      state.categories = state.categories.filter(function (c) { return c.id !== arg1; });
      S().save();
      renderRoute();
      showToast('Category deleted', 'warning');
    } else if (cmd === 'view-cat-products') {
      ctx.filters.prodCat = arg1;
      navigate('products');
    } else if (cmd === 'open-modal-stock-in') {
      openStockInModal(null);
    } else if (cmd === 'quick-stock-in') {
      openStockInModal(arg1);
    } else if (cmd === 'open-modal-stock-out') {
      openStockOutModal();
    } else if (cmd === 'open-modal-sale') {
      openSaleModal();
    } else if (cmd === 'view-invoice') {
      openInvoicePreview(arg1);
    } else if (cmd === 'mark-sale-paid') {
      var sale = state.sales.find(function (s) { return s.id === arg1; });
      if (sale) {
        var remaining = Math.max(0, sale.total - (sale.paidAmount || 0));
        sale.paidAmount = sale.total;
        sale.status = 'Paid';
        var cust = state.customers.find(function (c) { return c.id === sale.customerId; });
        if (cust) cust.receivable = Math.max(0, cust.receivable - remaining);
        S().save();
        renderRoute();
        showToast('Invoice ' + sale.id + ' marked as Paid');
      }
    } else if (cmd === 'open-modal-purchase') {
      openPurchaseModal();
    } else if (cmd === 'receive-po') {
      var po = state.purchases.find(function (p) { return p.id === arg1; });
      if (po && po.status !== 'Received') {
        po.status = 'Received';
        po.paymentStatus = 'Paid';
        var prod = state.products.find(function (x) { return x.sku === po.sku; });
        if (prod) prod.stock += Number(po.qty);
        var grnId = 'GRN-2026-' + Math.floor(910 + Math.random() * 90);
        state.stockIn.unshift({
          id: grnId, sku: po.sku, productName: po.productName, warehouse: po.warehouse,
          supplier: po.supplier, qty: po.qty, unitCost: po.unitCost, total: po.total,
          date: S().todayFormatted(), status: 'Verified', notes: 'Received from ' + po.id
        });
        state.transactions.unshift({
          id: 'TXN-2026-' + Math.floor(8850 + Math.random() * 900),
          product: po.productName, type: 'Stock In (+)', qty: po.qty + ' Units',
          amount: po.total, date: S().todayFormatted(), status: 'Verified'
        });
        var sup = state.suppliers.find(function (s) { return s.id === po.supplierId; });
        if (sup) sup.totalSupplied += po.total;
        S().save();
        renderRoute();
        showToast(po.id + ' received into ' + po.warehouse + ' (+' + po.qty + ' units)');
      }
    } else if (cmd === 'open-modal-customer') {
      openCustomerModal();
    } else if (cmd === 'receive-cust-pay') {
      var cust2 = state.customers.find(function (c) { return c.id === arg1; });
      if (cust2 && cust2.receivable > 0) {
        var settled = cust2.receivable;
        cust2.receivable = 0;
        S().save();
        renderRoute();
        showToast('Received ' + S().formatPKR(settled) + ' from ' + cust2.name);
      }
    } else if (cmd === 'open-modal-supplier') {
      openSupplierModal();
    } else if (cmd === 'pay-supplier') {
      var sup2 = state.suppliers.find(function (s) { return s.id === arg1; });
      if (sup2 && sup2.payable > 0) {
        var paidAmt = sup2.payable;
        sup2.payable = 0;
        S().save();
        renderRoute();
        showToast('Vendor balance ' + S().formatPKR(paidAmt) + ' cleared for ' + sup2.name);
      }
    } else if (cmd === 'open-modal-expense') {
      openExpenseModal();
    } else if (cmd === 'approve-expense') {
      var exp = state.expenses.find(function (e) { return e.id === arg1; });
      if (exp) {
        exp.status = 'Approved';
        S().save();
        renderRoute();
        showToast('Expense voucher ' + exp.id + ' approved');
      }
    } else if (cmd === 'select-report') {
      ctx.filters.reportType = arg1;
      renderRoute();
    } else if (cmd === 'open-modal-staff') {
      openStaffModal();
    } else if (cmd === 'toggle-shift') {
      var stf = state.staff.find(function (x) { return x.id === arg1; });
      if (stf) {
        stf.shift = stf.shift === 'On Duty' ? 'On Leave' : 'On Duty';
        S().save();
        renderRoute();
        showToast(stf.name + ' marked ' + stf.shift);
      }
    } else if (cmd === 'run-all-payroll') {
      state.staff.forEach(function (x) { if (x.salary > 0) x.payrollStatus = 'Paid'; });
      S().save();
      renderRoute();
      showToast('December payroll marked Paid for all Lahore staff');
    } else if (cmd === 'save-settings') {
      state.settings.businessName = (document.getElementById('set-biz-name').value || '').trim() || state.settings.businessName;
      state.settings.ownerName = (document.getElementById('set-owner-name').value || '').trim() || state.settings.ownerName;
      state.settings.location = (document.getElementById('set-location').value || '').trim() || state.settings.location;
      state.settings.ntn = (document.getElementById('set-ntn').value || '').trim() || state.settings.ntn;
      state.settings.taxRate = Number(document.getElementById('set-tax').value || 18);
      state.settings.currency = document.getElementById('set-currency').value || 'PKR';
      state.settings.lowStockThreshold = Number(document.getElementById('set-threshold').value || 15);
      state.settings.lowStockAlerts = !!document.getElementById('set-alerts').checked;
      state.settings.dailyCloudBackup = !!document.getElementById('set-backup').checked;
      S().save();
      applyThemeAndLang();
      renderRoute();
      showToast('Enterprise configuration saved');
    } else if (cmd === 'close-fiscal-year') {
      state.settings.fiscalYearClosed = !state.settings.fiscalYearClosed;
      S().save();
      renderRoute();
      showToast(state.settings.fiscalYearClosed ? 'FY 2026 Audit Lock Activated' : 'FY 2026 Audit Lock Released', 'warning');
    } else if (cmd === 'create-snapshot') {
      var now = new Date();
      var id = 'SNP-' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') + '-' + String(now.getHours()).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0');
      state.backups.unshift({
        id: id,
        label: 'Manual Executive Vault Snapshot',
        createdAt: S().todayFormatted() + ', ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ' PKT',
        size: (JSON.stringify(state).length / 1024).toFixed(1) + ' KB',
        encryption: 'AES-256-GCM',
        location: 'Lahore Vault + Cloud Mirror',
        status: 'Verified'
      });
      S().save();
      renderRoute();
      showToast('Encrypted snapshot ' + id + ' created');
    } else if (cmd === 'download-json-backup') {
      S().downloadFile('rehman_inventory_pro_backup.json', JSON.stringify(state, null, 2), 'application/json');
      showToast('Full ERP JSON backup downloaded');
    } else if (cmd === 'restore-json-file') {
      var inp = document.getElementById('restore-json-input');
      if (!inp || !inp.files || !inp.files[0]) {
        showToast('Please select a .json backup file first', 'warning');
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          if (!parsed.products || !parsed.settings) throw new Error('Invalid format');
          S().replaceState(parsed);
          applyThemeAndLang();
          renderRoute();
          showToast('Database restored successfully from backup!');
        } catch (err) {
          showToast('Invalid REHMAN INVENTORY PRO backup file', 'error');
        }
      };
      reader.readAsText(inp.files[0]);
    } else if (cmd === 'reset-factory') {
      S().resetToFactory();
      applyThemeAndLang();
      renderRoute();
      showToast('Restored to clean Lahore VIP baseline');
    } else if (cmd === 'notif-jump') {
      var n = state.notifications.find(function (x) { return x.id === arg1; });
      if (n) n.read = true;
      S().save();
      var pop = document.getElementById('notif-popover');
      if (pop) pop.classList.add('hidden');
      navigate(arg2);
    } else if (cmd === 'mark-all-read') {
      state.notifications.forEach(function (n) { n.read = true; });
      S().save();
      renderNotifications();
      showToast('All notifications marked read');
    } else if (cmd.indexOf('export-') === 0) {
      handleExports(cmd, arg1);
    }
  }

  function handleExports(cmd, arg1) {
    var SObj = S();
    var state = SObj.getState();
    var m = SObj.getMetrics();
    if (cmd === 'export-products') {
      SObj.exportCSV('rehman_products.csv', ['SKU', 'Name', 'Category', 'Warehouse', 'Cost', 'Price', 'Stock', 'Status'],
        state.products.map(function (p) { return [p.sku, p.name, p.category, p.warehouse, p.cost, p.price, p.stock, SObj.getStockStatus(p)]; }));
    } else if (cmd === 'export-stock-in') {
      SObj.exportCSV('rehman_stock_in.csv', ['GRN', 'SKU', 'Product', 'Supplier', 'Warehouse', 'Qty', 'Total PKR', 'Date', 'Status'],
        state.stockIn.map(function (r) { return [r.id, r.sku, r.productName, r.supplier, r.warehouse, r.qty, r.total, r.date, r.status]; }));
    } else if (cmd === 'export-stock-out') {
      SObj.exportCSV('rehman_stock_out.csv', ['Pass ID', 'SKU', 'Product', 'Reason', 'Destination', 'Qty', 'Value PKR', 'Date', 'Status'],
        state.stockOut.map(function (r) { return [r.id, r.sku, r.productName, r.reason, r.destination, r.qty, r.total, r.date, r.status]; }));
    } else if (cmd === 'export-sales') {
      SObj.exportCSV('rehman_sales_register.csv', ['Invoice', 'Customer', 'Channel', 'Items', 'Total PKR', 'Date', 'Status'],
        state.sales.map(function (s) { return [s.id, s.customer, s.channel, s.itemsCount, s.total, s.date, s.status]; }));
    } else if (cmd === 'export-purchases') {
      SObj.exportCSV('rehman_purchase_orders.csv', ['PO', 'Supplier', 'SKU', 'Product', 'Qty', 'Total PKR', 'Expected', 'Status'],
        state.purchases.map(function (p) { return [p.id, p.supplier, p.sku, p.productName, p.qty, p.total, p.expectedDate, p.status]; }));
    } else if (cmd === 'export-customers') {
      SObj.exportCSV('rehman_customers.csv', ['ID', 'Name', 'Contact', 'Phone', 'City', 'Tier', 'Total Spent', 'Receivable'],
        state.customers.map(function (c) { return [c.id, c.name, c.contact, c.phone, c.city, c.tier, c.totalSpent, c.receivable]; }));
    } else if (cmd === 'export-suppliers') {
      SObj.exportCSV('rehman_suppliers.csv', ['ID', 'Name', 'Contact', 'NTN', 'Category', 'Total Supplied', 'Payable'],
        state.suppliers.map(function (s) { return [s.id, s.name, s.contact, s.ntn, s.category, s.totalSupplied, s.payable]; }));
    } else if (cmd === 'export-expenses') {
      SObj.exportCSV('rehman_expenses.csv', ['Voucher', 'Title', 'Category', 'Method', 'Amount PKR', 'Date', 'Status'],
        state.expenses.map(function (e) { return [e.id, e.title, e.category, e.method, e.amount, e.date, e.status]; }));
    } else if (cmd === 'export-pl' || cmd === 'export-active-report') {
      SObj.exportCSV('rehman_executive_report_' + (arg1 || 'pl') + '.csv', ['Metric', 'Value'], [
        ['Enterprise', state.settings.businessName],
        ['December Revenue (PKR)', m.decRevenue],
        ['Monthly Profit (PKR)', m.monthlyProfit],
        ['Yearly Profit FY2026 (PKR)', m.yearlyProfit],
        ['Inventory Valuation (PKR)', m.totalValuation],
        ['Total Expenses (PKR)', m.totalExpenses],
        ['Receivables (PKR)', m.totalReceivables],
        ['Payables (PKR)', m.totalPayables]
      ]);
    }
    showToast('CSV report exported');
  }

  function handleFormSubmit(form) {
    var state = S().getState();
    var fd = new FormData(form);
    var id = form.id;

    if (id === 'form-product') {
      var editId = form.getAttribute('data-edit-id');
      var payload = {
        sku: String(fd.get('sku')).trim(),
        name: String(fd.get('name')).trim(),
        category: String(fd.get('category')),
        warehouse: String(fd.get('warehouse')),
        cost: Number(fd.get('cost')) || 0,
        price: Number(fd.get('price')) || 0,
        stock: Number(fd.get('stock')) || 0,
        reorderLevel: Number(fd.get('reorderLevel')) || 15,
        reserved: 0
      };
      if (editId) {
        var existing = state.products.find(function (x) { return x.id === editId; });
        if (existing) Object.assign(existing, payload);
        showToast('Product ' + payload.sku + ' updated');
      } else {
        payload.id = 'PRD-' + Date.now();
        state.products.unshift(payload);
        showToast('Added ' + payload.name + ' to catalog');
      }
    } else if (id === 'form-import-csv') {
      var raw = String(fd.get('csvText') || '').trim();
      var lines = raw.split(/\r?\n/).filter(Boolean);
      var count = 0;
      lines.forEach(function (ln) {
        var cols = ln.split(',').map(function (c) { return c.trim(); });
        if (cols.length >= 7 && cols[0].toLowerCase() !== 'sku') {
          state.products.unshift({
            id: 'PRD-' + Date.now() + '-' + count,
            sku: cols[0], name: cols[1], category: cols[2], warehouse: cols[3],
            cost: Number(cols[4]) || 0, price: Number(cols[5]) || 0, stock: Number(cols[6]) || 0,
            reserved: 0, reorderLevel: 15
          });
          count++;
        }
      });
      showToast(count > 0 ? ('Imported ' + count + ' SKUs from CSV') : 'No valid CSV rows found', count > 0 ? 'gold' : 'warning');
    } else if (id === 'form-category') {
      state.categories.push({
        id: 'CAT-' + Date.now(),
        name: String(fd.get('name')).trim(),
        code: String(fd.get('code')).trim(),
        manager: String(fd.get('manager')).trim(),
        targetMargin: Number(fd.get('targetMargin')) || 18,
        status: 'Active',
        description: String(fd.get('description')).trim()
      });
      showToast('New category added');
    } else if (id === 'form-stock-in') {
      var skuIn = String(fd.get('sku'));
      var qtyIn = Number(fd.get('qty')) || 0;
      var prodIn = state.products.find(function (p) { return p.sku === skuIn; });
      if (!prodIn || qtyIn <= 0) return;
      var costIn = Number(fd.get('unitCost')) > 0 ? Number(fd.get('unitCost')) : prodIn.cost;
      var totIn = qtyIn * costIn;
      prodIn.stock += qtyIn;
      state.stockIn.unshift({
        id: 'GRN-2026-' + Math.floor(910 + Math.random() * 90),
        sku: prodIn.sku, productName: prodIn.name,
        warehouse: String(fd.get('warehouse')), supplier: String(fd.get('supplier')),
        qty: qtyIn, unitCost: costIn, total: totIn,
        date: S().todayFormatted(), status: 'Verified', notes: String(fd.get('notes') || '')
      });
      state.transactions.unshift({
        id: 'TXN-2026-' + Math.floor(8850 + Math.random() * 900),
        product: prodIn.name, type: 'Stock In (+)', qty: qtyIn + ' Units',
        amount: totIn, date: S().todayFormatted(), status: 'Verified'
      });
      showToast('+' + qtyIn + ' units added to ' + prodIn.sku);
    } else if (id === 'form-stock-out') {
      var skuOut = String(fd.get('sku'));
      var qtyOut = Number(fd.get('qty')) || 0;
      var prodOut = state.products.find(function (p) { return p.sku === skuOut; });
      if (!prodOut) return;
      if (qtyOut > prodOut.stock) {
        showToast('Insufficient stock! Available: ' + prodOut.stock + ' units', 'error');
        return;
      }
      var totOut = qtyOut * prodOut.price;
      prodOut.stock -= qtyOut;
      state.stockOut.unshift({
        id: 'OUT-2026-' + Math.floor(520 + Math.random() * 80),
        sku: prodOut.sku, productName: prodOut.name, warehouse: prodOut.warehouse,
        reason: String(fd.get('reason')), destination: String(fd.get('destination')),
        qty: qtyOut, unitValue: prodOut.price, total: totOut,
        date: S().todayFormatted(), status: 'Dispatched', notes: String(fd.get('notes') || '')
      });
      state.transactions.unshift({
        id: 'TXN-2026-' + Math.floor(8850 + Math.random() * 900),
        product: prodOut.name, type: 'Stock Out (-)', qty: qtyOut + ' Units',
        amount: totOut, date: S().todayFormatted(), status: 'Completed'
      });
      showToast('-' + qtyOut + ' units dispatched for ' + prodOut.sku);
    } else if (id === 'form-sale') {
      var custId = String(fd.get('customerId'));
      var skuS = String(fd.get('sku'));
      var qtyS = Number(fd.get('qty')) || 0;
      var disc = Number(fd.get('discount')) || 0;
      var stS = String(fd.get('status'));
      var prodS = state.products.find(function (p) { return p.sku === skuS; });
      if (!prodS) return;
      if (qtyS > prodS.stock) {
        showToast('Insufficient stock for sale! Available: ' + prodS.stock, 'error');
        return;
      }
      var custObj = state.customers.find(function (c) { return c.id === custId; });
      var custName = custObj ? custObj.name : 'Walk-in Showroom VIP Client';
      var sub = qtyS * prodS.price;
      var grand = Math.max(0, sub - disc);
      var paid = stS === 'Paid' ? grand : (stS === 'Partial' ? Math.round(grand * 0.5) : 0);
      prodS.stock -= qtyS;
      if (custObj) {
        custObj.totalOrders += 1;
        custObj.totalSpent += grand;
        custObj.receivable += (grand - paid);
      }
      var invId = 'INV-2026-' + Math.floor(4420 + Math.random() * 500);
      state.sales.unshift({
        id: invId, customerId: custId, customer: custName,
        channel: String(fd.get('channel')), itemsCount: qtyS,
        items: [{ sku: prodS.sku, name: prodS.name, qty: qtyS, price: prodS.price }],
        subtotal: sub, discount: disc, tax: 0, total: grand, paidAmount: paid,
        paymentMethod: String(fd.get('paymentMethod')), date: S().todayFormatted(), status: stS
      });
      state.transactions.unshift({
        id: 'TXN-2026-' + Math.floor(8850 + Math.random() * 900),
        product: prodS.name, type: 'Sale', qty: qtyS + ' Units',
        amount: grand, date: S().todayFormatted(), status: stS === 'Paid' ? 'Completed' : 'Pending'
      });
      showToast('Invoice ' + invId + ' issued (' + S().formatPKR(grand) + ')');
    } else if (id === 'form-purchase') {
      var supObj = state.suppliers.find(function (s) { return s.id === String(fd.get('supplierId')); });
      var pObj = state.products.find(function (p) { return p.sku === String(fd.get('sku')); });
      var qP = Number(fd.get('qty')) || 1;
      if (!supObj || !pObj) return;
      var poTot = qP * pObj.cost;
      var poId = 'PO-2026-' + Math.floor(720 + Math.random() * 200);
      state.purchases.unshift({
        id: poId, supplierId: supObj.id, supplier: supObj.name,
        sku: pObj.sku, productName: pObj.name, qty: qP, unitCost: pObj.cost, total: poTot,
        warehouse: String(fd.get('warehouse')), date: S().todayFormatted(),
        expectedDate: String(fd.get('expectedDate')), status: 'Ordered', paymentStatus: 'Pending'
      });
      supObj.payable += poTot;
      showToast('Purchase Order ' + poId + ' issued');
    } else if (id === 'form-customer') {
      state.customers.unshift({
        id: 'CUS-' + String(state.customers.length + 1).padStart(2, '0'),
        name: String(fd.get('name')).trim(),
        contact: String(fd.get('contact')).trim(),
        phone: String(fd.get('phone')).trim(),
        city: String(fd.get('city')).trim(),
        tier: String(fd.get('tier')),
        totalOrders: 0, totalSpent: 0,
        creditLimit: Number(fd.get('creditLimit')) || 1000000,
        receivable: 0
      });
      showToast('Customer account registered');
    } else if (id === 'form-supplier') {
      state.suppliers.unshift({
        id: 'SUP-' + String(state.suppliers.length + 1).padStart(2, '0'),
        name: String(fd.get('name')).trim(),
        contact: String(fd.get('contact')).trim(),
        phone: String(fd.get('phone')).trim(),
        city: String(fd.get('city')).trim(),
        category: String(fd.get('category')),
        ntn: String(fd.get('ntn')).trim(),
        leadTime: String(fd.get('leadTime')).trim(),
        totalSupplied: 0, payable: 0, rating: '5.0'
      });
      showToast('Supplier added to vendor network');
    } else if (id === 'form-expense') {
      var amt = Number(fd.get('amount')) || 0;
      state.expenses.unshift({
        id: 'EXP-2026-' + Math.floor(320 + Math.random() * 600),
        title: String(fd.get('title')).trim(),
        category: String(fd.get('category')),
        method: String(fd.get('method')),
        amount: amt,
        date: S().todayFormatted(),
        status: String(fd.get('status'))
      });
      showToast('Expense voucher recorded (' + S().formatPKR(amt) + ')');
    } else if (id === 'form-staff') {
      var sName = String(fd.get('name')).trim();
      var initials = sName.split(' ').map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase();
      state.staff.push({
        id: 'EMP-' + String(state.staff.length + 1).padStart(2, '0'),
        name: sName, initials: initials,
        role: String(fd.get('role')).trim(),
        department: String(fd.get('department')),
        hub: String(fd.get('hub')),
        phone: String(fd.get('phone')).trim(),
        salary: Number(fd.get('salary')) || 0,
        shift: 'On Duty',
        payrollStatus: 'Pending',
        accessLevel: String(fd.get('accessLevel'))
      });
      showToast(sName + ' onboarded to Lahore team');
    }

    S().save();
    closeModal();
    renderRoute();
  }

  function init() {
    applyThemeAndLang();

    // Hash routing
    var initialHash = (global.location.hash || '#dashboard').replace('#', '');
    ctx.route = NAV_ITEMS.some(function (n) { return n.id === initialHash; }) ? initialHash : 'dashboard';
    renderRoute();

    global.addEventListener('hashchange', function () {
      var h = (global.location.hash || '#dashboard').replace('#', '');
      if (NAV_ITEMS.some(function (n) { return n.id === h; }) && h !== ctx.route) {
        ctx.route = h;
        renderRoute();
      }
    });

    // Global delegated clicks
    document.addEventListener('click', function (e) {
      var navEl = e.target.closest('[data-nav]');
      if (navEl) {
        e.preventDefault();
        navigate(navEl.getAttribute('data-nav'));
        return;
      }

      var actEl = e.target.closest('[data-action]');
      if (actEl) {
        e.preventDefault();
        handleAction(actEl.getAttribute('data-action'));
        return;
      }

      if (e.target.id === 'modal-backdrop') closeModal();
      if (e.target.id === 'sidebar-backdrop') closeMobileSidebar();

      // Close notification popover if clicked outside
      var pop = document.getElementById('notif-popover');
      var bell = document.getElementById('notif-btn');
      if (pop && !pop.classList.contains('hidden')) {
        if (!pop.contains(e.target) && (!bell || !bell.contains(e.target))) {
          pop.classList.add('hidden');
        }
      }
    });

    // Filter selects
    document.addEventListener('change', function (e) {
      var f = e.target.getAttribute('data-filter');
      if (f) {
        ctx.filters[f] = e.target.value;
        renderRoute();
        return;
      }
      if (e.target.id === 'language-select') {
        var st = S().getState();
        st.settings.language = e.target.value;
        S().save();
        applyThemeAndLang();
        renderRoute();
        showToast(e.target.value === 'UR' ? 'زبان اردو میں تبدیل کر دی گئی ہے' : 'Interface language set to English');
      }
    });

    // Delegated form submit
    document.addEventListener('submit', function (e) {
      if (e.target && e.target.id && e.target.id.indexOf('form-') === 0) {
        e.preventDefault();
        handleFormSubmit(e.target);
      }
    });

    // Search input + Ctrl+K
    var searchEl = document.getElementById('global-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        ctx.search = searchEl.value;
        renderRoute();
      });
    }
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchEl) searchEl.focus();
      }
      if (e.key === 'Escape') {
        closeModal();
        closeMobileSidebar();
      }
    });

    // Mobile sidebar buttons & notification bell
    var openBtn = document.getElementById('sidebar-open-btn');
    var closeBtn = document.getElementById('sidebar-close-btn');
    if (openBtn) openBtn.addEventListener('click', openMobileSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileSidebar);

    var notifBtn = document.getElementById('notif-btn');
    var notifPop = document.getElementById('notif-popover');
    if (notifBtn && notifPop) {
      notifBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        notifPop.classList.toggle('hidden');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
