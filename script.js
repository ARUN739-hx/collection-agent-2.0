// Authentication functions
function checkAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn && !window.location.href.includes('index.html')) {
        window.location.href = 'index.html';
    }
}

function login(username, password) {
    if (username === 'bt' && password === 'bt') {
        localStorage.setItem('isLoggedIn', 'true');
        return true;
    }
    return false;
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'index.html';
}

// Initialize data structures
let customers = JSON.parse(localStorage.getItem('customers')) || [];
let bills = JSON.parse(localStorage.getItem('bills')) || [];
let collections = JSON.parse(localStorage.getItem('collections')) || [];
let products = JSON.parse(localStorage.getItem('products')) || [];
let settings = JSON.parse(localStorage.getItem('settings')) || { businessName: "My Business", currency: "₹" };

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded - Initializing application');
    
    // Check authentication for all pages except login
    if (!window.location.href.includes('index.html')) {
        checkAuth();
    }
    
    // Initialize login page
    if (window.location.href.includes('index.html')) {
        console.log('Initializing login page');
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                
                if (login(username, password)) {
                    window.location.href = 'dashboard.html';
                } else {
                    alert('Invalid credentials! Use username: bt, password: bt');
                }
            });
        }
        return;
    }
    
    // Initialize other pages
    console.log('Initializing main application');
    initializeApp();
    
    // Page-specific initializations
    if (window.location.href.includes('dashboard.html')) {
        console.log('Initializing dashboard');
        updateDashboardStats();
    } else if (window.location.href.includes('customers.html')) {
        console.log('Initializing customers page');
        initializeCustomersPage();
    } else if (window.location.href.includes('bills.html')) {
        console.log('Initializing bills page');
        initializeBillsPage();
    } else if (window.location.href.includes('collections.html')) {
        console.log('Initializing collections page');
        initializeCollectionsPage();
    } else if (window.location.href.includes('sales.html')) {
        console.log('Initializing sales page');
        initializeSalesPage();
    } else if (window.location.href.includes('reports.html')) {
        console.log('Initializing reports page');
        initializeReportsPage();
    } else if (window.location.href.includes('settings.html')) {
        console.log('Initializing settings page');
        initializeSettingsPage();
        setupCSaveReminder();
    }
});

// Page-specific initializations
function initializeCustomersPage() {
    loadCustomersTable();
    setupCustomerForm();
    setupCustomerButtons();
}

function initializeBillsPage() {
    loadBillsTable();
    populateCustomerDropdown('billCustomer');
    setupBillForm();
    setupBillButtons();
}

function initializeCollectionsPage() {
    loadCollectionsTable();
    populateCustomerDropdown('collectionCustomer');
    setupCollectionForm();
    setupCollectionButtons();
}

function initializeSalesPage() {
    loadProductsTable();
    populateCustomerDropdown('saleCustomer');
    populateProductDropdown('saleProduct');
    setupSalesForms();
    setupSalesButtons();
}

function initializeReportsPage() {
    populateCustomerDropdown('reportCustomer');
    generateDailyReport();
    generatePendingReport();
}

function initializeSettingsPage() {
    loadSettings();
    updateDataStats();
    setupSettingsButtons();
    populateExportDropdowns();
}

// Initialize application
function initializeApp() {
    console.log('Setting up application');
    // Set current date as default for date inputs
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        if (!input.value) {
            input.value = today;
        }
    });
}

// Setup form event listeners
function setupCustomerForm() {
    const customerForm = document.getElementById('customerForm');
    if (customerForm) {
        console.log('Setting up customer form');
        customerForm.replaceWith(customerForm.cloneNode(true));
        document.getElementById('customerForm').addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Customer form submitted');
            addCustomer(e);
        });
    }
}

function setupCustomerButtons() {
    const addCustomerBtn = document.querySelector('button[onclick*="showAddCustomerForm"], button[onclick*="addCustomer"]');
    if (addCustomerBtn) {
        addCustomerBtn.onclick = function(e) {
            e.preventDefault();
            showAddCustomerForm();
        };
    }
}

function setupBillForm() {
    const billForm = document.getElementById('billForm');
    if (billForm) {
        billForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addBill(e);
        });
    }
}

function setupBillButtons() {
    const addBillBtn = document.querySelector('button[onclick*="showAddBillForm"], button[onclick*="addBill"]');
    if (addBillBtn) {
        addBillBtn.onclick = function(e) {
            e.preventDefault();
            showAddBillForm();
        };
    }
}

function setupCollectionForm() {
    const collectionForm = document.getElementById('collectionForm');
    if (collectionForm) {
        collectionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addCollection(e);
        });
    }
    
    const collectionCustomer = document.getElementById('collectionCustomer');
    if (collectionCustomer) {
        collectionCustomer.addEventListener('change', loadCustomerBills);
    }
}

function setupCollectionButtons() {
    const addCollectionBtn = document.querySelector('button[onclick*="showAddCollectionForm"], button[onclick*="addCollection"]');
    if (addCollectionBtn) {
        addCollectionBtn.onclick = function(e) {
            e.preventDefault();
            showAddCollectionForm();
        };
    }
}

function setupSalesForms() {
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addProduct(e);
        });
    }
    
    const saleForm = document.getElementById('saleForm');
    if (saleForm) {
        saleForm.addEventListener('submit', function(e) {
            e.preventDefault();
            processSale(e);
        });
        
        const saleProduct = document.getElementById('saleProduct');
        const saleQuantity = document.getElementById('saleQuantity');
        
        if (saleProduct) saleProduct.addEventListener('change', updateSaleAmount);
        if (saleQuantity) saleQuantity.addEventListener('input', updateSaleAmount);
    }
}

function setupSalesButtons() {
    const addProductBtn = document.querySelector('button[onclick*="showAddProductForm"], button[onclick*="addProduct"]');
    if (addProductBtn) {
        addProductBtn.onclick = function(e) {
            e.preventDefault();
            showAddProductForm();
        };
    }
}

function setupSettingsButtons() {
    const businessName = document.getElementById('businessName');
    const currency = document.getElementById('currency');
    
    if (businessName) businessName.addEventListener('change', saveSettings);
    if (currency) currency.addEventListener('change', saveSettings);
}

// C Drive Storage Functions
function saveToCDrive() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const data = {
        customers: customers,
        bills: bills,
        collections: collections,
        products: products,
        settings: settings,
        exportDate: new Date().toISOString(),
        businessName: settings.businessName,
        totalRecords: {
            customers: customers.length,
            bills: bills.length,
            collections: collections.length,
            products: products.length
        }
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `ProCollect_Backup_${timestamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    localStorage.setItem('lastCSave', new Date().toISOString());
    showCDriveInstructions(timestamp);
}

function showCDriveInstructions(timestamp) {
    const instructions = `🏠 PROCOLLECT C DRIVE STORAGE 🏠

✅ BACKUP FILE CREATED:
📄 File: ProCollect_Backup_${timestamp}.json
📥 Location: Your Downloads folder

🎯 SAVE TO C DRIVE - FOLLOW THESE STEPS:

1. 📂 OPEN FILE EXPLORER
   • Press Windows Key + E
   • Or click Folder icon on taskbar

2. 🗂️ GO TO C DRIVE & CREATE FOLDER
   • Click "This PC" in left sidebar
   • Double-click "Local Disk (C:)"
   • Right-click empty space → New → Folder
   • Name it: ProCollect_Backups
   • Full path: C:\\ProCollect_Backups\\

3. 📦 MOVE YOUR BACKUP FILE
   • Open your Downloads folder
   • Find: ProCollect_Backup_${timestamp}.json
   • Right-click → Cut (or Ctrl + X)
   • Go to: C:\\ProCollect_Backups\\
   • Right-click → Paste (or Ctrl + V)

4. ✅ VERIFY SUCCESS
   • Open: C:\\ProCollect_Backups\\
   • You should see your backup file there

💡 PRO TIPS:
• Create this folder ONCE - use it for ALL future backups
• Keep multiple backup versions for safety
• Backup weekly for best protection

🔒 YOUR DATA IS NOW SAFELY STORED ON C DRIVE!`;
    
    alert(instructions);
}

function loadFromCDrive() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        
        reader.onload = function(event) {
            try {
                const loadedData = JSON.parse(event.target.result);
                
                if (!loadedData.customers || !loadedData.bills) {
                    throw new Error('Invalid backup file format');
                }
                
                const backupDate = new Date(loadedData.exportDate).toLocaleString();
                const recordCount = loadedData.totalRecords ? 
                    `\n📊 Records: ${loadedData.totalRecords.customers} customers, ${loadedData.totalRecords.bills} bills` : '';
                
                const confirmMessage = `🔄 LOAD BACKUP FROM C DRIVE

📅 Backup Date: ${backupDate}
${recordCount}

📍 Expected Location: C:\\ProCollect_Backups\\

⚠️ WARNING: This will REPLACE all current data.

✅ Click OK to continue loading backup`;
                
                if (confirm(confirmMessage)) {
                    customers = loadedData.customers || [];
                    bills = loadedData.bills || [];
                    collections = loadedData.collections || [];
                    products = loadedData.products || [];
                    settings = loadedData.settings || { businessName: "My Business", currency: "₹" };
                    
                    saveToLocalStorage('customers', customers);
                    saveToLocalStorage('bills', bills);
                    saveToLocalStorage('collections', collections);
                    saveToLocalStorage('products', products);
                    saveToLocalStorage('settings', settings);
                    
                    localStorage.setItem('lastCLoad', new Date().toISOString());
                    
                    alert(`✅ DATA RESTORED SUCCESSFULLY FROM C DRIVE!\n\n📁 File: ${file.name}\n\n📈 Statistics:\n• ${customers.length} customers\n• ${bills.length} bills\n• ${collections.length} collections\n• ${products.length} products`);
                    location.reload();
                }
            } catch (error) {
                alert('❌ ERROR: Invalid backup file format\n\nPlease select a valid ProCollect backup file from C:\\ProCollect_Backups\\');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

function setupCSaveReminder() {
    const lastSave = localStorage.getItem('lastCSave');
    if (!lastSave) {
        setTimeout(() => {
            const welcomeMessage = `🔔 WELCOME TO PROCOLLECT C DRIVE BACKUP 🔔

For maximum data safety, we recommend storing backups in:

📁 C:\\ProCollect_Backups\\

This protects your data from browser data loss.

🎯 GETTING STARTED:
1. Create folder: C:\\ProCollect_Backups\\
2. Save your first backup now
3. Always use this folder for future backups

Would you like to create your first C drive backup now?`;
            
            if (confirm(welcomeMessage)) {
                saveToCDrive();
            }
        }, 2000);
        return;
    }
    
    const lastSaveDate = new Date(lastSave);
    const daysSinceSave = (new Date() - lastSaveDate) / (1000 * 60 * 60 * 24);
    
    if (daysSinceSave > 7) {
        setTimeout(() => {
            if (confirm(`🔔 C DRIVE BACKUP REMINDER\n\nIt's been ${Math.floor(daysSinceSave)} days since your last C drive backup.\n\nRecommended location: C:\\ProCollect_Backups\\\n\nCreate backup now?`)) {
                saveToCDrive();
            }
        }, 3000);
    }
}

// Customer Management
function switchCustomerTab(tab) {
    if (tab === 'all') {
        document.getElementById('customer-list').style.display = 'block';
        document.getElementById('add-customer-form').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[0].classList.add('active');
        loadCustomersTable();
    } else if (tab === 'add') {
        document.getElementById('customer-list').style.display = 'none';
        document.getElementById('add-customer-form').style.display = 'block';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[1].classList.add('active');
        
        document.getElementById('customerForm').reset();
        const submitBtn = document.querySelector('#customerForm button[type="submit"]');
        if (submitBtn) {
            submitBtn.textContent = 'Add Customer';
            submitBtn.className = 'btn btn-success';
        }
    }
}

function showAddCustomerForm() {
    switchCustomerTab('add');
}

function addCustomer(e) {
    e.preventDefault();
    
    const shopName = document.getElementById('shopName').value;
    const ownerName = document.getElementById('ownerName').value;
    const phone = document.getElementById('phone').value;
    
    if (!shopName || !ownerName || !phone) {
        alert('Please fill in all required fields: Shop Name, Owner Name, and Phone Number');
        return;
    }
    
    const customer = {
        id: generateId(),
        shopName: shopName,
        ownerName: ownerName,
        phone: phone,
        location: document.getElementById('location').value,
        openingBalance: parseFloat(document.getElementById('openingBalance').value) || 0,
        currentBalance: parseFloat(document.getElementById('openingBalance').value) || 0,
        createdAt: new Date().toISOString()
    };
    
    customers.push(customer);
    saveToLocalStorage('customers', customers);
    
    document.getElementById('customerForm').reset();
    alert('Customer added successfully!');
    switchCustomerTab('all');
    populateCustomerDropdowns();
    
    if (window.location.href.includes('dashboard.html')) {
        updateDashboardStats();
    }
}

function loadCustomersTable() {
    const tableBody = document.getElementById('customersTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (customers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No customers found</td></tr>';
        return;
    }
    
    customers.forEach(customer => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${customer.id}</td>
            <td>${customer.shopName}</td>
            <td>${customer.ownerName}</td>
            <td>${customer.phone}</td>
            <td>${customer.location}</td>
            <td>${settings.currency}${customer.currentBalance.toFixed(2)}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="editCustomer('${customer.id}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteCustomer('${customer.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function editCustomer(id) {
    const customer = customers.find(c => c.id === id);
    if (customer) {
        document.getElementById('shopName').value = customer.shopName;
        document.getElementById('ownerName').value = customer.ownerName;
        document.getElementById('phone').value = customer.phone;
        document.getElementById('location').value = customer.location;
        document.getElementById('openingBalance').value = customer.openingBalance;
        
        const form = document.getElementById('customerForm');
        form.onsubmit = function(e) {
            e.preventDefault();
            updateCustomer(id);
        };
        
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Update Customer';
        submitBtn.className = 'btn btn-warning';
        
        switchCustomerTab('add');
    }
}

function updateCustomer(id) {
    const customer = customers.find(c => c.id === id);
    if (customer) {
        const oldBalance = customer.currentBalance;
        const newOpeningBalance = parseFloat(document.getElementById('openingBalance').value) || 0;
        const balanceChange = newOpeningBalance - customer.openingBalance;
        
        customer.shopName = document.getElementById('shopName').value;
        customer.ownerName = document.getElementById('ownerName').value;
        customer.phone = document.getElementById('phone').value;
        customer.location = document.getElementById('location').value;
        customer.openingBalance = newOpeningBalance;
        customer.currentBalance = oldBalance + balanceChange;
        
        saveToLocalStorage('customers', customers);
        alert('Customer updated successfully!');
        switchCustomerTab('all');
        
        document.getElementById('customerForm').reset();
        document.getElementById('customerForm').onsubmit = addCustomer;
        const submitBtn = document.querySelector('#customerForm button[type="submit"]');
        submitBtn.textContent = 'Add Customer';
        submitBtn.className = 'btn btn-success';
    }
}

function deleteCustomer(id) {
    if (confirm('Are you sure you want to delete this customer?')) {
        const customerBills = bills.filter(bill => bill.customerId === id);
        if (customerBills.length > 0) {
            alert('Cannot delete customer with existing bills. Please delete the bills first.');
            return;
        }
        
        customers = customers.filter(customer => customer.id !== id);
        saveToLocalStorage('customers', customers);
        loadCustomersTable();
        populateCustomerDropdowns();
        
        if (window.location.href.includes('dashboard.html')) {
            updateDashboardStats();
        }
    }
}

// Bill Management
function switchBillTab(tab) {
    if (tab === 'all') {
        document.getElementById('bill-list').style.display = 'block';
        document.getElementById('add-bill-form').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[0].classList.add('active');
        loadBillsTable();
    } else if (tab === 'add') {
        document.getElementById('bill-list').style.display = 'none';
        document.getElementById('add-bill-form').style.display = 'block';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[1].classList.add('active');
        populateCustomerDropdown('billCustomer');
        generateSuggestedBillNumber();
        
        document.getElementById('billForm').reset();
        document.getElementById('billForm').onsubmit = addBill;
        const submitBtn = document.querySelector('#billForm button[type="submit"]');
        submitBtn.textContent = 'Add Bill';
        submitBtn.className = 'btn btn-success';
        document.getElementById('billNumber').readOnly = false;
        document.getElementById('billDate').value = new Date().toISOString().split('T')[0];
    } else if (tab === 'pending') {
        document.getElementById('bill-list').style.display = 'block';
        document.getElementById('add-bill-form').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[2].classList.add('active');
        loadPendingBillsTable();
    }
}

function showAddBillForm() {
    switchBillTab('add');
}

function generateSuggestedBillNumber() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const billCount = bills.filter(bill => {
        const billDate = new Date(bill.createdAt);
        return billDate.getMonth() === today.getMonth() && 
               billDate.getFullYear() === today.getFullYear();
    }).length + 1;
    
    const suggestedNumber = `BILL${year}${month}${String(billCount).padStart(3, '0')}`;
    document.getElementById('billNumber').placeholder = `Suggested: ${suggestedNumber}`;
}

function addBill(e) {
    e.preventDefault();
    
    const billNumber = document.getElementById('billNumber').value.trim();
    const customerId = document.getElementById('billCustomer').value;
    
    if (!billNumber) {
        alert('Please enter a bill number');
        return;
    }
    
    if (!customerId) {
        alert('Please select a customer');
        return;
    }
    
    const customer = customers.find(c => c.id === customerId);
    if (!customer) {
        alert('Selected customer not found');
        return;
    }
    
    if (bills.some(bill => bill.id === billNumber)) {
        alert('Bill number already exists! Please use a unique bill number.');
        return;
    }
    
    const bill = {
        id: billNumber,
        customerId: customerId,
        customerName: customer.shopName,
        date: document.getElementById('billDate').value,
        items: document.getElementById('billItems').value,
        totalAmount: parseFloat(document.getElementById('totalAmount').value) || 0,
        paidAmount: parseFloat(document.getElementById('paidAmount').value) || 0,
        balance: 0,
        status: 'Pending',
        dueDate: document.getElementById('dueDate').value || null,
        notes: document.getElementById('billNotes').value || '',
        createdAt: new Date().toISOString()
    };
    
    bill.balance = bill.totalAmount - bill.paidAmount;
    bill.status = bill.balance === 0 ? 'Paid' : 'Pending';
    
    bills.push(bill);
    saveToLocalStorage('bills', bills);
    
    customer.currentBalance += bill.balance;
    saveToLocalStorage('customers', customers);
    
    alert(`Bill ${billNumber} added successfully!`);
    switchBillTab('all');
}

function loadBillsTable() {
    const tableBody = document.getElementById('billsTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (bills.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No bills found</td></tr>';
        return;
    }
    
    const sortedBills = bills.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedBills.forEach(bill => {
        const statusBadge = bill.status === 'Paid' ? 
            '<span class="badge badge-success">Paid</span>' : 
            '<span class="badge badge-warning">Pending</span>';
        
        const dueDateInfo = bill.dueDate ? 
            `<br><small class="text-muted">Due: ${bill.dueDate}</small>` : '';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <strong>${bill.id}</strong>
                ${dueDateInfo}
            </td>
            <td>${bill.date}</td>
            <td>${bill.customerName}</td>
            <td>
                <div class="bill-items-preview">
                    ${bill.items.split('\n')[0].substring(0, 40)}...
                    ${bill.items.split('\n').length > 1 ? `<br><small>+${bill.items.split('\n').length - 1} more items</small>` : ''}
                </div>
            </td>
            <td>${settings.currency}${bill.totalAmount.toFixed(2)}</td>
            <td>${settings.currency}${bill.paidAmount.toFixed(2)}</td>
            <td><strong>${settings.currency}${bill.balance.toFixed(2)}</strong></td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="viewBillDetails('${bill.id}')" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-info btn-sm" onclick="editBill('${bill.id}')" title="Edit Bill">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteBill('${bill.id}')" title="Delete Bill">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function loadPendingBillsTable() {
    const tableBody = document.getElementById('billsTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    const pendingBills = bills.filter(bill => bill.status === 'Pending');
    
    if (pendingBills.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No pending bills found</td></tr>';
        return;
    }
    
    pendingBills.forEach(bill => {
        const statusBadge = '<span class="badge badge-warning">Pending</span>';
        
        const dueDateInfo = bill.dueDate ? 
            `<br><small class="text-danger">Due: ${bill.dueDate}</small>` : '';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <strong>${bill.id}</strong>
                ${dueDateInfo}
            </td>
            <td>${bill.date}</td>
            <td>${bill.customerName}</td>
            <td>${bill.items.substring(0, 40)}...</td>
            <td>${settings.currency}${bill.totalAmount.toFixed(2)}</td>
            <td>${settings.currency}${bill.paidAmount.toFixed(2)}</td>
            <td><strong class="text-danger">${settings.currency}${bill.balance.toFixed(2)}</strong></td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="viewBillDetails('${bill.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-info btn-sm" onclick="editBill('${bill.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteBill('${bill.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function viewBillDetails(id) {
    const bill = bills.find(b => b.id === id);
    if (bill) {
        const customer = customers.find(c => c.id === bill.customerId);
        const collectionsForBill = collections.filter(c => c.billId === id);
        
        let collectionsHtml = '';
        if (collectionsForBill.length > 0) {
            collectionsHtml = `
                <h5>Collection History:</h5>
                <table class="table table-sm">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Collected By</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            collectionsForBill.forEach(collection => {
                collectionsHtml += `
                    <tr>
                        <td>${collection.date}</td>
                        <td>${settings.currency}${collection.amount.toFixed(2)}</td>
                        <td>${collection.collectedBy}</td>
                    </tr>
                `;
            });
            
            collectionsHtml += '</tbody></table>';
        }
        
        const billDetails = `
            <div class="bill-details">
                <h4>Bill Details - ${bill.id}</h4>
                <div class="detail-row">
                    <strong>Customer:</strong> ${bill.customerName}
                </div>
                <div class="detail-row">
                    <strong>Date:</strong> ${bill.date}
                </div>
                ${bill.dueDate ? `<div class="detail-row"><strong>Due Date:</strong> ${bill.dueDate}</div>` : ''}
                <div class="detail-row">
                    <strong>Items:</strong>
                    <div class="items-detail">${bill.items.replace(/\n/g, '<br>')}</div>
                </div>
                <div class="detail-row">
                    <strong>Total Amount:</strong> ${settings.currency}${bill.totalAmount.toFixed(2)}
                </div>
                <div class="detail-row">
                    <strong>Paid Amount:</strong> ${settings.currency}${bill.paidAmount.toFixed(2)}
                </div>
                <div class="detail-row">
                    <strong>Balance:</strong> <span class="${bill.balance > 0 ? 'text-danger' : 'text-success'}">${settings.currency}${bill.balance.toFixed(2)}</span>
                </div>
                <div class="detail-row">
                    <strong>Status:</strong> ${bill.status}
                </div>
                ${bill.notes ? `<div class="detail-row"><strong>Notes:</strong> ${bill.notes}</div>` : ''}
                ${collectionsHtml}
            </div>
        `;
        
        alert(billDetails);
    }
}

function editBill(id) {
    const bill = bills.find(b => b.id === id);
    if (bill) {
        document.getElementById('billNumber').value = bill.id;
        document.getElementById('billNumber').readOnly = true;
        document.getElementById('billCustomer').value = bill.customerId;
        document.getElementById('billDate').value = bill.date;
        document.getElementById('billItems').value = bill.items;
        document.getElementById('totalAmount').value = bill.totalAmount;
        document.getElementById('paidAmount').value = bill.paidAmount;
        document.getElementById('dueDate').value = bill.dueDate || '';
        document.getElementById('billNotes').value = bill.notes || '';
        
        const form = document.getElementById('billForm');
        form.onsubmit = function(e) {
            e.preventDefault();
            updateBill(id);
        };
        
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Update Bill';
        submitBtn.className = 'btn btn-warning';
        
        switchBillTab('add');
    }
}

function updateBill(id) {
    const bill = bills.find(b => b.id === id);
    const oldBalance = bill.balance;
    
    if (bill) {
        const customerId = document.getElementById('billCustomer').value;
        const customer = customers.find(c => c.id === customerId);
        
        const oldCustomer = customers.find(c => c.id === bill.customerId);
        if (oldCustomer) {
            oldCustomer.currentBalance -= oldBalance;
        }
        
        bill.customerId = customerId;
        bill.customerName = customer.shopName;
        bill.date = document.getElementById('billDate').value;
        bill.items = document.getElementById('billItems').value;
        bill.totalAmount = parseFloat(document.getElementById('totalAmount').value);
        bill.paidAmount = parseFloat(document.getElementById('paidAmount').value) || 0;
        bill.balance = bill.totalAmount - bill.paidAmount;
        bill.status = bill.balance === 0 ? 'Paid' : 'Pending';
        bill.dueDate = document.getElementById('dueDate').value || null;
        bill.notes = document.getElementById('billNotes').value || '';
        
        customer.currentBalance += bill.balance;
        
        saveToLocalStorage('bills', bills);
        saveToLocalStorage('customers', customers);
        
        alert('Bill updated successfully!');
        switchBillTab('all');
        
        document.getElementById('billForm').reset();
        document.getElementById('billForm').onsubmit = addBill;
        const submitBtn = document.querySelector('#billForm button[type="submit"]');
        submitBtn.textContent = 'Add Bill';
        submitBtn.className = 'btn btn-success';
        document.getElementById('billNumber').readOnly = false;
    }
}

function deleteBill(id) {
    if (confirm('Are you sure you want to delete this bill?')) {
        const bill = bills.find(b => b.id === id);
        const customer = customers.find(c => c.id === bill.customerId);
        
        if (customer) {
            customer.currentBalance -= bill.balance;
        }
        
        bills = bills.filter(b => b.id !== id);
        saveToLocalStorage('bills', bills);
        saveToLocalStorage('customers', customers);
        
        loadBillsTable();
        if (window.location.href.includes('dashboard.html')) {
            updateDashboardStats();
        }
    }
}

// Collection Management
function switchCollectionTab(tab) {
    if (tab === 'all') {
        document.getElementById('collection-list').style.display = 'block';
        document.getElementById('add-collection-form').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[0].classList.add('active');
        loadCollectionsTable();
    } else if (tab === 'add') {
        document.getElementById('collection-list').style.display = 'none';
        document.getElementById('add-collection-form').style.display = 'block';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[1].classList.add('active');
        populateCustomerDropdown('collectionCustomer');
        
        document.getElementById('collectionForm').reset();
        document.getElementById('collectionDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('collectedBy').value = 'Salesman';
    } else if (tab === 'today') {
        document.getElementById('collection-list').style.display = 'block';
        document.getElementById('add-collection-form').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[2].classList.add('active');
        loadTodayCollectionsTable();
    }
}

function showAddCollectionForm() {
    switchCollectionTab('add');
}

function loadCustomerBills() {
    const customerId = document.getElementById('collectionCustomer').value;
    const billSelect = document.getElementById('collectionBill');
    
    billSelect.innerHTML = '<option value="">Select Bill</option>';
    
    if (!customerId) return;
    
    const customerBills = bills.filter(bill => 
        bill.customerId === customerId && bill.status === 'Pending'
    );
    
    if (customerBills.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No pending bills for this customer';
        billSelect.appendChild(option);
        return;
    }
    
    customerBills.forEach(bill => {
        const option = document.createElement('option');
        option.value = bill.id;
        option.textContent = `${bill.id} - Balance: ${settings.currency}${bill.balance.toFixed(2)}`;
        billSelect.appendChild(option);
    });
}

function addCollection(e) {
    e.preventDefault();
    
    const customerId = document.getElementById('collectionCustomer').value;
    const billId = document.getElementById('collectionBill').value;
    const amount = parseFloat(document.getElementById('collectionAmount').value);
    const collectedBy = document.getElementById('collectedBy').value;
    const collectionDate = document.getElementById('collectionDate').value;
    
    if (!customerId) {
        alert('Please select a customer');
        return;
    }
    
    if (!billId) {
        alert('Please select a bill');
        return;
    }
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid collection amount');
        return;
    }
    
    if (!collectedBy) {
        alert('Please enter collector name');
        return;
    }
    
    const bill = bills.find(b => b.id === billId);
    if (!bill) {
        alert('Selected bill not found');
        return;
    }
    
    const customer = customers.find(c => c.id === customerId);
    if (!customer) {
        alert('Selected customer not found');
        return;
    }
    
    if (amount > bill.balance) {
        alert(`Collection amount (${settings.currency}${amount}) cannot be greater than pending balance (${settings.currency}${bill.balance})!`);
        return;
    }
    
    const collection = {
        id: generateId(),
        billId: billId,
        customerId: customerId,
        customerName: customer.shopName,
        date: collectionDate,
        amount: amount,
        collectedBy: collectedBy,
        createdAt: new Date().toISOString()
    };
    
    collections.push(collection);
    saveToLocalStorage('collections', collections);
    
    bill.paidAmount += amount;
    bill.balance -= amount;
    bill.status = bill.balance === 0 ? 'Paid' : 'Pending';
    saveToLocalStorage('bills', bills);
    
    customer.currentBalance -= amount;
    saveToLocalStorage('customers', customers);
    
    alert(`Collection of ${settings.currency}${amount} added successfully for bill ${billId}!`);
    
    document.getElementById('collectionForm').reset();
    document.getElementById('collectionDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('collectedBy').value = 'Salesman';
    document.getElementById('collectionBill').innerHTML = '<option value="">Select Bill</option>';
    
    switchCollectionTab('all');
}

function loadCollectionsTable() {
    const tableBody = document.getElementById('collectionsTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (collections.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No collections found</td></tr>';
        return;
    }
    
    const sortedCollections = collections.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedCollections.forEach(collection => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${collection.date}</td>
            <td>${collection.customerName}</td>
            <td>${collection.billId}</td>
            <td>${settings.currency}${collection.amount.toFixed(2)}</td>
            <td>${collection.collectedBy}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteCollection('${collection.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function loadTodayCollectionsTable() {
    const tableBody = document.getElementById('collectionsTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    const today = new Date().toISOString().split('T')[0];
    const todayCollections = collections.filter(collection => collection.date === today);
    
    if (todayCollections.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No collections for today</td></tr>';
        return;
    }
    
    todayCollections.forEach(collection => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${collection.date}</td>
            <td>${collection.customerName}</td>
            <td>${collection.billId}</td>
            <td>${settings.currency}${collection.amount.toFixed(2)}</td>
            <td>${collection.collectedBy}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteCollection('${collection.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function deleteCollection(id) {
    if (confirm('Are you sure you want to delete this collection?')) {
        const collection = collections.find(c => c.id === id);
        const bill = bills.find(b => b.id === collection.billId);
        const customer = customers.find(c => c.id === collection.customerId);
        
        bill.paidAmount -= collection.amount;
        bill.balance += collection.amount;
        bill.status = 'Pending';
        saveToLocalStorage('bills', bills);
        
        customer.currentBalance += collection.amount;
        saveToLocalStorage('customers', customers);
        
        collections = collections.filter(c => c.id !== id);
        saveToLocalStorage('collections', collections);
        
        loadCollectionsTable();
        if (window.location.href.includes('dashboard.html')) {
            updateDashboardStats();
        }
    }
}

// Sales Management
function switchSalesTab(tab) {
    if (tab === 'products') {
        document.getElementById('products-list').style.display = 'block';
        document.getElementById('add-product-form').style.display = 'none';
        document.getElementById('quick-sale-form').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[0].classList.add('active');
        loadProductsTable();
    } else if (tab === 'add-product') {
        document.getElementById('products-list').style.display = 'none';
        document.getElementById('add-product-form').style.display = 'block';
        document.getElementById('quick-sale-form').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[1].classList.add('active');
    } else if (tab === 'quick-sale') {
        document.getElementById('products-list').style.display = 'none';
        document.getElementById('add-product-form').style.display = 'none';
        document.getElementById('quick-sale-form').style.display = 'block';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[2].classList.add('active');
        populateProductDropdown('saleProduct');
    }
}

function showAddProductForm() {
    switchSalesTab('add-product');
}

function addProduct(e) {
    e.preventDefault();
    
    const productName = document.getElementById('productName').value;
    const productPrice = document.getElementById('productPrice').value;
    
    if (!productName || !productPrice) {
        alert('Please fill in Product Name and Price');
        return;
    }
    
    const product = {
        id: generateId(),
        name: productName,
        category: document.getElementById('productCategory').value,
        price: parseFloat(productPrice),
        stock: parseInt(document.getElementById('productStock').value) || 0,
        createdAt: new Date().toISOString()
    };
    
    products.push(product);
    saveToLocalStorage('products', products);
    
    document.getElementById('productForm').reset();
    alert('Product added successfully!');
    switchSalesTab('products');
}

function loadProductsTable() {
    const tableBody = document.getElementById('productsTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (products.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No products found</td></tr>';
        return;
    }
    
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${settings.currency}${product.price.toFixed(2)}</td>
            <td>${product.stock}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="editProduct('${product.id}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteProduct('${product.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock;
        
        const form = document.getElementById('productForm');
        form.onsubmit = function(e) {
            e.preventDefault();
            updateProduct(id);
        };
        
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Update Product';
        submitBtn.className = 'btn btn-warning';
        
        switchSalesTab('add-product');
    }
}

function updateProduct(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        product.name = document.getElementById('productName').value;
        product.category = document.getElementById('productCategory').value;
        product.price = parseFloat(document.getElementById('productPrice').value);
        product.stock = parseInt(document.getElementById('productStock').value) || 0;
        
        saveToLocalStorage('products', products);
        alert('Product updated successfully!');
        switchSalesTab('products');
        
        document.getElementById('productForm').reset();
        document.getElementById('productForm').onsubmit = addProduct;
        const submitBtn = document.querySelector('#productForm button[type="submit"]');
        submitBtn.textContent = 'Add Product';
        submitBtn.className = 'btn btn-success';
    }
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(product => product.id !== id);
        saveToLocalStorage('products', products);
        loadProductsTable();
    }
}

function updateSaleAmount() {
    const productId = document.getElementById('saleProduct').value;
    const quantity = parseInt(document.getElementById('saleQuantity').value) || 0;
    
    if (productId && quantity > 0) {
        const product = products.find(p => p.id === productId);
        if (product) {
            const totalAmount = product.price * quantity;
            document.getElementById('saleAmount').value = totalAmount.toFixed(2);
        }
    } else {
        document.getElementById('saleAmount').value = '';
    }
}

function processSale(e) {
    e.preventDefault();
    
    const productId = document.getElementById('saleProduct').value;
    const quantity = parseInt(document.getElementById('saleQuantity').value) || 0;
    const customerId = document.getElementById('saleCustomer').value;
    
    if (!productId || quantity <= 0) {
        alert('Please select a product and enter valid quantity');
        return;
    }
    
    const product = products.find(p => p.id === productId);
    
    if (product.stock < quantity) {
        alert(`Insufficient stock! Available: ${product.stock}`);
        return;
    }
    
    product.stock -= quantity;
    saveToLocalStorage('products', products);
    
    if (customerId && customerId !== '') {
        const customer = customers.find(c => c.id === customerId);
        const totalAmount = product.price * quantity;
        
        const bill = {
            id: generateId(),
            customerId: customerId,
            customerName: customer.shopName,
            date: new Date().toISOString().split('T')[0],
            items: `${product.name} x ${quantity}`,
            totalAmount: totalAmount,
            paidAmount: 0,
            balance: totalAmount,
            status: 'Pending',
            createdAt: new Date().toISOString()
        };
        
        bills.push(bill);
        saveToLocalStorage('bills', bills);
        
        customer.currentBalance += totalAmount;
        saveToLocalStorage('customers', customers);
    }
    
    alert(`Sale processed successfully! ${quantity} x ${product.name} sold.`);
    
    document.getElementById('saleForm').reset();
    document.getElementById('saleAmount').value = '';
    
    loadProductsTable();
    if (window.location.href.includes('dashboard.html')) {
        updateDashboardStats();
    }
}

// Reports
function switchReportTab(tab) {
    if (tab === 'daily') {
        document.getElementById('daily-report').style.display = 'block';
        document.getElementById('pending-report').style.display = 'none';
        document.getElementById('customer-report').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[0].classList.add('active');
        generateDailyReport();
    } else if (tab === 'pending') {
        document.getElementById('daily-report').style.display = 'none';
        document.getElementById('pending-report').style.display = 'block';
        document.getElementById('customer-report').style.display = 'none';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[1].classList.add('active');
        generatePendingReport();
    } else if (tab === 'customer') {
        document.getElementById('daily-report').style.display = 'none';
        document.getElementById('pending-report').style.display = 'none';
        document.getElementById('customer-report').style.display = 'block';
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab')[2].classList.add('active');
    }
}

function generateDailyReport() {
    const date = document.getElementById('reportDate').value;
    const dailyCollections = collections.filter(collection => collection.date === date);
    
    const reportContent = document.getElementById('dailyReportContent');
    if (!reportContent) return;
    
    if (dailyCollections.length === 0) {
        reportContent.innerHTML = '<p>No collections for selected date.</p>';
        return;
    }
    
    let totalAmount = 0;
    let html = `
        <h4>Daily Collection Report - ${date}</h4>
        <table class="table">
            <thead>
                <tr>
                    <th>Customer</th>
                    <th>Bill No</th>
                    <th>Amount</th>
                    <th>Collected By</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    dailyCollections.forEach(collection => {
        totalAmount += collection.amount;
        html += `
            <tr>
                <td>${collection.customerName}</td>
                <td>${collection.billId}</td>
                <td>${settings.currency}${collection.amount.toFixed(2)}</td>
                <td>${collection.collectedBy}</td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2"><strong>Total</strong></td>
                    <td><strong>${settings.currency}${totalAmount.toFixed(2)}</strong></td>
                    <td></td>
                </tr>
            </tfoot>
        </table>
    `;
    
    reportContent.innerHTML = html;
}

function generatePendingReport() {
    const pendingCustomers = {};
    
    bills.forEach(bill => {
        if (bill.status === 'Pending') {
            if (!pendingCustomers[bill.customerId]) {
                pendingCustomers[bill.customerId] = {
                    customerName: bill.customerName,
                    pendingAmount: 0,
                    oldestBillDate: bill.date
                };
            }
            
            pendingCustomers[bill.customerId].pendingAmount += bill.balance;
            
            if (new Date(bill.date) < new Date(pendingCustomers[bill.customerId].oldestBillDate)) {
                pendingCustomers[bill.customerId].oldestBillDate = bill.date;
            }
        }
    });
    
    const reportContent = document.getElementById('pendingReportContent');
    if (!reportContent) return;
    
    if (Object.keys(pendingCustomers).length === 0) {
        reportContent.innerHTML = '<tr><td colspan="3" style="text-align: center;">No pending amounts</td></tr>';
        return;
    }
    
    reportContent.innerHTML = '';
    
    Object.values(pendingCustomers).forEach(customer => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${customer.customerName}</td>
            <td>${settings.currency}${customer.pendingAmount.toFixed(2)}</td>
            <td>${customer.oldestBillDate}</td>
        `;
        reportContent.appendChild(row);
    });
}

function generateCustomerReport() {
    const customerId = document.getElementById('reportCustomer').value;
    const reportContent = document.getElementById('customerReportContent');
    
    if (!customerId) {
        reportContent.innerHTML = '<p>Please select a customer</p>';
        return;
    }
    
    const customer = customers.find(c => c.id === customerId);
    const customerBills = bills.filter(bill => bill.customerId === customerId);
    const customerCollections = collections.filter(collection => collection.customerId === customerId);
    
    let html = `
        <h4>Customer Report - ${customer.shopName}</h4>
        <p><strong>Owner:</strong> ${customer.ownerName} | <strong>Phone:</strong> ${customer.phone} | <strong>Location:</strong> ${customer.location}</p>
        <p><strong>Current Balance:</strong> ${settings.currency}${customer.currentBalance.toFixed(2)}</p>
        
        <h5>Bill History</h5>
    `;
    
    if (customerBills.length === 0) {
        html += '<p>No bills found for this customer.</p>';
    } else {
        html += `
            <table class="table">
                <thead>
                    <tr>
                        <th>Bill No</th>
                        <th>Date</th>
                        <th>Total Amount</th>
                        <th>Paid Amount</th>
                        <th>Balance</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        customerBills.forEach(bill => {
            const statusBadge = bill.status === 'Paid' ? 
                '<span class="badge badge-success">Paid</span>' : 
                '<span class="badge badge-warning">Pending</span>';
            
            html += `
                <tr>
                    <td>${bill.id}</td>
                    <td>${bill.date}</td>
                    <td>${settings.currency}${bill.totalAmount.toFixed(2)}</td>
                    <td>${settings.currency}${bill.paidAmount.toFixed(2)}</td>
                    <td>${settings.currency}${bill.balance.toFixed(2)}</td>
                    <td>${statusBadge}</td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
    }
    
    html += `<h5>Collection History</h5>`;
    
    if (customerCollections.length === 0) {
        html += '<p>No collections found for this customer.</p>';
    } else {
        html += `
            <table class="table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Bill No</th>
                        <th>Amount</th>
                        <th>Collected By</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        customerCollections.forEach(collection => {
            html += `
                <tr>
                    <td>${collection.date}</td>
                    <td>${collection.billId}</td>
                    <td>${settings.currency}${collection.amount.toFixed(2)}</td>
                    <td>${collection.collectedBy}</td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
    }
    
    reportContent.innerHTML = html;
}

// Dashboard functions
function updateDashboardStats() {
    const totalCustomersEl = document.getElementById('totalCustomers');
    if (totalCustomersEl) {
        totalCustomersEl.textContent = customers.length;
    }
    
    const totalBillsEl = document.getElementById('totalBills');
    if (totalBillsEl) {
        totalBillsEl.textContent = bills.length;
    }
    
    const pendingAmountEl = document.getElementById('pendingAmount');
    if (pendingAmountEl) {
        const pendingAmount = bills.reduce((total, bill) => total + bill.balance, 0);
        pendingAmountEl.textContent = `${settings.currency}${pendingAmount.toFixed(2)}`;
    }
    
    const todayCollectionEl = document.getElementById('todayCollection');
    if (todayCollectionEl) {
        const today = new Date().toISOString().split('T')[0];
        const todayCollection = collections
            .filter(collection => collection.date === today)
            .reduce((total, collection) => total + collection.amount, 0);
        todayCollectionEl.textContent = `${settings.currency}${todayCollection.toFixed(2)}`;
    }
    
    const recentCollectionsTable = document.getElementById('recentCollections');
    if (recentCollectionsTable) {
        const recentCollections = collections
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);
        
        recentCollectionsTable.innerHTML = '';
        
        if (recentCollections.length === 0) {
            recentCollectionsTable.innerHTML = '<tr><td colspan="5" style="text-align: center;">No recent collections</td></tr>';
        } else {
            recentCollections.forEach(collection => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${collection.date}</td>
                    <td>${collection.customerName}</td>
                    <td>${collection.billId}</td>
                    <td>${settings.currency}${collection.amount.toFixed(2)}</td>
                    <td><span class="badge badge-success">Collected</span></td>
                `;
                recentCollectionsTable.appendChild(row);
            });
        }
    }
    
    const pendingBillsTable = document.getElementById('pendingBills');
    if (pendingBillsTable) {
        const pendingBillsList = bills
            .filter(bill => bill.status === 'Pending')
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 5);
        
        pendingBillsTable.innerHTML = '';
        
        if (pendingBillsList.length === 0) {
            pendingBillsTable.innerHTML = '<tr><td colspan="5" style="text-align: center;">No pending bills</td></tr>';
        } else {
            pendingBillsList.forEach(bill => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${bill.id}</td>
                    <td>${bill.customerName}</td>
                    <td>${settings.currency}${bill.totalAmount.toFixed(2)}</td>
                    <td>${settings.currency}${bill.paidAmount.toFixed(2)}</td>
                    <td>${settings.currency}${bill.balance.toFixed(2)}</td>
                `;
                pendingBillsTable.appendChild(row);
            });
        }
    }
}

// Settings
function loadSettings() {
    if (settings.businessName) {
        document.getElementById('businessName').value = settings.businessName;
    }
    if (settings.currency) {
        document.getElementById('currency').value = settings.currency;
    }
}

function saveSettings() {
    settings.businessName = document.getElementById('businessName').value;
    settings.currency = document.getElementById('currency').value;
    saveToLocalStorage('settings', settings);
    if (window.location.href.includes('dashboard.html')) {
        updateDashboardStats();
    }
    alert('Settings saved successfully!');
}

// Export Functions
function exportAllDataCSV() {
    const timestamp = new Date().toISOString().split('T')[0];
    
    let csvContent = "PROCOLLECT COMPLETE DATA EXPORT\n";
    csvContent += `Export Date: ${new Date().toLocaleString()}\n`;
    csvContent += `Business: ${settings.businessName}\n`;
    csvContent += `Total Customers: ${customers.length}\n`;
    csvContent += `Total Bills: ${bills.length}\n`;
    csvContent += `Total Collections: ${collections.length}\n`;
    csvContent += `Total Products: ${products.length}\n\n`;
    
    csvContent += "CUSTOMERS\n";
    csvContent += "ID,Shop Name,Owner Name,Phone,Location,Opening Balance,Current Balance,Created Date\n";
    customers.forEach(customer => {
        csvContent += `${customer.id},"${customer.shopName.replace(/"/g, '""')}","${customer.ownerName.replace(/"/g, '""')}",${customer.phone},"${customer.location.replace(/"/g, '""')}",${customer.openingBalance},${customer.currentBalance},${new Date(customer.createdAt).toLocaleDateString()}\n`;
    });
    
    csvContent += "\nBILLS\n";
    csvContent += "Bill No,Date,Customer,Items,Total Amount,Paid Amount,Balance,Status,Due Date,Notes\n";
    bills.forEach(bill => {
        csvContent += `${bill.id},${bill.date},"${bill.customerName.replace(/"/g, '""')}","${bill.items.replace(/"/g, '""')}",${bill.totalAmount},${bill.paidAmount},${bill.balance},${bill.status},${bill.dueDate || ''},"${(bill.notes || '').replace(/"/g, '""')}"\n`;
    });
    
    csvContent += "\nCOLLECTIONS\n";
    csvContent += "Date,Bill No,Customer,Amount,Collected By\n";
    collections.forEach(collection => {
        csvContent += `${collection.date},${collection.billId},"${collection.customerName.replace(/"/g, '""')}",${collection.amount},${collection.collectedBy}\n`;
    });
    
    csvContent += "\nPRODUCTS\n";
    csvContent += "Product ID,Name,Category,Price,Stock,Created Date\n";
    products.forEach(product => {
        csvContent += `${product.id},"${product.name.replace(/"/g, '""')}",${product.category},${product.price},${product.stock},${new Date(product.createdAt).toLocaleDateString()}\n`;
    });
    
    const filename = `ProCollect-Complete-Data-${timestamp}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    
    alert(`✅ Complete data exported successfully!\n\nFile: ${filename}\n\nThis file contains all your business data in CSV format.`);
}

function exportAllDataJSON() {
    const timestamp = new Date().toISOString().split('T')[0];
    const data = {
        businessName: settings.businessName,
        currency: settings.currency,
        customers: customers,
        bills: bills,
        collections: collections,
        products: products,
        exportedAt: new Date().toISOString(),
        totalRecords: {
            customers: customers.length,
            bills: bills.length,
            collections: collections.length,
            products: products.length
        }
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const filename = `ProCollect-Complete-Backup-${timestamp}.json`;
    
    downloadFile(dataStr, filename, 'application/json');
    alert(`✅ Complete backup exported as JSON!\n\nFile: ${filename}\n\nTotal records: ${customers.length + bills.length + collections.length + products.length}`);
}

function exportToExcel(csvContent, filename) {
    const excelContent = '\uFEFF' + csvContent;
    const excelFilename = filename.replace('.csv', '.xls');
    downloadFile(excelContent, excelFilename, 'application/vnd.ms-excel');
    return excelFilename;
}

function exportAllDataExcel() {
    const timestamp = new Date().toISOString().split('T')[0];
    
    let csvContent = "PROCOLLECT COMPLETE DATA EXPORT\n";
    csvContent += `Export Date: ${new Date().toLocaleString()}\n`;
    csvContent += `Business: ${settings.businessName}\n`;
    csvContent += `Total Customers: ${customers.length}\n`;
    csvContent += `Total Bills: ${bills.length}\n`;
    csvContent += `Total Collections: ${collections.length}\n`;
    csvContent += `Total Products: ${products.length}\n\n`;
    
    csvContent += "CUSTOMERS\n";
    csvContent += "ID,Shop Name,Owner Name,Phone,Location,Opening Balance,Current Balance,Created Date\n";
    customers.forEach(customer => {
        csvContent += `${customer.id},"${customer.shopName.replace(/"/g, '""')}","${customer.ownerName.replace(/"/g, '""')}",${customer.phone},"${customer.location.replace(/"/g, '""')}",${customer.openingBalance},${customer.currentBalance},${new Date(customer.createdAt).toLocaleDateString()}\n`;
    });
    
    csvContent += "\nBILLS\n";
    csvContent += "Bill No,Date,Customer,Items,Total Amount,Paid Amount,Balance,Status,Due Date,Notes\n";
    bills.forEach(bill => {
        csvContent += `${bill.id},${bill.date},"${bill.customerName.replace(/"/g, '""')}","${bill.items.replace(/"/g, '""')}",${bill.totalAmount},${bill.paidAmount},${bill.balance},${bill.status},${bill.dueDate || ''},"${(bill.notes || '').replace(/"/g, '""')}"\n`;
    });
    
    csvContent += "\nCOLLECTIONS\n";
    csvContent += "Date,Bill No,Customer,Amount,Collected By\n";
    collections.forEach(collection => {
        csvContent += `${collection.date},${collection.billId},"${collection.customerName.replace(/"/g, '""')}",${collection.amount},${collection.collectedBy}\n`;
    });
    
    csvContent += "\nPRODUCTS\n";
    csvContent += "Product ID,Name,Category,Price,Stock,Created Date\n";
    products.forEach(product => {
        csvContent += `${product.id},"${product.name.replace(/"/g, '""')}",${product.category},${product.price},${product.stock},${new Date(product.createdAt).toLocaleDateString()}\n`;
    });
    
    const filename = `ProCollect-Complete-Data-${timestamp}`;
    const excelFilename = exportToExcel(csvContent, filename);
    
    alert(`✅ Complete data exported to Excel!\n\nFile: ${excelFilename}\n\nThis file can be opened in Microsoft Excel.`);
}

function exportToPDF(htmlContent, filename) {
    const printWindow = window.open('', '_blank');
    const today = new Date().toLocaleDateString();
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${filename}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                .business-name { font-size: 24px; font-weight: bold; color: #2c3e50; }
                .report-title { font-size: 18px; margin: 10px 0; }
                .export-info { font-size: 12px; color: #666; margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin: 10px 0; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; font-weight: bold; }
                .section { margin: 20px 0; }
                .section-title { background-color: #34495e; color: white; padding: 10px; font-weight: bold; }
                .summary { background-color: #ecf0f1; padding: 15px; margin: 10px 0; border-radius: 5px; }
                .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #7f8c8d; }
                @media print {
                    body { margin: 0; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="business-name">${settings.businessName}</div>
                <div class="report-title">${filename}</div>
                <div class="export-info">Exported on: ${today}</div>
            </div>
            ${htmlContent}
            <div class="footer">
                Generated by ProCollect Billing System | ${today}
            </div>
            <div class="no-print" style="margin-top: 20px; text-align: center;">
                <button onclick="window.print()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Print PDF
                </button>
                <button onclick="window.close()" style="padding: 10px 20px; background: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">
                    Close
                </button>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
}

function exportAllDataPDF() {
    const timestamp = new Date().toISOString().split('T')[0];
    let htmlContent = '';
    
    htmlContent += `
        <div class="summary">
            <h3>Business Summary</h3>
            <p><strong>Total Customers:</strong> ${customers.length}</p>
            <p><strong>Total Bills:</strong> ${bills.length}</p>
            <p><strong>Total Collections:</strong> ${collections.length}</p>
            <p><strong>Total Products:</strong> ${products.length}</p>
            <p><strong>Pending Amount:</strong> ${settings.currency}${bills.reduce((sum, bill) => sum + bill.balance, 0).toFixed(2)}</p>
        </div>
    `;
    
    htmlContent += `<div class="section">
        <div class="section-title">CUSTOMERS (${customers.length})</div>
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Shop Name</th>
                    <th>Owner Name</th>
                    <th>Phone</th>
                    <th>Balance</th>
                </tr>
            </thead>
            <tbody>`;
    
    customers.forEach(customer => {
        htmlContent += `
            <tr>
                <td>${customer.id}</td>
                <td>${customer.shopName}</td>
                <td>${customer.ownerName}</td>
                <td>${customer.phone}</td>
                <td>${settings.currency}${customer.currentBalance.toFixed(2)}</td>
            </tr>
        `;
    });
    
    htmlContent += `</tbody></table></div>`;
    
    htmlContent += `<div class="section">
        <div class="section-title">BILLS (${bills.length})</div>
        <table>
            <thead>
                <tr>
                    <th>Bill No</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Total Amount</th>
                    <th>Balance</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>`;
    
    bills.forEach(bill => {
        htmlContent += `
            <tr>
                <td>${bill.id}</td>
                <td>${bill.date}</td>
                <td>${bill.customerName}</td>
                <td>${settings.currency}${bill.totalAmount.toFixed(2)}</td>
                <td>${settings.currency}${bill.balance.toFixed(2)}</td>
                <td>${bill.status}</td>
            </tr>
        `;
    });
    
    htmlContent += `</tbody></table></div>`;
    
    htmlContent += `<div class="section">
        <div class="section-title">RECENT COLLECTIONS (Last 10)</div>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Bill No</th>
                    <th>Amount</th>
                    <th>Collected By</th>
                </tr>
            </thead>
            <tbody>`;
    
    const recentCollections = collections.slice(-10);
    recentCollections.forEach(collection => {
        htmlContent += `
            <tr>
                <td>${collection.date}</td>
                <td>${collection.customerName}</td>
                <td>${collection.billId}</td>
                <td>${settings.currency}${collection.amount.toFixed(2)}</td>
                <td>${collection.collectedBy}</td>
            </tr>
        `;
    });
    
    htmlContent += `</tbody></table></div>`;
    
    const filename = `ProCollect-Complete-Report-${timestamp}`;
    exportToPDF(htmlContent, filename);
}

function exportAllCustomersCSV() {
    if (customers.length === 0) {
        alert('No customers data to export!');
        return;
    }
    
    const headers = ['Customer ID', 'Shop Name', 'Owner Name', 'Phone', 'Location', 'Opening Balance', 'Current Balance', 'Created Date'];
    const csvData = customers.map(customer => [
        customer.id,
        `"${customer.shopName.replace(/"/g, '""')}"`,
        `"${customer.ownerName.replace(/"/g, '""')}"`,
        customer.phone,
        `"${customer.location.replace(/"/g, '""')}"`,
        customer.openingBalance,
        customer.currentBalance,
        new Date(customer.createdAt).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const filename = `Customers-Export-${new Date().toISOString().split('T')[0]}.csv`;
    
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ Customers exported successfully!\n\nTotal customers: ${customers.length}`);
}

function exportAllCustomersExcel() {
    if (customers.length === 0) {
        alert('No customers data to export!');
        return;
    }
    
    const headers = ['Customer ID', 'Shop Name', 'Owner Name', 'Phone', 'Location', 'Opening Balance', 'Current Balance', 'Created Date'];
    const csvData = customers.map(customer => [
        customer.id,
        `"${customer.shopName.replace(/"/g, '""')}"`,
        `"${customer.ownerName.replace(/"/g, '""')}"`,
        customer.phone,
        `"${customer.location.replace(/"/g, '""')}"`,
        customer.openingBalance,
        customer.currentBalance,
        new Date(customer.createdAt).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const filename = `Customers-Export-${new Date().toISOString().split('T')[0]}`;
    const excelFilename = exportToExcel(csvContent, filename);
    
    alert(`✅ Customers exported to Excel!\n\nFile: ${excelFilename}\n\nTotal customers: ${customers.length}`);
}

function exportSingleCustomerCSV() {
    const customerId = document.getElementById('exportCustomerSelect').value;
    if (!customerId) {
        alert('Please select a customer to export!');
        return;
    }
    
    const customer = customers.find(c => c.id === customerId);
    if (!customer) {
        alert('Customer not found!');
        return;
    }
    
    const customerBills = bills.filter(bill => bill.customerId === customerId);
    const customerCollections = collections.filter(collection => collection.customerId === customerId);
    
    let csvContent = `CUSTOMER DETAILED REPORT\n`;
    csvContent += `Export Date,${new Date().toLocaleString()}\n`;
    csvContent += `Customer ID,${customer.id}\n`;
    csvContent += `Shop Name,${customer.shopName}\n`;
    csvContent += `Owner Name,${customer.ownerName}\n`;
    csvContent += `Phone,${customer.phone}\n`;
    csvContent += `Location,${customer.location}\n`;
    csvContent += `Current Balance,${customer.currentBalance}\n`;
    csvContent += `Created Date,${new Date(customer.createdAt).toLocaleDateString()}\n\n`;
    
    csvContent += `BILL HISTORY\n`;
    csvContent += `Bill No,Date,Items,Total Amount,Paid Amount,Balance,Status,Due Date\n`;
    customerBills.forEach(bill => {
        csvContent += `${bill.id},${bill.date},"${bill.items.replace(/"/g, '""')}",${bill.totalAmount},${bill.paidAmount},${bill.balance},${bill.status},${bill.dueDate || ''}\n`;
    });
    
    if (customerBills.length === 0) {
        csvContent += `No bills found\n`;
    }
    
    csvContent += `\nCOLLECTION HISTORY\n`;
    csvContent += `Date,Bill No,Amount,Collected By\n`;
    customerCollections.forEach(collection => {
        csvContent += `${collection.date},${collection.billId},${collection.amount},${collection.collectedBy}\n`;
    });
    
    if (customerCollections.length === 0) {
        csvContent += `No collections recorded\n`;
    }
    
    const totalBills = customerBills.length;
    const totalCollections = customerCollections.length;
    const totalCollected = customerCollections.reduce((sum, col) => sum + col.amount, 0);
    
    csvContent += `\nSUMMARY\n`;
    csvContent += `Total Bills,${totalBills}\n`;
    csvContent += `Total Collections,${totalCollections}\n`;
    csvContent += `Total Amount Collected,${totalCollected}\n`;
    csvContent += `Current Balance,${customer.currentBalance}\n`;
    
    const filename = `Customer-${customer.shopName.replace(/[^a-zA-Z0-9]/g, '_')}-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ Customer report exported!\n\nCustomer: ${customer.shopName}\nBills: ${totalBills}\nCollections: ${totalCollections}`);
}

function exportAllBillsCSV() {
    if (bills.length === 0) {
        alert('No bills data to export!');
        return;
    }
    
    const headers = ['Bill No', 'Date', 'Customer', 'Items', 'Total Amount', 'Paid Amount', 'Balance', 'Status', 'Due Date', 'Notes'];
    const csvData = bills.map(bill => [
        bill.id,
        bill.date,
        `"${bill.customerName.replace(/"/g, '""')}"`,
        `"${bill.items.replace(/"/g, '""')}"`,
        bill.totalAmount,
        bill.paidAmount,
        bill.balance,
        bill.status,
        bill.dueDate || '',
        `"${(bill.notes || '').replace(/"/g, '""')}"`
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const filename = `Bills-Export-${new Date().toISOString().split('T')[0]}.csv`;
    
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ All bills exported successfully!\n\nTotal bills: ${bills.length}`);
}

function exportAllBillsExcel() {
    if (bills.length === 0) {
        alert('No bills data to export!');
        return;
    }
    
    const headers = ['Bill No', 'Date', 'Customer', 'Items', 'Total Amount', 'Paid Amount', 'Balance', 'Status', 'Due Date', 'Notes'];
    const csvData = bills.map(bill => [
        bill.id,
        bill.date,
        `"${bill.customerName.replace(/"/g, '""')}"`,
        `"${bill.items.replace(/"/g, '""')}"`,
        bill.totalAmount,
        bill.paidAmount,
        bill.balance,
        bill.status,
        bill.dueDate || '',
        `"${(bill.notes || '').replace(/"/g, '""')}"`
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const filename = `Bills-Export-${new Date().toISOString().split('T')[0]}`;
    const excelFilename = exportToExcel(csvContent, filename);
    
    alert(`✅ All bills exported to Excel!\n\nFile: ${excelFilename}\n\nTotal bills: ${bills.length}`);
}

function exportPendingBillsCSV() {
    const pendingBills = bills.filter(bill => bill.status === 'Pending');
    
    if (pendingBills.length === 0) {
        alert('No pending bills to export!');
        return;
    }
    
    const headers = ['Bill No', 'Date', 'Customer', 'Items', 'Total Amount', 'Paid Amount', 'Balance', 'Due Date'];
    const csvData = pendingBills.map(bill => [
        bill.id,
        bill.date,
        `"${bill.customerName.replace(/"/g, '""')}"`,
        `"${bill.items.replace(/"/g, '""')}"`,
        bill.totalAmount,
        bill.paidAmount,
        bill.balance,
        bill.dueDate || ''
    ]);
    
    const totalPending = pendingBills.reduce((sum, bill) => sum + bill.balance, 0);
    
    let csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Total Pending Bills,${pendingBills.length}\n`;
    csvContent += `Total Pending Amount,${totalPending}\n`;
    
    const filename = `Pending-Bills-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ Pending bills exported!\n\nPending bills: ${pendingBills.length}\nTotal amount: ${settings.currency}${totalPending.toFixed(2)}`);
}

function exportSingleBillCSV() {
    const billId = document.getElementById('exportBillSelect').value;
    if (!billId) {
        alert('Please select a bill to export!');
        return;
    }
    
    const bill = bills.find(b => b.id === billId);
    if (!bill) {
        alert('Bill not found!');
        return;
    }
    
    const billCollections = collections.filter(collection => collection.billId === billId);
    
    let csvContent = `BILL DETAILED REPORT\n`;
    csvContent += `Export Date,${new Date().toLocaleString()}\n`;
    csvContent += `Bill No,${bill.id}\n`;
    csvContent += `Date,${bill.date}\n`;
    csvContent += `Customer,${bill.customerName}\n`;
    csvContent += `Total Amount,${bill.totalAmount}\n`;
    csvContent += `Paid Amount,${bill.paidAmount}\n`;
    csvContent += `Balance,${bill.balance}\n`;
    csvContent += `Status,${bill.status}\n`;
    csvContent += `Due Date,${bill.dueDate || 'Not specified'}\n\n`;
    
    csvContent += `ITEMS DESCRIPTION\n`;
    csvContent += `${bill.items}\n\n`;
    
    if (bill.notes) {
        csvContent += `NOTES\n`;
        csvContent += `${bill.notes}\n\n`;
    }
    
    csvContent += `PAYMENT HISTORY\n`;
    csvContent += `Date,Amount,Collected By\n`;
    billCollections.forEach(collection => {
        csvContent += `${collection.date},${collection.amount},${collection.collectedBy}\n`;
    });
    
    if (billCollections.length === 0) {
        csvContent += `No payments recorded\n`;
    }
    
    const totalPaid = billCollections.reduce((sum, col) => sum + col.amount, 0);
    csvContent += `\nSUMMARY\n`;
    csvContent += `Total Paid,${totalPaid}\n`;
    csvContent += `Remaining Balance,${bill.balance}\n`;
    csvContent += `Payment Progress,${((totalPaid / bill.totalAmount) * 100).toFixed(1)}%\n`;
    
    const filename = `Bill-${bill.id}-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ Bill report exported!\n\nBill: ${bill.id}\nCustomer: ${bill.customerName}`);
}

function exportAllCollectionsCSV() {
    if (collections.length === 0) {
        alert('No collections data to export!');
        return;
    }
    
    const headers = ['Date', 'Bill No', 'Customer', 'Amount', 'Collected By'];
    const csvData = collections.map(collection => [
        collection.date,
        collection.billId,
        `"${collection.customerName.replace(/"/g, '""')}"`,
        collection.amount,
        collection.collectedBy
    ]);
    
    const totalAmount = collections.reduce((sum, col) => sum + col.amount, 0);
    
    let csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Total Collections,${collections.length}\n`;
    csvContent += `Total Amount Collected,${totalAmount}\n`;
    
    const filename = `Collections-Export-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ All collections exported!\n\nTotal collections: ${collections.length}\nTotal amount: ${settings.currency}${totalAmount.toFixed(2)}`);
}

function exportAllCollectionsExcel() {
    if (collections.length === 0) {
        alert('No collections data to export!');
        return;
    }
    
    const headers = ['Date', 'Bill No', 'Customer', 'Amount', 'Collected By'];
    const csvData = collections.map(collection => [
        collection.date,
        collection.billId,
        `"${collection.customerName.replace(/"/g, '""')}"`,
        collection.amount,
        collection.collectedBy
    ]);
    
    const totalAmount = collections.reduce((sum, col) => sum + col.amount, 0);
    
    let csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Total Collections,${collections.length}\n`;
    csvContent += `Total Amount Collected,${totalAmount}\n`;
    
    const filename = `Collections-Export-${new Date().toISOString().split('T')[0]}`;
    const excelFilename = exportToExcel(csvContent, filename);
    
    alert(`✅ All collections exported to Excel!\n\nFile: ${excelFilename}\n\nTotal collections: ${collections.length}\nTotal amount: ${settings.currency}${totalAmount.toFixed(2)}`);
}

function exportCollectionsByDateRange() {
    const startDate = document.getElementById('exportStartDate').value;
    const endDate = document.getElementById('exportEndDate').value;
    
    if (!startDate || !endDate) {
        alert('Please select both start and end dates!');
        return;
    }
    
    const filteredCollections = collections.filter(collection => {
        return collection.date >= startDate && collection.date <= endDate;
    });
    
    if (filteredCollections.length === 0) {
        alert('No collections found in the selected date range!');
        return;
    }
    
    const headers = ['Date', 'Bill No', 'Customer', 'Amount', 'Collected By'];
    const csvData = filteredCollections.map(collection => [
        collection.date,
        collection.billId,
        `"${collection.customerName.replace(/"/g, '""')}"`,
        collection.amount,
        collection.collectedBy
    ]);
    
    const totalAmount = filteredCollections.reduce((sum, collection) => sum + collection.amount, 0);
    
    let csvContent = `COLLECTIONS FROM ${startDate} TO ${endDate}\n\n`;
    csvContent += [headers, ...csvData].map(row => row.join(',')).join('\n');
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Date Range,${startDate} to ${endDate}\n`;
    csvContent += `Total Collections,${filteredCollections.length}\n`;
    csvContent += `Total Amount,${totalAmount}\n`;
    csvContent += `Average Daily Collection,${(totalAmount / filteredCollections.length).toFixed(2)}\n`;
    
    const filename = `Collections-${startDate}-to-${endDate}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ Date range collections exported!\n\nPeriod: ${startDate} to ${endDate}\nCollections: ${filteredCollections.length}\nAmount: ${settings.currency}${totalAmount.toFixed(2)}`);
}

function exportAllProductsCSV() {
    if (products.length === 0) {
        alert('No products data to export!');
        return;
    }
    
    const headers = ['Product ID', 'Name', 'Category', 'Price', 'Stock', 'Created Date'];
    const csvData = products.map(product => [
        product.id,
        `"${product.name.replace(/"/g, '""')}"`,
        product.category,
        product.price,
        product.stock,
        new Date(product.createdAt).toLocaleDateString()
    ]);
    
    const totalValue = products.reduce((sum, product) => sum + (product.price * product.stock), 0);
    
    let csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Total Products,${products.length}\n`;
    csvContent += `Total Stock Value,${totalValue.toFixed(2)}\n`;
    
    const filename = `Products-Export-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ All products exported!\n\nTotal products: ${products.length}\nStock value: ${settings.currency}${totalValue.toFixed(2)}`);
}

function exportAllProductsExcel() {
    if (products.length === 0) {
        alert('No products data to export!');
        return;
    }
    
    const headers = ['Product ID', 'Name', 'Category', 'Price', 'Stock', 'Created Date'];
    const csvData = products.map(product => [
        product.id,
        `"${product.name.replace(/"/g, '""')}"`,
        product.category,
        product.price,
        product.stock,
        new Date(product.createdAt).toLocaleDateString()
    ]);
    
    const totalValue = products.reduce((sum, product) => sum + (product.price * product.stock), 0);
    
    let csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Total Products,${products.length}\n`;
    csvContent += `Total Stock Value,${totalValue.toFixed(2)}\n`;
    
    const filename = `Products-Export-${new Date().toISOString().split('T')[0]}`;
    const excelFilename = exportToExcel(csvContent, filename);
    
    alert(`✅ All products exported to Excel!\n\nFile: ${excelFilename}\n\nTotal products: ${products.length}\nStock value: ${settings.currency}${totalValue.toFixed(2)}`);
}

function exportLowStockProductsCSV() {
    const lowStockProducts = products.filter(product => product.stock <= 10);
    
    if (lowStockProducts.length === 0) {
        alert('No low stock products found!');
        return;
    }
    
    const headers = ['Product ID', 'Name', 'Category', 'Price', 'Stock', 'Status'];
    const csvData = lowStockProducts.map(product => [
        product.id,
        `"${product.name.replace(/"/g, '""')}"`,
        product.category,
        product.price,
        product.stock,
        product.stock === 0 ? 'OUT OF STOCK' : 'LOW STOCK'
    ]);
    
    const outOfStock = lowStockProducts.filter(p => p.stock === 0).length;
    const lowStock = lowStockProducts.filter(p => p.stock > 0 && p.stock <= 10).length;
    
    let csvContent = `LOW STOCK PRODUCTS REPORT\n\n`;
    csvContent += [headers, ...csvData].map(row => row.join(',')).join('\n');
    csvContent += `\n\nSUMMARY\n`;
    csvContent += `Total Low Stock Items,${lowStockProducts.length}\n`;
    csvContent += `Out of Stock,${outOfStock}\n`;
    csvContent += `Low Stock (1-10),${lowStock}\n`;
    
    const filename = `Low-Stock-Products-${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csvContent, filename, 'text/csv');
    alert(`✅ Low stock products exported!\n\nLow stock items: ${lowStockProducts.length}\nOut of stock: ${outOfStock}`);
}

function populateExportDropdowns() {
    const customerSelect = document.getElementById('exportCustomerSelect');
    if (customerSelect) {
        customerSelect.innerHTML = '<option value="">Select Customer to Export</option>';
        customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.id;
            option.textContent = `${customer.shopName} (${customer.ownerName}) - Balance: ${settings.currency}${customer.currentBalance.toFixed(2)}`;
            customerSelect.appendChild(option);
        });
    }
    
    const billSelect = document.getElementById('exportBillSelect');
    if (billSelect) {
        billSelect.innerHTML = '<option value="">Select Bill to Export</option>';
        bills.forEach(bill => {
            const option = document.createElement('option');
            option.value = bill.id;
            option.textContent = `${bill.id} - ${bill.customerName} - ${settings.currency}${bill.balance}`;
            billSelect.appendChild(option);
        });
    }
    
    const startDate = document.getElementById('exportStartDate');
    const endDate = document.getElementById('exportEndDate');
    if (startDate && endDate) {
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);
        
        startDate.value = thirtyDaysAgo.toISOString().split('T')[0];
        endDate.value = today.toISOString().split('T')[0];
    }
    
    updateExportStats();
}

function updateExportStats() {
    if (document.getElementById('statsCustomers')) {
        document.getElementById('statsCustomers').textContent = customers.length;
        document.getElementById('statsBills').textContent = bills.length;
        document.getElementById('statsCollections').textContent = collections.length;
        document.getElementById('statsProducts').textContent = products.length;
        
        const pendingAmount = bills.reduce((total, bill) => total + bill.balance, 0);
        document.getElementById('statsPendingAmount').textContent = `${settings.currency}${pendingAmount.toFixed(2)}`;
    }
}

function quickSaveToPC() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dataStr = JSON.stringify({
        businessName: settings.businessName,
        currency: settings.currency,
        customers: customers,
        bills: bills,
        collections: collections,
        products: products,
        quickSave: true,
        timestamp: new Date().toISOString(),
        summary: {
            totalCustomers: customers.length,
            totalBills: bills.length,
            totalCollections: collections.length,
            totalProducts: products.length,
            pendingAmount: bills.reduce((sum, bill) => sum + bill.balance, 0)
        }
    }, null, 2);
    
    const filename = `ProCollect-Quick-Save-${timestamp}.json`;
    downloadFile(dataStr, filename, 'application/json');
    
    alert(`🚀 Quick save completed!\n\nFile: ${filename}\n\nSaved to your Downloads folder.\n\nSummary:\n- Customers: ${customers.length}\n- Bills: ${bills.length}\n- Collections: ${collections.length}\n- Products: ${products.length}`);
}

function createManualBackup() {
    const timestamp = new Date().toISOString().split('T')[0];
    const data = {
        businessName: settings.businessName,
        currency: settings.currency,
        customers: customers,
        bills: bills,
        collections: collections,
        products: products,
        backupCreated: new Date().toISOString(),
        backupType: 'manual',
        description: 'Manual backup created by user',
        summary: {
            totalRecords: customers.length + bills.length + collections.length + products.length,
            totalCustomers: customers.length,
            totalBills: bills.length,
            totalCollections: collections.length,
            totalProducts: products.length,
            pendingAmount: bills.reduce((sum, bill) => sum + bill.balance, 0)
        }
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const filename = `ProCollect-Manual-Backup-${timestamp}.json`;
    
    downloadFile(dataStr, filename, 'application/json');
    
    alert(`✅ Manual backup created successfully!\n\nFile: ${filename}\n\nSummary:\n- Total records: ${data.summary.totalRecords}\n- Pending amount: ${settings.currency}${data.summary.pendingAmount.toFixed(2)}\n\nThis file is now saved to your PC and will never be deleted automatically.`);
}

// Utility functions
function generateId() {
    return 'ID' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function saveToLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function populateCustomerDropdowns() {
    const customerDropdowns = [
        'billCustomer',
        'collectionCustomer',
        'reportCustomer',
        'saleCustomer'
    ];
    
    customerDropdowns.forEach(dropdownId => {
        const dropdown = document.getElementById(dropdownId);
        if (dropdown) {
            while (dropdown.options.length > 1) {
                dropdown.remove(1);
            }
            
            customers.forEach(customer => {
                const option = document.createElement('option');
                option.value = customer.id;
                option.textContent = `${customer.shopName} (${customer.ownerName})`;
                dropdown.appendChild(option);
            });
        }
    });
}

function populateCustomerDropdown(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;
    
    while (dropdown.options.length > 1) {
        dropdown.remove(1);
    }
    
    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = `${customer.shopName} (${customer.ownerName})`;
        dropdown.appendChild(option);
    });
}

function populateProductDropdown(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;
    
    while (dropdown.options.length > 1) {
        dropdown.remove(1);
    }
    
    products.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.textContent = `${product.name} - ${settings.currency}${product.price.toFixed(2)}`;
        dropdown.appendChild(option);
    });
}

function downloadFile(content, filename, contentType) {
    try {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        return true;
    } catch (error) {
        console.error('Download error:', error);
        alert('Error downloading file. Please try again.');
        return false;
    }
}

// Setup file input for restore
document.addEventListener('DOMContentLoaded', function() {
    const restoreFileInput = document.getElementById('restoreFileInput');
    if (restoreFileInput) {
        restoreFileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    try {
                        const data = JSON.parse(event.target.result);
                        if (confirm('This will replace all current data. Are you sure you want to restore from backup?')) {
                            restoreDataFromBackup(data);
                        }
                    } catch (error) {
                        alert('Error: Invalid backup file format');
                    }
                };
                reader.readAsText(file);
            }
        });
    }
});

function restoreDataFromBackup(data) {
    try {
        if (data.customers) {
            customers = data.customers;
            saveToLocalStorage('customers', customers);
        }
        
        if (data.bills) {
            bills = data.bills;
            saveToLocalStorage('bills', bills);
        }
        
        if (data.collections) {
            collections = data.collections;
            saveToLocalStorage('collections', collections);
        }
        
        if (data.products) {
            products = data.products;
            saveToLocalStorage('products', products);
        }
        
        if (data.settings) {
            settings = data.settings;
            saveToLocalStorage('settings', settings);
        }
        
        alert('✅ Data restored successfully from backup!');
        location.reload();
    } catch (error) {
        alert('Error restoring data: ' + error.message);
    }
}

function clearAllData() {
    if (confirm('⚠️ ARE YOU SURE?\n\nThis will delete ALL your data permanently!')) {
        localStorage.clear();
        alert('All data cleared successfully!');
        location.reload();
    }
}