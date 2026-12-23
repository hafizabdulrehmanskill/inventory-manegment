/* ==========================================================================
   REHMAN INVENTORY PRO — Live ERP Data Store & Bilingual Dictionary (EN / UR)
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'rehman_inventory_pro_v2';

  var I18N = {
    EN: {
      nav: {
        'dashboard': 'Dashboard',
        'products': 'Products',
        'categories': 'Categories',
        'stock-in': 'Stock In (+)',
        'stock-out': 'Stock Out (-)',
        'sales': 'Sales',
        'purchases': 'Purchases',
        'customers': 'Customers',
        'suppliers': 'Suppliers',
        'expenses': 'Expenses',
        'profit-loss': 'Profit & Loss',
        'reports': 'Reports',
        'staff': 'Staff Management',
        'settings': 'Settings',
        'backup': 'Backup & Restore'
      },
      searchPlaceholder: 'Search products, SKU, invoices, customers, or vouchers...',
      ownerTitle: 'Owner • Lahore',
      hqBadge: 'Lahore HQ',
      vipBadge: 'VIP Enterprise • PKR',
      liveLedger: 'Live Ledger',
      themeDark: 'VIP Dark',
      themeLight: 'Exec Light'
    },
    UR: {
      nav: {
        'dashboard': 'ڈیش بورڈ',
        'products': 'مصنوعات',
        'categories': 'اقسام / کیٹیگریز',
        'stock-in': 'اسٹاک آمد (+)',
        'stock-out': 'اسٹاک اخراج (-)',
        'sales': 'فروخت / سیلز',
        'purchases': 'خریداری / پرچیز',
        'customers': 'صارفین / کسٹمرز',
        'suppliers': 'سپلائرز',
        'expenses': 'اخراجات',
        'profit-loss': 'نفع و نقصان',
        'reports': 'رپورٹس',
        'staff': 'اسٹاف مینجمنٹ',
        'settings': 'سیٹنگز',
        'backup': 'بیک اپ اور بحالی'
      },
      searchPlaceholder: 'مصنوعات، SKU، انوائس یا سپلائرز تلاش کریں...',
      ownerTitle: 'مالک • لاہور',
      hqBadge: 'لاہور ہیڈکوارٹر',
      vipBadge: 'وی آئی پی انٹرپرائز • PKR',
      liveLedger: 'لائیو کھاتہ',
      themeDark: 'وی آئی پی ڈارک',
      themeLight: 'لائٹ موڈ'
    }
  };

  function getDefaultData() {
    return {
      settings: {
        businessName: 'REHMAN INVENTORY PRO',
        ownerName: 'Abdul Rehman',
        location: 'Gulberg III, Lahore, Pakistan',
        phone: '+92 42 3578 9410',
        ntn: '42101-8894120-7',
        license: 'ENT-PK-2026-VIP',
        currency: 'PKR',
        taxRate: 18,
        lowStockThreshold: 15,
        lowStockAlerts: true,
        dailyCloudBackup: true,
        fiscalYearClosed: false,
        theme: 'dark',
        language: 'EN',
        activeWarehouse: 'All Warehouses'
      },
      warehouses: [
        'Lahore Main HQ',
        'Gulberg III Hub',
        'Shah Alam Depot',
        'Sundar Industrial'
      ],
      categories: [
        { id: 'CAT-01', name: 'Home Appliances', code: 'HA-100', manager: 'Tariq Mahmood', targetMargin: 18.5, status: 'Active', description: 'Inverter ACs, refrigerators, deep freezers & washing machines' },
        { id: 'CAT-02', name: 'Solar & Power', code: 'SP-200', manager: 'Hamza Raza', targetMargin: 16.0, status: 'Active', description: 'Hybrid solar inverters, monocrystalline panels & lithium batteries' },
        { id: 'CAT-03', name: 'Consumer Electronics', code: 'CE-300', manager: 'Bilal Khan', targetMargin: 15.0, status: 'Active', description: '4K QLED smart TVs, sound systems & commercial displays' },
        { id: 'CAT-04', name: 'Commercial HVAC', code: 'HV-400', manager: 'Tariq Mahmood', targetMargin: 21.0, status: 'Active', description: 'Floor-standing cabinet units, VRF chillers & ductable systems' },
        { id: 'CAT-05', name: 'Kitchen & Cooling', code: 'KC-500', manager: 'Usman Sheikh', targetMargin: 22.0, status: 'Active', description: 'Water dispensers, microwave ovens & built-in kitchen hobs' },
        { id: 'CAT-06', name: 'Cables & Switchgear', code: 'CS-600', manager: 'Hamza Raza', targetMargin: 14.5, status: 'Active', description: 'DC solar cabling, breakers, SPDs & distribution boxes' }
      ],
      products: [
        { id: 'PRD-01', sku: 'SKU-HR-1801', name: 'Haier 1.5 Ton Inverter AC (HPU-18HFC)', category: 'Home Appliances', warehouse: 'Lahore Main HQ', cost: 138000, price: 165000, stock: 142, reserved: 18, reorderLevel: 20 },
        { id: 'PRD-02', sku: 'SKU-DW-9199', name: 'Dawlance 9199 WB Chrome Refrigerator', category: 'Home Appliances', warehouse: 'Gulberg III Hub', cost: 89500, price: 105000, stock: 88, reserved: 10, reorderLevel: 15 },
        { id: 'PRD-03', sku: 'SKU-IV-6000', name: 'Inverex Nitrox 6kW Hybrid Solar Inverter', category: 'Solar & Power', warehouse: 'Shah Alam Depot', cost: 242000, price: 280000, stock: 9, reserved: 3, reorderLevel: 15 },
        { id: 'PRD-04', sku: 'SKU-OR-554K', name: 'Orient 55" 4K QLED Smart Google TV', category: 'Consumer Electronics', warehouse: 'Gulberg III Hub', cost: 124000, price: 145000, stock: 64, reserved: 6, reorderLevel: 12 },
        { id: 'PRD-05', sku: 'SKU-KW-1022', name: 'Kenwood eSmart 1.0 Ton Split AC', category: 'Home Appliances', warehouse: 'Lahore Main HQ', cost: 102000, price: 123000, stock: 53, reserved: 8, reorderLevel: 15 },
        { id: 'PRD-06', sku: 'SKU-LG-580N', name: 'Longi Hi-MO 6 580W Bifacial Solar Panel', category: 'Solar & Power', warehouse: 'Sundar Industrial', cost: 24500, price: 29800, stock: 0, reserved: 0, reorderLevel: 40 },
        { id: 'PRD-07', sku: 'SKU-GR-4000', name: 'Gree 4.0 Ton Floor Standing Cabinet AC', category: 'Commercial HVAC', warehouse: 'Sundar Industrial', cost: 410000, price: 495000, stock: 18, reserved: 2, reorderLevel: 10 },
        { id: 'PRD-08', sku: 'SKU-PL-4810', name: 'Pylontech US5000 4.8kWh Lithium Battery', category: 'Solar & Power', warehouse: 'Shah Alam Depot', cost: 265000, price: 318000, stock: 11, reserved: 2, reorderLevel: 15 },
        { id: 'PRD-09', sku: 'SKU-DW-1055', name: 'Dawlance Hot & Cold Glass Water Dispenser', category: 'Kitchen & Cooling', warehouse: 'Gulberg III Hub', cost: 32000, price: 39500, stock: 76, reserved: 5, reorderLevel: 15 },
        { id: 'PRD-10', sku: 'SKU-SM-65QN', name: 'Samsung 65" Crystal UHD Commercial Display', category: 'Consumer Electronics', warehouse: 'Lahore Main HQ', cost: 215000, price: 254000, stock: 29, reserved: 4, reorderLevel: 10 },
        { id: 'PRD-11', sku: 'SKU-CH-60DC', name: 'Fast Cables 6mm Twin Core DC Solar Roll (100m)', category: 'Cables & Switchgear', warehouse: 'Shah Alam Depot', cost: 38000, price: 44500, stock: 120, reserved: 14, reorderLevel: 25 },
        { id: 'PRD-12', sku: 'SKU-HR-425F', name: 'Haier 425L Inverter Deep Freezer (HDF-425)', category: 'Home Appliances', warehouse: 'Sundar Industrial', cost: 96000, price: 116500, stock: 7, reserved: 1, reorderLevel: 12 }
      ],
      stockIn: [
        { id: 'GRN-2026-904', sku: 'SKU-DW-9199', productName: 'Dawlance 9199 WB Chrome Refrigerator', warehouse: 'Gulberg III Hub', supplier: 'Dawlance Distribution Lahore', qty: 35, unitCost: 89500, total: 3132500, date: '16 Dec 2026', status: 'Verified', notes: 'Factory sealed lot #DL-881' },
        { id: 'GRN-2026-903', sku: 'SKU-OR-554K', productName: 'Orient 55" 4K QLED Smart Google TV', warehouse: 'Gulberg III Hub', supplier: 'Orient Electronics Pvt Ltd', qty: 20, unitCost: 124000, total: 2480000, date: '15 Dec 2026', status: 'Verified', notes: 'Received via Sundar logistics' },
        { id: 'GRN-2026-902', sku: 'SKU-HR-1801', productName: 'Haier 1.5 Ton Inverter AC (HPU-18HFC)', warehouse: 'Lahore Main HQ', supplier: 'Haier Pakistan Factory Direct', qty: 50, unitCost: 138000, total: 6900000, date: '13 Dec 2026', status: 'Verified', notes: 'Q4 priority wholesale restock' },
        { id: 'GRN-2026-901', sku: 'SKU-CH-60DC', productName: 'Fast Cables 6mm Twin Core DC Solar Roll (100m)', warehouse: 'Shah Alam Depot', supplier: 'Fast Cables Industrial', qty: 60, unitCost: 38000, total: 2280000, date: '11 Dec 2026', status: 'Verified', notes: 'Solar project reserve stock' }
      ],
      stockOut: [
        { id: 'OUT-2026-512', sku: 'SKU-IV-6000', productName: 'Inverex Nitrox 6kW Hybrid Solar Inverter', warehouse: 'Shah Alam Depot', reason: 'Client Dispatch', destination: 'DHA Phase 6 Builders Consortium', qty: 8, unitValue: 280000, total: 2240000, date: '15 Dec 2026', status: 'Dispatched', notes: 'Gate pass #GP-4411' },
        { id: 'OUT-2026-511', sku: 'SKU-GR-4000', productName: 'Gree 4.0 Ton Floor Standing Cabinet AC', warehouse: 'Sundar Industrial', reason: 'Inter-Warehouse Transfer', destination: 'Lahore Main HQ', qty: 4, unitValue: 410000, total: 1640000, date: '14 Dec 2026', status: 'Completed', notes: 'Showroom floor replenishment' },
        { id: 'OUT-2026-510', sku: 'SKU-DW-1055', productName: 'Dawlance Hot & Cold Glass Water Dispenser', warehouse: 'Gulberg III Hub', reason: 'Showroom Display', destination: 'Gulberg III Experience Center', qty: 2, unitValue: 32000, total: 64000, date: '12 Dec 2026', status: 'Completed', notes: 'VIP executive lounge setup' },
        { id: 'OUT-2026-509', sku: 'SKU-OR-554K', productName: 'Orient 55" 4K QLED Smart Google TV', warehouse: 'Gulberg III Hub', reason: 'Damaged / Defective', destination: 'RMA Warranty Claim', qty: 1, unitValue: 124000, total: 124000, date: '10 Dec 2026', status: 'Claim Filed', notes: 'Panel crack noted on transit inspection' }
      ],
      sales: [
        {
          id: 'INV-2026-4412',
          customerId: 'CUS-01',
          customer: 'Al-Fatah Electronics (Gulberg III)',
          channel: 'Wholesale B2B',
          itemsCount: 12,
          items: [{ sku: 'SKU-HR-1801', name: 'Haier 1.5 Ton Inverter AC (HPU-18HFC)', qty: 12, price: 165000 }],
          subtotal: 1980000,
          discount: 0,
          tax: 0,
          total: 1980000,
          paidAmount: 1980000,
          paymentMethod: 'Meezan Bank Transfer',
          date: '16 Dec 2026',
          status: 'Paid'
        },
        {
          id: 'INV-2026-4411',
          customerId: 'CUS-02',
          customer: 'DHA Phase 6 Builders Consortium',
          channel: 'Corporate Contract',
          itemsCount: 8,
          items: [{ sku: 'SKU-IV-6000', name: 'Inverex Nitrox 6kW Hybrid Solar Inverter', qty: 8, price: 280000 }],
          subtotal: 2240000,
          discount: 0,
          tax: 0,
          total: 2240000,
          paidAmount: 1200000,
          paymentMethod: 'HBL Corporate',
          date: '15 Dec 2026',
          status: 'Partial'
        },
        {
          id: 'INV-2026-4410',
          customerId: 'CUS-03',
          customer: 'Hall Road Appliance Traders',
          channel: 'Wholesale B2B',
          itemsCount: 15,
          items: [{ sku: 'SKU-KW-1022', name: 'Kenwood eSmart 1.0 Ton Split AC', qty: 15, price: 123000 }],
          subtotal: 1845000,
          discount: 0,
          tax: 0,
          total: 1845000,
          paidAmount: 1845000,
          paymentMethod: 'Meezan Bank Transfer',
          date: '14 Dec 2026',
          status: 'Paid'
        },
        {
          id: 'INV-2026-4409',
          customerId: 'CUS-04',
          customer: 'Model Town Solar Solutions',
          channel: 'Direct Dispatch',
          itemsCount: 24,
          items: [{ sku: 'SKU-LG-580N', name: 'Longi Hi-MO 6 580W Bifacial Solar Panel', qty: 24, price: 29800 }],
          subtotal: 715200,
          discount: 0,
          tax: 0,
          total: 715200,
          paidAmount: 0,
          paymentMethod: 'Credit Terms (15 Days)',
          date: '14 Dec 2026',
          status: 'Pending'
        },
        {
          id: 'INV-2026-4408',
          customerId: 'CUS-05',
          customer: 'Emporium Mall Hospitality Group',
          channel: 'Corporate Contract',
          itemsCount: 4,
          items: [{ sku: 'SKU-GR-4000', name: 'Gree 4.0 Ton Floor Standing Cabinet AC', qty: 4, price: 495000 }],
          subtotal: 1980000,
          discount: 30000,
          tax: 0,
          total: 1950000,
          paidAmount: 1950000,
          paymentMethod: 'Bank Cheque',
          date: '12 Dec 2026',
          status: 'Paid'
        }
      ],
      purchases: [
        { id: 'PO-2026-718', supplierId: 'SUP-02', supplier: 'Dawlance Distribution Lahore', sku: 'SKU-DW-9199', productName: 'Dawlance 9199 WB Chrome Refrigerator', qty: 35, unitCost: 89500, total: 3132500, warehouse: 'Gulberg III Hub', date: '16 Dec 2026', expectedDate: '16 Dec 2026', status: 'Received', paymentStatus: 'Paid' },
        { id: 'PO-2026-717', supplierId: 'SUP-04', supplier: 'Orient Electronics Pvt Ltd', sku: 'SKU-OR-554K', productName: 'Orient 55" 4K QLED Smart Google TV', qty: 20, unitCost: 124000, total: 2480000, warehouse: 'Gulberg III Hub', date: '15 Dec 2026', expectedDate: '15 Dec 2026', status: 'Received', paymentStatus: 'Paid' },
        { id: 'PO-2026-716', supplierId: 'SUP-03', supplier: 'Inverex Solar Energy Ltd', sku: 'SKU-IV-6000', productName: 'Inverex Nitrox 6kW Hybrid Solar Inverter', qty: 25, unitCost: 242000, total: 6050000, warehouse: 'Shah Alam Depot', date: '14 Dec 2026', expectedDate: '19 Dec 2026', status: 'In Transit', paymentStatus: 'Partial' },
        { id: 'PO-2026-715', supplierId: 'SUP-05', supplier: 'Longi Solar Pakistan', sku: 'SKU-LG-580N', productName: 'Longi Hi-MO 6 580W Bifacial Solar Panel', qty: 120, unitCost: 24500, total: 2940000, warehouse: 'Sundar Industrial', date: '13 Dec 2026', expectedDate: '18 Dec 2026', status: 'Ordered', paymentStatus: 'Pending' }
      ],
      customers: [
        { id: 'CUS-01', name: 'Al-Fatah Electronics (Gulberg III)', contact: 'Sheikh Kamran', phone: '+92 300 8421190', city: 'Gulberg III, Lahore', tier: 'VIP Corporate', totalOrders: 28, totalSpent: 18450000, creditLimit: 5000000, receivable: 0 },
        { id: 'CUS-02', name: 'DHA Phase 6 Builders Consortium', contact: 'Engr. Salman Tariq', phone: '+92 321 4490821', city: 'DHA Phase 6, Lahore', tier: 'VIP Corporate', totalOrders: 14, totalSpent: 14200000, creditLimit: 6000000, receivable: 1040000 },
        { id: 'CUS-03', name: 'Hall Road Appliance Traders', contact: 'Haji M. Yousaf', phone: '+92 333 4129904', city: 'Hall Road, Lahore', tier: 'Wholesale B2B', totalOrders: 41, totalSpent: 22900000, creditLimit: 4000000, receivable: 654800 },
        { id: 'CUS-04', name: 'Model Town Solar Solutions', contact: 'Zainab Farooq', phone: '+92 301 9928174', city: 'Model Town, Lahore', tier: 'Wholesale B2B', totalOrders: 19, totalSpent: 8650000, creditLimit: 2500000, receivable: 715200 },
        { id: 'CUS-05', name: 'Emporium Mall Hospitality Group', contact: 'Omar Chaudhry', phone: '+92 300 4007712', city: 'Johar Town, Lahore', tier: 'VIP Corporate', totalOrders: 9, totalSpent: 11300000, creditLimit: 5000000, receivable: 0 },
        { id: 'CUS-06', name: 'Liberty Luxury Homes Showroom', contact: 'Faisal Butt', phone: '+92 322 8810345', city: 'Liberty Market, Lahore', tier: 'Retail Showroom', totalOrders: 16, totalSpent: 4920000, creditLimit: 1000000, receivable: 0 }
      ],
      suppliers: [
        { id: 'SUP-01', name: 'Haier Pakistan Factory Direct', contact: 'Rana Naveed', phone: '+92 42 3529 1100', city: 'Raiwind Road, Lahore', category: 'Home Appliances', ntn: '1429081-2', leadTime: '2 Days', totalSupplied: 24800000, payable: 0, rating: '4.9' },
        { id: 'SUP-02', name: 'Dawlance Distribution Lahore', contact: 'Asim Qureshi', phone: '+92 42 3630 8821', city: 'Kot Lakhpat, Lahore', category: 'Home Appliances', ntn: '2198341-9', leadTime: '2 Days', totalSupplied: 19450000, payable: 0, rating: '4.8' },
        { id: 'SUP-03', name: 'Inverex Solar Energy Ltd', contact: 'Waqas Ahmad', phone: '+92 21 3580 4419', city: 'Karachi / Lahore Hub', category: 'Solar & Power', ntn: '3301984-5', leadTime: '4 Days', totalSupplied: 16900000, payable: 3050000, rating: '4.7' },
        { id: 'SUP-04', name: 'Orient Electronics Pvt Ltd', contact: 'Saad Mehmood', phone: '+92 42 3511 9045', city: 'Multan Road, Lahore', category: 'Consumer Electronics', ntn: '2890123-4', leadTime: '3 Days', totalSupplied: 11200000, payable: 0, rating: '4.8' },
        { id: 'SUP-05', name: 'Longi Solar Pakistan', contact: 'Hassan Raza', phone: '+92 21 3452 7780', city: 'Port Qasim, Karachi', category: 'Solar & Power', ntn: '5510294-1', leadTime: '5 Days', totalSupplied: 14600000, payable: 2940000, rating: '4.6' },
        { id: 'SUP-06', name: 'Fast Cables Industrial', contact: 'Imran Malik', phone: '+92 42 3592 3310', city: 'Sundar Estate, Lahore', category: 'Cables & Switchgear', ntn: '1984021-6', leadTime: '1 Day', totalSupplied: 6840000, payable: 420000, rating: '4.9' }
      ],
      expenses: [
        { id: 'EXP-2026-318', title: 'Karachi-Lahore Container Freight (Haier Lot)', category: 'Freight & Logistics', method: 'Meezan Bank Transfer', amount: 68500, date: '16 Dec 2026', status: 'Approved' },
        { id: 'EXP-2026-317', title: 'LESCO Commercial Electricity — Gulberg Warehouse', category: 'Utilities', method: 'HBL Corporate', amount: 25700, date: '16 Dec 2026', status: 'Approved' },
        { id: 'EXP-2026-316', title: 'Shah Alam Market Depot Monthly Lease', category: 'Warehouse Rent', method: 'Bank Cheque', amount: 320000, date: '12 Dec 2026', status: 'Pending' },
        { id: 'EXP-2026-315', title: 'Lahore Operations Staff December Payroll', category: 'Payroll', method: 'Meezan Bank IBFT', amount: 410000, date: '10 Dec 2026', status: 'Approved' },
        { id: 'EXP-2026-314', title: 'Gulberg III HQ Security & CCTV Maintenance', category: 'Utilities', method: 'Cash Petty', amount: 48000, date: '08 Dec 2026', status: 'Approved' },
        { id: 'EXP-2026-313', title: 'Sundar Industrial Forklift & Diesel Logistics', category: 'Freight & Logistics', method: 'HBL Corporate', amount: 122800, date: '05 Dec 2026', status: 'Approved' },
        { id: 'EXP-2026-312', title: 'Procurement Import Clearance & Customs', category: 'Procurement & Imports', method: 'Meezan Bank Transfer', amount: 1880000, date: '03 Dec 2026', status: 'Approved' }
      ],
      staff: [
        { id: 'EMP-01', name: 'Abdul Rehman', initials: 'AR', role: 'Owner & Managing Director', department: 'Executive', hub: 'Lahore Main HQ', phone: '+92 300 4000001', salary: 0, shift: 'On Duty', payrollStatus: 'Owner Draw', accessLevel: 'Full VIP Admin' },
        { id: 'EMP-02', name: 'Tariq Mahmood', initials: 'TM', role: 'Head of Warehouse Operations', department: 'Logistics', hub: 'Lahore Main HQ', phone: '+92 300 8451209', salary: 95000, shift: 'On Duty', payrollStatus: 'Paid', accessLevel: 'Warehouse Manager' },
        { id: 'EMP-03', name: 'Ayesha Siddiqui', initials: 'AS', role: 'Senior Finance & FBR Accountant', department: 'Finance', hub: 'Gulberg III Hub', phone: '+92 321 4410982', salary: 85000, shift: 'On Duty', payrollStatus: 'Paid', accessLevel: 'Accountant' },
        { id: 'EMP-04', name: 'Bilal Khan', initials: 'BK', role: 'Corporate B2B Sales Lead', department: 'Sales', hub: 'Gulberg III Hub', phone: '+92 333 4890123', salary: 75000, shift: 'On Duty', payrollStatus: 'Paid', accessLevel: 'Sales & POS' },
        { id: 'EMP-05', name: 'Hamza Raza', initials: 'HR', role: 'Shah Alam Depot Supervisor', department: 'Logistics', hub: 'Shah Alam Depot', phone: '+92 302 9981234', salary: 65000, shift: 'On Duty', payrollStatus: 'Paid', accessLevel: 'Warehouse Clerk' },
        { id: 'EMP-06', name: 'Usman Sheikh', initials: 'US', role: 'POS Cashier & Dispatch Coordinator', department: 'Sales', hub: 'Sundar Industrial', phone: '+92 345 4120987', salary: 48000, shift: 'On Leave', payrollStatus: 'Pending', accessLevel: 'Sales & POS' },
        { id: 'EMP-07', name: 'Sanaullah Jutt', initials: 'SJ', role: 'Inventory Audit & QC Officer', department: 'Audit', hub: 'Lahore Main HQ', phone: '+92 301 7742109', salary: 42000, shift: 'On Duty', payrollStatus: 'Paid', accessLevel: 'Auditor (Read)' }
      ],
      transactions: [
        { id: 'TXN-2026-8841', product: 'Haier 1.5 Ton Inverter AC (HPU-18HFC)', type: 'Sale', qty: '12 Units', amount: 1980000, date: '16 Dec 2026', status: 'Completed' },
        { id: 'TXN-2026-8840', product: 'Dawlance 9199 WB Chrome Refrigerator', type: 'Stock In (+)', qty: '35 Units', amount: 3132500, date: '16 Dec 2026', status: 'Verified' },
        { id: 'TXN-2026-8839', product: 'Inverex Nitrox 6kW Hybrid Solar Inverter', type: 'Stock Out (-)', qty: '8 Units', amount: 2240000, date: '15 Dec 2026', status: 'Pending' },
        { id: 'TXN-2026-8838', product: 'Orient 55" 4K QLED Smart Google TV', type: 'Purchase', qty: '20 Units', amount: 2480000, date: '15 Dec 2026', status: 'Completed' },
        { id: 'TXN-2026-8837', product: 'Kenwood eSmart 1.0 Ton Split AC', type: 'Sale', qty: '15 Units', amount: 1845000, date: '14 Dec 2026', status: 'Completed' }
      ],
      backups: [
        { id: 'SNP-20261217-0200', label: 'Daily Automated Cloud Snapshot (02:00 PKT)', createdAt: '17 Dec 2026, 02:00 PKT', size: '4.8 MB', encryption: 'AES-256-GCM', location: 'Lahore Vault + Cloud Mirror', status: 'Verified' },
        { id: 'SNP-20261216-0200', label: 'Daily Automated Cloud Snapshot (02:00 PKT)', createdAt: '16 Dec 2026, 02:00 PKT', size: '4.7 MB', encryption: 'AES-256-GCM', location: 'Lahore Vault + Cloud Mirror', status: 'Verified' },
        { id: 'SNP-20261215-1830', label: 'Pre-FBR Monthly Audit Checkpoint', createdAt: '15 Dec 2026, 18:30 PKT', size: '4.6 MB', encryption: 'AES-256-GCM', location: 'Local Encrypted Archive', status: 'Verified' }
      ],
      notifications: [
        { id: 'N-1', title: 'Out of Stock Alert: Longi 580W Solar Panel', detail: 'SKU-LG-580N has 0 units at Sundar Industrial. PO-2026-715 ordered.', time: '12 mins ago', type: 'error', target: 'products', read: false },
        { id: 'N-2', title: 'Low Stock Threshold: 3 SKUs Below Limit', detail: 'Inverex 6kW (9), Pylontech 4.8kWh (11), Haier Freezer (7).', time: '45 mins ago', type: 'warning', target: 'stock-in', read: false },
        { id: 'N-3', title: 'Expense Voucher Awaiting Approval', detail: 'EXP-2026-316 Shah Alam Depot Lease (PKR 320,000).', time: '2 hrs ago', type: 'gold', target: 'expenses', read: false },
        { id: 'N-4', title: 'Automated Cloud Backup Verified', detail: 'AES-256 snapshot SNP-20261217-0200 synced cleanly.', time: '02:00 PKT', type: 'success', target: 'backup', read: false }
      ]
    };
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultData();
      var parsed = JSON.parse(raw);
      var def = getDefaultData();
      // Merge missing top-level keys safely
      Object.keys(def).forEach(function (k) {
        if (parsed[k] === undefined) parsed[k] = def[k];
      });
      return parsed;
    } catch (e) {
      return getDefaultData();
    }
  }

  var state = load();

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function formatPKR(amount) {
    var num = Number(amount) || 0;
    var prefix = (state.settings && state.settings.currency) ? state.settings.currency : 'PKR';
    var sign = num < 0 ? '-' : '';
    return sign + prefix + ' ' + Math.abs(Math.round(num)).toLocaleString('en-US');
  }

  function formatCompactPKR(amount) {
    var num = Number(amount) || 0;
    var prefix = (state.settings && state.settings.currency) ? state.settings.currency : 'PKR';
    if (Math.abs(num) >= 1000000) {
      return prefix + ' ' + (num / 1000000).toFixed(1) + 'M';
    }
    if (Math.abs(num) >= 1000) {
      return prefix + ' ' + (num / 1000).toFixed(1) + 'K';
    }
    return formatPKR(num);
  }

  function todayFormatted() {
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var d = new Date();
    var day = String(d.getDate()).padStart(2, '0');
    return day + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function getStockStatus(product) {
    var threshold = Number(product.reorderLevel || state.settings.lowStockThreshold || 15);
    if (product.stock <= 0) return 'Out of Stock';
    if (product.stock <= threshold) return 'Low Stock';
    return 'In Stock';
  }

  function getMetrics() {
    var products = state.products;
    var totalSkus = products.length;
    var totalUnits = 0;
    var totalReserved = 0;
    var totalValuation = 0;
    var lowStockCount = 0;
    var outOfStockCount = 0;

    products.forEach(function (p) {
      var st = Number(p.stock) || 0;
      var res = Number(p.reserved) || 0;
      totalUnits += st;
      totalReserved += res;
      totalValuation += st * (Number(p.cost) || 0);
      var status = getStockStatus(p);
      if (status === 'Low Stock') lowStockCount++;
      if (status === 'Out of Stock') outOfStockCount++;
    });

    var totalSalesRevenue = state.sales.reduce(function (acc, s) { return acc + (Number(s.total) || 0); }, 0);
    var totalReceivables = state.customers.reduce(function (acc, c) { return acc + (Number(c.receivable) || 0); }, 0);
    var totalPayables = state.suppliers.reduce(function (acc, s) { return acc + (Number(s.payable) || 0); }, 0);
    var totalExpenses = state.expenses.reduce(function (acc, e) { return acc + (Number(e.amount) || 0); }, 0);
    var totalPurchases = state.purchases.reduce(function (acc, p) { return acc + (Number(p.total) || 0); }, 0);

    // Baseline historical Dec figures + dynamic additions so executive numbers remain meaningful and responsive
    var todaySales = state.sales
      .filter(function (s) { return s.date === '16 Dec 2026' || s.date === todayFormatted(); })
      .reduce(function (acc, s) { return acc + (Number(s.total) || 0); }, 0);

    var todayExpenses = state.expenses
      .filter(function (e) { return e.date === '16 Dec 2026' || e.date === todayFormatted(); })
      .reduce(function (acc, e) { return acc + (Number(e.amount) || 0); }, 0);

    var decRevenue = 27310000 + totalSalesRevenue;
    var monthlyProfit = Math.round(decRevenue * 0.275) - totalExpenses;
    var todayProfit = Math.round(todaySales * 0.248) - Math.round(todayExpenses * 0.2);

    return {
      totalSkus: totalSkus,
      totalUnits: totalUnits,
      totalReserved: totalReserved,
      totalValuation: totalValuation,
      lowStockCount: lowStockCount,
      outOfStockCount: outOfStockCount,
      alertCount: lowStockCount + outOfStockCount,
      todaySales: todaySales,
      todayProfit: todayProfit,
      todayExpenses: todayExpenses,
      decRevenue: decRevenue,
      monthlyProfit: monthlyProfit,
      yearlyProfit: 87510000 + monthlyProfit,
      totalSalesRevenue: totalSalesRevenue,
      totalReceivables: totalReceivables,
      totalPayables: totalPayables,
      totalExpenses: totalExpenses,
      totalPurchases: totalPurchases
    };
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function exportCSV(filename, headers, rows) {
    var escapeCell = function (val) {
      var str = String(val == null ? '' : val);
      if (str.indexOf(',') >= 0 || str.indexOf('"') >= 0 || str.indexOf('\n') >= 0) {
        return '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    };
    var lines = [headers.map(escapeCell).join(',')];
    rows.forEach(function (r) {
      lines.push(r.map(escapeCell).join(','));
    });
    downloadFile(filename, lines.join('\r\n'), 'text/csv;charset=utf-8;');
  }

  function resetToFactory() {
    state = getDefaultData();
    save();
    return state;
  }

  function replaceState(newState) {
    var def = getDefaultData();
    Object.keys(def).forEach(function (k) {
      if (newState[k] === undefined) newState[k] = def[k];
    });
    state = newState;
    save();
  }

  global.RehmanStore = {
    I18N: I18N,
    getState: function () { return state; },
    save: save,
    clone: clone,
    formatPKR: formatPKR,
    formatCompactPKR: formatCompactPKR,
    todayFormatted: todayFormatted,
    getStockStatus: getStockStatus,
    getMetrics: getMetrics,
    downloadFile: downloadFile,
    exportCSV: exportCSV,
    resetToFactory: resetToFactory,
    replaceState: replaceState
  };
})(window);
