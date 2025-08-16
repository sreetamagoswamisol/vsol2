/* VSOL Business Manager Script
 * This script manages application state, data persistence via localStorage,
 * user interface interactions, and rendering of different sections of the app.
 */

// Namespace for all application data
const AppData = {
    customers: [],
    items: [],
    invoices: [],
    purchases: [],
    expenses: [],
    // New modules
    estimates: [], // used internally for quotes
    payments: [],
    // Additional modules inspired by Zoho Books
    salesOrders: [],
    purchaseOrders: [],
    creditNotes: [],
    documents: [],
    // Banking and recurring transactions
    bankAccounts: [],
    recurringInvoices: [],
    recurringBills: [],
    settings: {
        companyName: 'Vaibwork PVT LTD',
        companyPhone: '',
        companyAddress: '',
        invoicePrefix: 'VSOL',
        companyGstin: '',
        logo: '',
        signature: ''
    }
};

// Load data from localStorage or initialize defaults
function loadData() {
    try {
        const storedCustomers = localStorage.getItem('vsol_customers');
        const storedItems = localStorage.getItem('vsol_items');
        const storedInvoices = localStorage.getItem('vsol_invoices');
        const storedPurchases = localStorage.getItem('vsol_purchases');
        const storedExpenses = localStorage.getItem('vsol_expenses');
        const storedEstimates = localStorage.getItem('vsol_estimates');
        const storedPayments = localStorage.getItem('vsol_payments');
        const storedSalesOrders = localStorage.getItem('vsol_salesOrders');
        const storedPurchaseOrders = localStorage.getItem('vsol_purchaseOrders');
        const storedCreditNotes = localStorage.getItem('vsol_creditNotes');
        const storedDocuments = localStorage.getItem('vsol_documents');
        const storedBankAccounts = localStorage.getItem('vsol_bankAccounts');
        const storedRecurringInvoices = localStorage.getItem('vsol_recurringInvoices');
        const storedRecurringBills = localStorage.getItem('vsol_recurringBills');
        const storedSettings = localStorage.getItem('vsol_settings');

        AppData.customers = storedCustomers ? JSON.parse(storedCustomers) : [];
        AppData.items = storedItems ? JSON.parse(storedItems) : [];
        AppData.invoices = storedInvoices ? JSON.parse(storedInvoices) : [];
        AppData.purchases = storedPurchases ? JSON.parse(storedPurchases) : [];
        AppData.expenses = storedExpenses ? JSON.parse(storedExpenses) : [];
        AppData.estimates = storedEstimates ? JSON.parse(storedEstimates) : [];
        AppData.payments = storedPayments ? JSON.parse(storedPayments) : [];
        AppData.salesOrders = storedSalesOrders ? JSON.parse(storedSalesOrders) : [];
        AppData.purchaseOrders = storedPurchaseOrders ? JSON.parse(storedPurchaseOrders) : [];
        AppData.creditNotes = storedCreditNotes ? JSON.parse(storedCreditNotes) : [];
        AppData.documents = storedDocuments ? JSON.parse(storedDocuments) : [];
        AppData.bankAccounts = storedBankAccounts ? JSON.parse(storedBankAccounts) : [];
        AppData.recurringInvoices = storedRecurringInvoices ? JSON.parse(storedRecurringInvoices) : [];
        AppData.recurringBills = storedRecurringBills ? JSON.parse(storedRecurringBills) : [];
        if (storedSettings) {
            AppData.settings = Object.assign(AppData.settings, JSON.parse(storedSettings));
        }
    } catch (e) {
        console.error('Error loading data from localStorage', e);
        // If parsing fails, clear local storage to reset corrupted data
        localStorage.clear();
    }
}

// Save current data to localStorage
function saveData() {
    localStorage.setItem('vsol_customers', JSON.stringify(AppData.customers));
    localStorage.setItem('vsol_items', JSON.stringify(AppData.items));
    localStorage.setItem('vsol_invoices', JSON.stringify(AppData.invoices));
    localStorage.setItem('vsol_purchases', JSON.stringify(AppData.purchases));
    localStorage.setItem('vsol_expenses', JSON.stringify(AppData.expenses));
    localStorage.setItem('vsol_estimates', JSON.stringify(AppData.estimates));
    localStorage.setItem('vsol_payments', JSON.stringify(AppData.payments));
    // Save additional modules
    localStorage.setItem('vsol_salesOrders', JSON.stringify(AppData.salesOrders));
    localStorage.setItem('vsol_purchaseOrders', JSON.stringify(AppData.purchaseOrders));
    localStorage.setItem('vsol_creditNotes', JSON.stringify(AppData.creditNotes));
    localStorage.setItem('vsol_documents', JSON.stringify(AppData.documents));
    // Save banking and recurring modules
    localStorage.setItem('vsol_bankAccounts', JSON.stringify(AppData.bankAccounts));
    localStorage.setItem('vsol_recurringInvoices', JSON.stringify(AppData.recurringInvoices));
    localStorage.setItem('vsol_recurringBills', JSON.stringify(AppData.recurringBills));
    localStorage.setItem('vsol_settings', JSON.stringify(AppData.settings));
}

// Utility to generate unique numbers for invoices and purchases
function generateDocumentNumber(prefix, existing) {
    // Find maximum number used so far and increment
    let maxNumber = 0;
    existing.forEach(doc => {
        const numPart = parseInt(doc.number.replace(prefix, '')); // remove prefix
        if (!isNaN(numPart) && numPart > maxNumber) {
            maxNumber = numPart;
        }
    });
    const nextNumber = maxNumber + 1;
    return prefix + nextNumber.toString().padStart(3, '0');
}

// Application initialization
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initNavigation();
    renderAll();
    attachButtonHandlers();
    applySettingsToForm();
});

// Navigation handler
function initNavigation() {
    const navItems = document.querySelectorAll('#sidebar .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // remove active class from previously active item
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            // hide all sections
            document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active-section'));
            // show selected section
            const target = item.getAttribute('data-target');
            const sec = document.getElementById(target);
            if (sec) {
                sec.classList.add('active-section');
            }
        });
    });
}

// Render all sections
function renderAll() {
    renderDashboard();
    renderCustomers();
    renderItems();
    renderInvoices();
    renderPurchases();
    renderExpenses();
    renderQuotes();
    renderPayments();
    // reports and settings forms handled separately
    renderSalesOrders();
    renderPurchaseOrders();
    renderCreditNotes();
    renderDocuments();
    renderBanking();
    renderRecurringInvoices();
    renderRecurringBills();
}

// Calculate and render dashboard values
function renderDashboard() {
    // Cash in hand is computed as total payments received minus purchases and expenses
    const income = AppData.payments.reduce((sum, p) => sum + p.amount, 0);
    const purchaseTotal = AppData.purchases.reduce((sum, pur) => sum + pur.total, 0);
    const expensesTotal = AppData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    // cash is difference between payments received and outflows (purchases + expenses)
    const cash = income - purchaseTotal - expensesTotal;
    // Stock value is sum of price * quantity for all items
    const stockValue = AppData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    // Bank balance is sum of all account balances
    const bankBalance = AppData.bankAccounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
    document.getElementById('cash-value').textContent = '₹' + cash.toFixed(2);
    document.getElementById('stock-value').textContent = '₹' + stockValue.toFixed(2);
    document.getElementById('bank-balance').textContent = '₹' + bankBalance.toFixed(2);
}

// Render Customers table
function renderCustomers() {
    const tbody = document.querySelector('#customer-table tbody');
    tbody.innerHTML = '';
    AppData.customers.forEach((customer, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${customer.name}</td>
            <td>${customer.phone || ''}</td>
            <td>${customer.email || ''}</td>
            <td>${customer.gst || ''}</td>
            <td>${customer.address || ''}</td>
            <td>
                <button class="small-btn" data-action="edit" data-index="${index}">Edit</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    // attach events for edit/delete
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'edit') {
                showAddCustomerForm(AppData.customers[idx], idx);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this customer?')) {
                    AppData.customers.splice(idx, 1);
                    saveData();
                    renderCustomers();
                }
            }
        });
    });
}

// Render Items table
function renderItems() {
    const tbody = document.querySelector('#item-table tbody');
    tbody.innerHTML = '';
    AppData.items.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${item.name}</td>
            <td>${item.sku || ''}</td>
            <td>${item.price.toFixed(2)}</td>
            <td>${item.quantity}</td>
            <td>
                <button class="small-btn" data-action="edit" data-index="${index}">Edit</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'edit') {
                showAddItemForm(AppData.items[idx], idx);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this item?')) {
                    AppData.items.splice(idx, 1);
                    saveData();
                    renderItems();
                }
            }
        });
    });
}

// Render Invoices table
function renderInvoices() {
    const tbody = document.querySelector('#invoice-table tbody');
    tbody.innerHTML = '';
    AppData.invoices.forEach((inv, index) => {
        const tr = document.createElement('tr');
        const paid = inv.paidAmount || 0;
        const due = inv.total - paid;
        let totalDisplay = inv.total.toFixed(2);
        if (due > 0) {
            totalDisplay += ` (Due: ₹${due.toFixed(2)})`;
        } else if (paid > 0) {
            totalDisplay += ' (Paid)';
        }
        tr.innerHTML = `<td>${inv.number}</td>
            <td>${inv.date}</td>
            <td>${inv.customerName}</td>
            <td>${totalDisplay}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showInvoiceDetails(AppData.invoices[idx]);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this invoice?')) {
                    AppData.invoices.splice(idx, 1);
                    saveData();
                    renderInvoices();
                    renderDashboard();
                }
            }
        });
    });
}

// Render Purchase table
function renderPurchases() {
    const tbody = document.querySelector('#purchase-table tbody');
    tbody.innerHTML = '';
    AppData.purchases.forEach((pur, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${pur.number}</td>
            <td>${pur.date}</td>
            <td>${pur.supplierName}</td>
            <td>${pur.total.toFixed(2)}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showPurchaseDetails(AppData.purchases[idx]);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this purchase?')) {
                    AppData.purchases.splice(idx, 1);
                    saveData();
                    renderPurchases();
                    renderDashboard();
                }
            }
        });
    });
}

// Render Expenses table
function renderExpenses() {
    const tbody = document.querySelector('#expense-table tbody');
    tbody.innerHTML = '';
    AppData.expenses.forEach((exp, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${exp.date}</td>
            <td>${exp.category}</td>
            <td>${exp.description || ''}</td>
            <td>${exp.amount.toFixed(2)}</td>
            <td>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            if (confirm('Are you sure you want to delete this expense?')) {
                AppData.expenses.splice(idx, 1);
                saveData();
                renderExpenses();
                renderDashboard();
            }
        });
    });
}

// Render quotes table (formerly estimates)
function renderQuotes() {
    const tbody = document.querySelector('#quote-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.estimates.forEach((est, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${est.number}</td>
            <td>${est.date}</td>
            <td>${est.customerName}</td>
            <td>${est.total.toFixed(2)}</td>
            <td>${est.status || 'Draft'}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="convert" data-index="${index}">Convert</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    // Attach action handlers
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            const est = AppData.estimates[idx];
            if (action === 'view') {
                showEstimateDetails(est);
            } else if (action === 'convert') {
                convertEstimateToInvoice(idx);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this quote?')) {
                    AppData.estimates.splice(idx, 1);
                    saveData();
                    renderQuotes();
                }
            }
        });
    });
}

// Render payments table
function renderPayments() {
    const tbody = document.querySelector('#payment-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.payments.forEach((pmt, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${pmt.date}</td>
            <td>${pmt.invoiceNumber}</td>
            <td>${pmt.customerName}</td>
            <td>${pmt.amount.toFixed(2)}</td>
            <td>${pmt.mode || ''}</td>
            <td><button class="small-btn" data-action="delete" data-index="${index}">Delete</button></td>`;
        tbody.appendChild(tr);
    });
    // Action handler for delete
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            if (confirm('Are you sure you want to delete this payment?')) {
                const payment = AppData.payments[idx];
                // Deduct from invoice paid amount
                const inv = AppData.invoices.find(inv => inv.number === payment.invoiceNumber);
                if (inv) {
                    inv.paidAmount = (inv.paidAmount || 0) - payment.amount;
                    if (inv.paidAmount < 0) inv.paidAmount = 0;
                }
                AppData.payments.splice(idx, 1);
                saveData();
                renderPayments();
                renderInvoices();
                renderDashboard();
            }
        });
    });
}

// Apply settings values to the settings form
function applySettingsToForm() {
    document.getElementById('company-name').value = AppData.settings.companyName || '';
    document.getElementById('company-phone').value = AppData.settings.companyPhone || '';
    document.getElementById('company-address').value = AppData.settings.companyAddress || '';
    document.getElementById('invoice-prefix').value = AppData.settings.invoicePrefix || 'VSOL';
    // New fields: GSTIN, logo and signature
    const gstField = document.getElementById('company-gstin');
    if (gstField) gstField.value = AppData.settings.companyGstin || '';
    // Logo preview
    const logoPreview = document.getElementById('logo-preview-container');
    if (logoPreview) {
        logoPreview.innerHTML = '';
        if (AppData.settings.logo) {
            const img = document.createElement('img');
            img.src = AppData.settings.logo;
            img.style.maxHeight = '60px';
            logoPreview.appendChild(img);
        }
    }
    // Signature preview
    const signaturePreview = document.getElementById('signature-preview-container');
    if (signaturePreview) {
        signaturePreview.innerHTML = '';
        if (AppData.settings.signature) {
            const img = document.createElement('img');
            img.src = AppData.settings.signature;
            img.style.maxHeight = '60px';
            signaturePreview.appendChild(img);
        }
    }
}

// Save settings from the form
function saveSettings(event) {
    event.preventDefault();
    AppData.settings.companyName = document.getElementById('company-name').value.trim();
    AppData.settings.companyPhone = document.getElementById('company-phone').value.trim();
    AppData.settings.companyAddress = document.getElementById('company-address').value.trim();
    AppData.settings.invoicePrefix = document.getElementById('invoice-prefix').value.trim() || 'VSOL';
    // Save company GSTIN if present
    const gstInput = document.getElementById('company-gstin');
    if (gstInput) {
        AppData.settings.companyGstin = gstInput.value.trim();
    }
    saveData();
    alert('Settings saved successfully!');
}

// Attach global button handlers
function attachButtonHandlers() {
    document.getElementById('add-customer-btn').addEventListener('click', () => showAddCustomerForm());
    document.getElementById('add-item-btn').addEventListener('click', () => showAddItemForm());
    document.getElementById('add-invoice-btn').addEventListener('click', () => showAddInvoiceForm());
    document.getElementById('add-purchase-btn').addEventListener('click', () => showAddPurchaseForm());
    document.getElementById('add-expense-btn').addEventListener('click', () => showAddExpenseForm());
    document.getElementById('settings-form').addEventListener('submit', saveSettings);
    // Attach upload handlers for logo and signature
    const logoInput = document.getElementById('company-logo');
    if (logoInput) logoInput.addEventListener('change', handleLogoUpload);
    const signatureInput = document.getElementById('company-signature');
    if (signatureInput) signatureInput.addEventListener('change', handleSignatureUpload);
    // Report links
    document.querySelectorAll('.report-link').forEach(link => {
        link.addEventListener('click', () => {
            const type = link.getAttribute('data-report');
            renderReport(type);
        });
    });

    // Buttons for new modules
    // Quote creation (previously estimates)
    const addQuoteBtn = document.getElementById('add-quote-btn');
    if (addQuoteBtn) addQuoteBtn.addEventListener('click', () => showAddQuoteForm());
    const addPaymentBtn = document.getElementById('add-payment-btn');
    if (addPaymentBtn) addPaymentBtn.addEventListener('click', () => showAddPaymentForm());

    // Buttons for extended modules
    const addSalesOrderBtn = document.getElementById('add-sales-order-btn');
    if (addSalesOrderBtn) addSalesOrderBtn.addEventListener('click', () => showAddSalesOrderForm());
    const addPurchaseOrderBtn = document.getElementById('add-purchase-order-btn');
    if (addPurchaseOrderBtn) addPurchaseOrderBtn.addEventListener('click', () => showAddPurchaseOrderForm());
    const addCreditNoteBtn = document.getElementById('add-credit-note-btn');
    if (addCreditNoteBtn) addCreditNoteBtn.addEventListener('click', () => showAddCreditNoteForm());
    const addDocumentBtn = document.getElementById('add-document-btn');
    if (addDocumentBtn) addDocumentBtn.addEventListener('click', () => showAddDocumentForm());

    // Banking and recurring transaction buttons
    const addBankAccountBtn = document.getElementById('add-bank-account-btn');
    if (addBankAccountBtn) addBankAccountBtn.addEventListener('click', () => showAddBankAccountForm());
    const addRecurringInvoiceBtn = document.getElementById('add-recurring-invoice-btn');
    if (addRecurringInvoiceBtn) addRecurringInvoiceBtn.addEventListener('click', () => showAddRecurringInvoiceForm());
    const addRecurringBillBtn = document.getElementById('add-recurring-bill-btn');
    if (addRecurringBillBtn) addRecurringBillBtn.addEventListener('click', () => showAddRecurringBillForm());
}

// Generic function to open modal with provided HTML content
function openModal(htmlContent) {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('modal-content');
    modal.innerHTML = htmlContent;
    overlay.classList.remove('hidden');
    // Close button event if exists
    const closeBtn = modal.querySelector('.close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    // Clicking outside modal closes it
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    }, { once: true });
}

function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.getElementById('modal-content').innerHTML = '';
}

// Handle company logo upload
function handleLogoUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        AppData.settings.logo = e.target.result;
        // Show preview
        const preview = document.getElementById('logo-preview-container');
        if (preview) {
            preview.innerHTML = '';
            const img = document.createElement('img');
            img.src = AppData.settings.logo;
            img.style.maxHeight = '60px';
            preview.appendChild(img);
        }
        saveData();
    };
    reader.readAsDataURL(file);
}

// Handle signature upload
function handleSignatureUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        AppData.settings.signature = e.target.result;
        // Show preview
        const preview = document.getElementById('signature-preview-container');
        if (preview) {
            preview.innerHTML = '';
            const img = document.createElement('img');
            img.src = AppData.settings.signature;
            img.style.maxHeight = '60px';
            preview.appendChild(img);
        }
        saveData();
    };
    reader.readAsDataURL(file);
}

// Show form to add/edit customer
function showAddCustomerForm(customer = null, index = null) {
    const isEdit = customer !== null;
    const formHTML = `
        <h3>${isEdit ? 'Edit Customer' : 'Add Customer'}</h3>
        <form id="customer-form">
            <label for="customer-name">Name</label>
            <input type="text" id="customer-name" value="${customer ? customer.name : ''}" required>
            <label for="customer-phone">Phone</label>
            <input type="text" id="customer-phone" value="${customer ? (customer.phone || '') : ''}">
            <label for="customer-email">Email</label>
            <input type="email" id="customer-email" value="${customer ? (customer.email || '') : ''}">
            <label for="customer-gst">GSTIN</label>
            <input type="text" id="customer-gst" value="${customer ? (customer.gst || '') : ''}" placeholder="Enter GST number">
            <label for="customer-address">Address</label>
            <textarea id="customer-address">${customer ? (customer.address || '') : ''}</textarea>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">${isEdit ? 'Update' : 'Add'}</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('customer-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newCustomer = {
            name: document.getElementById('customer-name').value.trim(),
            phone: document.getElementById('customer-phone').value.trim(),
            email: document.getElementById('customer-email').value.trim(),
            gst: document.getElementById('customer-gst').value.trim(),
            address: document.getElementById('customer-address').value.trim()
        };
        if (isEdit) {
            AppData.customers[index] = newCustomer;
        } else {
            AppData.customers.push(newCustomer);
        }
        saveData();
        renderCustomers();
        closeModal();
    });
}

// Show form to add/edit item
function showAddItemForm(item = null, index = null) {
    const isEdit = item !== null;
    const formHTML = `
        <h3>${isEdit ? 'Edit Item' : 'Add Item'}</h3>
        <form id="item-form">
            <label for="item-name">Name</label>
            <input type="text" id="item-name" value="${item ? item.name : ''}" required>
            <label for="item-sku">SKU</label>
            <input type="text" id="item-sku" value="${item ? (item.sku || '') : ''}">
            <label for="item-price">Price (₹)</label>
            <input type="number" id="item-price" min="0" step="0.01" value="${item ? item.price : 0}" required>
            <label for="item-quantity">Quantity</label>
            <input type="number" id="item-quantity" min="0" step="1" value="${item ? item.quantity : 0}" required>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">${isEdit ? 'Update' : 'Add'}</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('item-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newItem = {
            name: document.getElementById('item-name').value.trim(),
            sku: document.getElementById('item-sku').value.trim(),
            price: parseFloat(document.getElementById('item-price').value),
            quantity: parseInt(document.getElementById('item-quantity').value)
        };
        if (isEdit) {
            AppData.items[index] = newItem;
        } else {
            AppData.items.push(newItem);
        }
        saveData();
        renderItems();
        renderDashboard();
        closeModal();
    });
}

// Show form to add expense
function showAddExpenseForm() {
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Record Expense</h3>
        <form id="expense-form">
            <label for="expense-date">Date</label>
            <input type="date" id="expense-date" value="${today}" required>
            <label for="expense-category">Category</label>
            <input type="text" id="expense-category" required>
            <label for="expense-description">Description</label>
            <input type="text" id="expense-description">
            <label for="expense-amount">Amount (₹)</label>
            <input type="number" id="expense-amount" min="0" step="0.01" required>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Add</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('expense-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const expense = {
            date: document.getElementById('expense-date').value,
            category: document.getElementById('expense-category').value.trim(),
            description: document.getElementById('expense-description').value.trim(),
            amount: parseFloat(document.getElementById('expense-amount').value)
        };
        AppData.expenses.push(expense);
        saveData();
        renderExpenses();
        renderDashboard();
        closeModal();
    });
}

// Show form to create invoice (sales)
function showAddInvoiceForm() {
    // Only allow creation if there is at least one customer and one item
    if (AppData.customers.length === 0 || AppData.items.length === 0) {
        alert('Please add at least one customer and one item before creating an invoice.');
        return;
    }
    // Build options for customers and items
    let customerOptions = AppData.customers.map((c, idx) => `<option value="${idx}">${c.name}</option>`).join('');
    let itemOptions = AppData.items.map((item, idx) => `<option value="${idx}">${item.name} (Stock: ${item.quantity})</option>`).join('');
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Create Sales Invoice</h3>
        <form id="invoice-form">
            <label for="invoice-customer">Customer</label>
            <select id="invoice-customer" required>
                ${customerOptions}
            </select>
            <label for="invoice-date">Date</label>
            <input type="date" id="invoice-date" value="${today}" required>
            <h4>Items</h4>
            <div id="invoice-items-container"></div>
            <button type="button" id="add-invoice-item" class="primary-btn">Add Item</button>
            <label for="invoice-gst-rate" style="margin-top:1rem; display:block;">GST Rate (%)</label>
            <select id="invoice-gst-rate" style="width:100px;">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
            </select>
            <div id="invoice-summary" style="margin-top:1rem;">
                <p><strong>Subtotal:</strong> ₹<span id="invoice-subtotal">0.00</span></p>
                <p><strong>GST Amount:</strong> ₹<span id="invoice-gst-amount">0.00</span></p>
                <p style="font-weight:bold;">Grand Total: ₹<span id="invoice-grand-total">0.00</span></p>
            </div>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save Invoice</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    const itemsContainer = document.getElementById('invoice-items-container');
    const subtotalSpan = document.getElementById('invoice-subtotal');
    const gstAmountSpan = document.getElementById('invoice-gst-amount');
    const grandTotalSpan = document.getElementById('invoice-grand-total');

    // Add first item row by default
    addInvoiceItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);

    document.getElementById('add-invoice-item').addEventListener('click', () => {
        addInvoiceItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    });

    // Update totals when GST rate changes
    document.getElementById('invoice-gst-rate').addEventListener('change', () => {
        updateInvoiceTotal(itemsContainer, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('invoice-gst-rate'));
    });

    document.getElementById('invoice-form').addEventListener('submit', (e) => {
        e.preventDefault();
        // Collect item selections and quantities
        const customerIndex = parseInt(document.getElementById('invoice-customer').value);
        const date = document.getElementById('invoice-date').value;
        const itemRows = itemsContainer.querySelectorAll('.invoice-item-row');
        let invoiceItems = [];
        let subtotal = 0;
        for (const row of itemRows) {
            const itemSelect = row.querySelector('.item-select');
            const qtyInput = row.querySelector('.item-qty');
            const itemIdx = parseInt(itemSelect.value);
            const qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty <= 0) continue;
            const item = AppData.items[itemIdx];
            // Check if enough stock
            if (qty > item.quantity) {
                alert(`Not enough stock for ${item.name}. Available: ${item.quantity}`);
                return;
            }
            const lineTotal = item.price * qty;
            invoiceItems.push({ itemIndex: itemIdx, quantity: qty, rate: item.price, total: lineTotal, name: item.name });
            subtotal += lineTotal;
        }
        if (invoiceItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        // Determine GST rate and compute gst amount and grand total
        const gstRateEl = document.getElementById('invoice-gst-rate');
        const gstRate = parseFloat(gstRateEl.value);
        const gstAmount = subtotal * (gstRate / 100);
        const grandTotal = subtotal + gstAmount;
        // Generate invoice number
        const prefix = AppData.settings.invoicePrefix || 'VSOL';
        const newNumber = generateDocumentNumber(prefix, AppData.invoices);
        // Reduce stock quantities
        invoiceItems.forEach(item => {
            AppData.items[item.itemIndex].quantity -= item.quantity;
        });
        // Create invoice object
        const invoice = {
            number: newNumber,
            date: date,
            customerName: AppData.customers[customerIndex].name,
            customerIndex: customerIndex,
            items: invoiceItems,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: grandTotal,
            paidAmount: 0
        };
        AppData.invoices.push(invoice);
        saveData();
        renderInvoices();
        renderItems();
        renderDashboard();
        closeModal();
        alert('Invoice created successfully!');
    });
}

// Utility to add an item row to invoice form
function addInvoiceItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, grandTotalSpan) {
    const row = document.createElement('div');
    row.classList.add('invoice-item-row');
    row.style.display = 'flex';
    row.style.gap = '0.5rem';
    row.style.marginTop = '0.5rem';
    row.innerHTML = `
        <select class="item-select" style="flex:2;">${optionsHTML}</select>
        <input type="number" class="item-qty" style="flex:1;" min="1" value="1">
        <span class="item-subtotal" style="flex:1; align-self:center;">₹0.00</span>
        <button type="button" class="remove-item-btn" style="flex:0; background-color:#ccc; border:none; border-radius:4px; padding:0 0.5rem; cursor:pointer;">x</button>
    `;
    container.appendChild(row);
    const updateSubtotal = () => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        const price = AppData.items[idx].price;
        const subtotal = price * qty;
        row.querySelector('.item-subtotal').textContent = '₹' + subtotal.toFixed(2);
        updateInvoiceTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('invoice-gst-rate'));
    };
    row.querySelector('.item-select').addEventListener('change', updateSubtotal);
    row.querySelector('.item-qty').addEventListener('input', updateSubtotal);
    row.querySelector('.remove-item-btn').addEventListener('click', () => {
        row.remove();
        updateInvoiceTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('invoice-gst-rate'));
    });
    updateSubtotal();
}

function updateInvoiceTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, gstRateEl) {
    let subtotal = 0;
    container.querySelectorAll('.invoice-item-row').forEach(row => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        if (!isNaN(qty) && qty > 0) {
            subtotal += AppData.items[idx].price * qty;
        }
    });
    const gstRate = gstRateEl ? parseFloat(gstRateEl.value) : 0;
    const gstAmount = subtotal * (gstRate / 100);
    const grandTotal = subtotal + gstAmount;
    if (subtotalSpan) subtotalSpan.textContent = subtotal.toFixed(2);
    if (gstAmountSpan) gstAmountSpan.textContent = gstAmount.toFixed(2);
    if (grandTotalSpan) grandTotalSpan.textContent = grandTotal.toFixed(2);
}

// Show form to record purchase (similar to invoice but increases stock)
function showAddPurchaseForm() {
    if (AppData.items.length === 0) {
        alert('Please add at least one item before recording a purchase.');
        return;
    }
    // For simplicity, suppliers are just strings entered manually
    let itemOptions = AppData.items.map((item, idx) => `<option value="${idx}">${item.name} (Stock: ${item.quantity})</option>`).join('');
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Record Purchase</h3>
        <form id="purchase-form">
            <label for="purchase-supplier">Supplier Name</label>
            <input type="text" id="purchase-supplier" required>
            <label for="purchase-date">Date</label>
            <input type="date" id="purchase-date" value="${today}" required>
            <h4>Items</h4>
            <div id="purchase-items-container"></div>
            <button type="button" id="add-purchase-item" class="primary-btn">Add Item</button>
            <label for="purchase-gst-rate" style="margin-top:1rem; display:block;">GST Rate (%)</label>
            <select id="purchase-gst-rate" style="width:100px;">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
            </select>
            <div id="purchase-summary" style="margin-top:1rem;">
                <p><strong>Subtotal:</strong> ₹<span id="purchase-subtotal">0.00</span></p>
                <p><strong>GST Amount:</strong> ₹<span id="purchase-gst-amount">0.00</span></p>
                <p style="font-weight:bold;">Grand Total: ₹<span id="purchase-grand-total">0.00</span></p>
            </div>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save Purchase</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    const itemsContainer = document.getElementById('purchase-items-container');
    const subtotalSpan = document.getElementById('purchase-subtotal');
    const gstAmountSpan = document.getElementById('purchase-gst-amount');
    const grandTotalSpan = document.getElementById('purchase-grand-total');

    // Add first item row by default
    addPurchaseItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);

    document.getElementById('add-purchase-item').addEventListener('click', () => {
        addPurchaseItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    });

    // Update totals when GST rate changes
    document.getElementById('purchase-gst-rate').addEventListener('change', () => {
        updatePurchaseTotal(itemsContainer, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('purchase-gst-rate'));
    });

    document.getElementById('purchase-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const supplierName = document.getElementById('purchase-supplier').value.trim();
        const date = document.getElementById('purchase-date').value;
        const itemRows = itemsContainer.querySelectorAll('.purchase-item-row');
        let purchaseItems = [];
        let subtotal = 0;
        for (const row of itemRows) {
            const itemSelect = row.querySelector('.item-select');
            const qtyInput = row.querySelector('.item-qty');
            const itemIdx = parseInt(itemSelect.value);
            const qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty <= 0) continue;
            const item = AppData.items[itemIdx];
            const lineTotal = item.price * qty;
            purchaseItems.push({ itemIndex: itemIdx, quantity: qty, rate: item.price, total: lineTotal, name: item.name });
            subtotal += lineTotal;
        }
        if (purchaseItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        // GST calculations
        const gstRateEl = document.getElementById('purchase-gst-rate');
        const gstRate = parseFloat(gstRateEl.value);
        const gstAmount = subtotal * (gstRate / 100);
        const grandTotal = subtotal + gstAmount;
        // Generate purchase number
        const prefix = 'PUR';
        const newNumber = generateDocumentNumber(prefix, AppData.purchases);
        // Increase stock quantities
        purchaseItems.forEach(item => {
            AppData.items[item.itemIndex].quantity += item.quantity;
        });
        // Create purchase object
        const purchase = {
            number: newNumber,
            date: date,
            supplierName: supplierName,
            items: purchaseItems,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: grandTotal
        };
        AppData.purchases.push(purchase);
        saveData();
        renderPurchases();
        renderItems();
        renderDashboard();
        closeModal();
        alert('Purchase recorded successfully!');
    });
}

// Show form to create an estimate (similar to invoice but does not affect stock)
function showAddEstimateForm() {
    if (AppData.customers.length === 0 || AppData.items.length === 0) {
        alert('Please add at least one customer and one item before creating an estimate.');
        return;
    }
    let customerOptions = AppData.customers.map((c, idx) => `<option value="${idx}">${c.name}</option>`).join('');
    let itemOptions = AppData.items.map((item, idx) => `<option value="${idx}">${item.name} (Price: ₹${item.price})</option>`).join('');
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Create Quote</h3>
        <form id="estimate-form">
            <label for="estimate-customer">Customer</label>
            <select id="estimate-customer" required>
                ${customerOptions}
            </select>
            <label for="estimate-date">Date</label>
            <input type="date" id="estimate-date" value="${today}" required>
            <h4>Items</h4>
            <div id="estimate-items-container"></div>
            <button type="button" id="add-estimate-item" class="primary-btn">Add Item</button>
            <label for="estimate-gst-rate" style="margin-top:1rem; display:block;">GST Rate (%)</label>
            <select id="estimate-gst-rate" style="width:100px;">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
            </select>
            <div id="estimate-summary" style="margin-top:1rem;">
                <p><strong>Subtotal:</strong> ₹<span id="estimate-subtotal">0.00</span></p>
                <p><strong>GST Amount:</strong> ₹<span id="estimate-gst-amount">0.00</span></p>
                <p style="font-weight:bold;">Grand Total: ₹<span id="estimate-grand-total">0.00</span></p>
            </div>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save Quote</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    const itemsContainer = document.getElementById('estimate-items-container');
    const subtotalSpan = document.getElementById('estimate-subtotal');
    const gstAmountSpan = document.getElementById('estimate-gst-amount');
    const grandTotalSpan = document.getElementById('estimate-grand-total');
    // Add first item row
    addEstimateItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    document.getElementById('add-estimate-item').addEventListener('click', () => {
        addEstimateItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    });
    // Update totals when GST changes
    document.getElementById('estimate-gst-rate').addEventListener('change', () => {
        updateInvoiceTotal(itemsContainer, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('estimate-gst-rate'));
    });
    document.getElementById('estimate-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const customerIndex = parseInt(document.getElementById('estimate-customer').value);
        const date = document.getElementById('estimate-date').value;
        const itemRows = itemsContainer.querySelectorAll('.invoice-item-row');
        let estimateItems = [];
        let subtotal = 0;
        for (const row of itemRows) {
            const itemSelect = row.querySelector('.item-select');
            const qtyInput = row.querySelector('.item-qty');
            const itemIdx = parseInt(itemSelect.value);
            const qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty <= 0) continue;
            const item = AppData.items[itemIdx];
            const lineTotal = item.price * qty;
            estimateItems.push({ itemIndex: itemIdx, quantity: qty, rate: item.price, total: lineTotal, name: item.name });
            subtotal += lineTotal;
        }
        if (estimateItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        const gstRateEl = document.getElementById('estimate-gst-rate');
        const gstRate = parseFloat(gstRateEl.value);
        const gstAmount = subtotal * (gstRate / 100);
        const grandTotal = subtotal + gstAmount;
        const estNumber = generateDocumentNumber('QUO', AppData.estimates);
        const estimate = {
            number: estNumber,
            date: date,
            customerName: AppData.customers[customerIndex].name,
            customerIndex: customerIndex,
            items: estimateItems,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: grandTotal,
            status: 'Draft'
        };
        AppData.estimates.push(estimate);
        saveData();
        renderQuotes();
        closeModal();
        alert('Quote created successfully!');
    });
}

// Add item row for estimate using invoice helper
function addEstimateItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, grandTotalSpan) {
    // Reuse invoice item row structure
    addInvoiceItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, grandTotalSpan);
}

// Wrapper functions for quotes (estimates renamed on UI)
function showAddQuoteForm(quote, index) {
    showAddEstimateForm(quote, index);
}

function showQuoteDetails(quote) {
    showEstimateDetails(quote);
}

function convertQuoteToInvoice(index) {
    convertEstimateToInvoice(index);
}

// Show estimate details (similar to invoice)
function showEstimateDetails(estimate) {
    // Reuse invoice detail view by treating estimate as invoice-like object
    showInvoiceDetails(estimate);
}

// Convert an estimate into an invoice
function convertEstimateToInvoice(index) {
    const est = AppData.estimates[index];
    if (!est) return;
    // Check stock availability for each item
    for (const it of est.items) {
        const item = AppData.items[it.itemIndex];
        if (item.quantity < it.quantity) {
            alert(`Cannot convert to invoice. Not enough stock for ${item.name}.`);
            return;
        }
    }
    // Generate invoice number
    const prefix = AppData.settings.invoicePrefix || 'VSOL';
    const newNumber = generateDocumentNumber(prefix, AppData.invoices);
    // Reduce stock
    est.items.forEach(item => {
        AppData.items[item.itemIndex].quantity -= item.quantity;
    });
    // Create invoice object from estimate
    const invoice = {
        number: newNumber,
        date: est.date,
        customerName: est.customerName,
        customerIndex: est.customerIndex,
        items: est.items,
        subtotal: est.subtotal,
        gstRate: est.gstRate,
        gstAmount: est.gstAmount,
        total: est.total,
        paidAmount: 0
    };
    AppData.invoices.push(invoice);
    // Remove estimate
    AppData.estimates.splice(index, 1);
    saveData();
    renderInvoices();
    renderItems();
    renderQuotes();
    renderDashboard();
    alert('Estimate converted to invoice successfully!');
}

// Show form to record a payment against an invoice
function showAddPaymentForm() {
    if (AppData.invoices.length === 0) {
        alert('There are no invoices to receive payments for.');
        return;
    }
    // Build options for invoices with outstanding amounts
    let invoiceOptions = '';
    AppData.invoices.forEach((inv, idx) => {
        const paid = inv.paidAmount || 0;
        const due = inv.total - paid;
        invoiceOptions += `<option value="${idx}" ${due <= 0 ? 'disabled' : ''}>${inv.number} - ${inv.customerName} (Due: ₹${due.toFixed(2)})</option>`;
    });
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Record Payment</h3>
        <form id="payment-form">
            <label for="payment-invoice">Invoice</label>
            <select id="payment-invoice" required>${invoiceOptions}</select>
            <label for="payment-date">Date</label>
            <input type="date" id="payment-date" value="${today}" required>
            <label for="payment-amount">Amount (₹)</label>
            <input type="number" id="payment-amount" min="0" step="0.01" required>
            <label for="payment-mode">Payment Mode</label>
            <input type="text" id="payment-mode" placeholder="e.g., Cash, UPI, Bank Transfer">
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save Payment</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('payment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const invIndex = parseInt(document.getElementById('payment-invoice').value);
        const inv = AppData.invoices[invIndex];
        const date = document.getElementById('payment-date').value;
        const amount = parseFloat(document.getElementById('payment-amount').value);
        const mode = document.getElementById('payment-mode').value.trim();
        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid amount.');
            return;
        }
        const paidSoFar = inv.paidAmount || 0;
        const due = inv.total - paidSoFar;
        if (amount > due) {
            alert(`Payment amount exceeds the due amount of ₹${due.toFixed(2)}`);
            return;
        }
        // Update invoice paid amount
        inv.paidAmount = paidSoFar + amount;
        // Create payment record
        const payment = {
            date: date,
            invoiceNumber: inv.number,
            customerName: inv.customerName,
            amount: amount,
            mode: mode
        };
        AppData.payments.push(payment);
        saveData();
        renderPayments();
        renderInvoices();
        renderDashboard();
        closeModal();
        alert('Payment recorded successfully!');
    });
}

// Utility to add item row for purchase
function addPurchaseItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, grandTotalSpan) {
    const row = document.createElement('div');
    row.classList.add('purchase-item-row');
    row.style.display = 'flex';
    row.style.gap = '0.5rem';
    row.style.marginTop = '0.5rem';
    row.innerHTML = `
        <select class="item-select" style="flex:2;">${optionsHTML}</select>
        <input type="number" class="item-qty" style="flex:1;" min="1" value="1">
        <span class="item-subtotal" style="flex:1; align-self:center;">₹0.00</span>
        <button type="button" class="remove-item-btn" style="flex:0; background-color:#ccc; border:none; border-radius:4px; padding:0 0.5rem; cursor:pointer;">x</button>
    `;
    container.appendChild(row);
    const updateSubtotal = () => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        const price = AppData.items[idx].price;
        const subtotal = price * qty;
        row.querySelector('.item-subtotal').textContent = '₹' + subtotal.toFixed(2);
        updatePurchaseTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('purchase-gst-rate'));
    };
    row.querySelector('.item-select').addEventListener('change', updateSubtotal);
    row.querySelector('.item-qty').addEventListener('input', updateSubtotal);
    row.querySelector('.remove-item-btn').addEventListener('click', () => {
        row.remove();
        updatePurchaseTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('purchase-gst-rate'));
    });
    updateSubtotal();
}

function updatePurchaseTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, gstRateEl) {
    let subtotal = 0;
    container.querySelectorAll('.purchase-item-row').forEach(row => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        if (!isNaN(qty) && qty > 0) {
            subtotal += AppData.items[idx].price * qty;
        }
    });
    const gstRate = gstRateEl ? parseFloat(gstRateEl.value) : 0;
    const gstAmount = subtotal * (gstRate / 100);
    const grandTotal = subtotal + gstAmount;
    if (subtotalSpan) subtotalSpan.textContent = subtotal.toFixed(2);
    if (gstAmountSpan) gstAmountSpan.textContent = gstAmount.toFixed(2);
    if (grandTotalSpan) grandTotalSpan.textContent = grandTotal.toFixed(2);
}

// Display invoice details in modal
function showInvoiceDetails(invoice) {
    // Determine whether this document is an invoice or a quote based on number prefix
    const isQuote = invoice && invoice.number && (invoice.number.startsWith('EST') || invoice.number.startsWith('QUO'));
    const docTitle = isQuote ? 'Quote' : 'Tax Invoice';
    // Build HTML for invoice/quote details with company and customer info, and signature
    let itemsHTML = '';
    invoice.items.forEach(item => {
        itemsHTML += `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${item.rate.toFixed(2)}</td><td>${item.total.toFixed(2)}</td></tr>`;
    });
    // Company details
    const companyLogo = AppData.settings.logo ? `<img src="${AppData.settings.logo}" style="max-height:60px;margin-bottom:0.5rem;">` : '';
    const companyDetails = `<strong>${AppData.settings.companyName || ''}</strong><br>` +
        `${AppData.settings.companyAddress || ''}<br>` +
        `${AppData.settings.companyPhone || ''}` +
        `${AppData.settings.companyGstin ? '<br>GSTIN: ' + AppData.settings.companyGstin : ''}`;
    // Customer details
    const cust = AppData.customers.find(c => c.name === invoice.customerName) || {};
    const customerDetails = `<strong>${invoice.customerName}</strong><br>` +
        `${cust.address || ''}` +
        `${cust.gst ? '<br>GSTIN: ' + cust.gst : ''}`;
    // Payment summary
    const paidAmount = invoice.paidAmount || 0;
    const dueAmount = invoice.total - paidAmount;
    // Compose modal HTML
    const html = `
        <div style="padding:1rem; font-size:14px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div style="flex:1;">
                    ${companyLogo}
                    <div>${companyDetails}</div>
                </div>
                <div style="text-align:right; flex:1;">
                    <h3 style="margin:0;">${docTitle}</h3>
                    <p><strong>${isQuote ? 'Quote No' : 'Invoice No'}:</strong> ${invoice.number}</p>
                    <p><strong>Date:</strong> ${invoice.date}</p>
                </div>
            </div>
            <div style="margin-top:1rem;">
                <h4 style="margin:0;">${isQuote ? 'Quote For' : 'Bill To'}:</h4>
                <p>${customerDetails}</p>
            </div>
            <table style="width:100%; margin-top:1rem; border-collapse:collapse;">
                <thead><tr><th style="text-align:left; border-bottom:1px solid #ccc;">Item</th><th style="text-align:right; border-bottom:1px solid #ccc;">Qty</th><th style="text-align:right; border-bottom:1px solid #ccc;">Rate</th><th style="text-align:right; border-bottom:1px solid #ccc;">Amount</th></tr></thead>
                <tbody>${itemsHTML}</tbody>
            </table>
            <div style="text-align:right; margin-top:1rem;">
                <p><strong>Subtotal:</strong> ₹${invoice.subtotal !== undefined ? invoice.subtotal.toFixed(2) : invoice.total.toFixed(2)}</p>
                ${invoice.gstRate !== undefined ? `<p><strong>GST (${invoice.gstRate}%):</strong> ₹${invoice.gstAmount.toFixed(2)}</p>` : ''}
                <p style="font-weight:bold;">Grand Total: ₹${invoice.total.toFixed(2)}</p>
                ${!isQuote && paidAmount > 0 ? `<p><strong>Amount Paid:</strong> ₹${paidAmount.toFixed(2)}</p>` : ''}
                ${!isQuote && dueAmount > 0 ? `<p><strong>Amount Due:</strong> ₹${dueAmount.toFixed(2)}</p>` : ''}
            </div>
            ${AppData.settings.signature ? `<div style="margin-top:2rem; text-align:right;"><img src="${AppData.settings.signature}" style="max-height:60px;"><br><span>Authorised Signatory</span></div>` : ''}
            <div style="text-align:right; margin-top:1rem;">
                <button class="primary-btn" id="print-invoice" style="margin-right:0.5rem;">Download / Print</button>
                <button class="primary-btn" id="share-whatsapp" style="margin-right:0.5rem;">Share via WhatsApp</button>
                <button class="primary-btn" id="close-modal">Close</button>
            </div>
        </div>
    `;
    openModal(html);
    document.getElementById('close-modal').addEventListener('click', closeModal);
    // Print/download functionality
    const printBtn = document.getElementById('print-invoice');
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            const printWindow = window.open('', '', 'height=650,width=900');
            printWindow.document.write('<html><head><title>' + docTitle + '</title>');
            printWindow.document.write('<style>body{font-family:Arial,sans-serif;} table{width:100%;border-collapse:collapse;} th,td{padding:8px;border:1px solid #ccc;} .no-print{display:none;}</style>');
            printWindow.document.write('</head><body >');
            // Use the modal content for printing
            printWindow.document.write(document.getElementById('modal-content').innerHTML);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.focus();
            // Trigger print (user can choose Save as PDF in print dialog)
            printWindow.print();
            printWindow.close();
        });
    }
    // WhatsApp share functionality
    const shareBtn = document.getElementById('share-whatsapp');
    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            shareInvoiceOnWhatsApp(invoice, isQuote);
        });
    }
}

// Helper to share invoice or quote via WhatsApp
function shareInvoiceOnWhatsApp(inv, isQuote) {
    const phone = prompt('Enter recipient WhatsApp number with country code (e.g., 91XXXXXXXXXX):');
    if (!phone) return;
    // Build plain text message summarising invoice or quote
    let message = `${isQuote ? 'Quote' : 'Invoice'} Details\n`;
    message += `${isQuote ? 'Quote' : 'Invoice'} No: ${inv.number}\nDate: ${inv.date}\nCustomer: ${inv.customerName}\n\nItems:\n`;
    inv.items.forEach(item => {
        message += `${item.name} - Qty: ${item.quantity}, Rate: ₹${item.rate.toFixed(2)}, Amount: ₹${item.total.toFixed(2)}\n`;
    });
    message += `\nSubtotal: ₹${inv.subtotal !== undefined ? inv.subtotal.toFixed(2) : inv.total.toFixed(2)}\n`;
    if (inv.gstRate !== undefined) {
        message += `GST (${inv.gstRate}%): ₹${inv.gstAmount.toFixed(2)}\n`;
    }
    message += `Grand Total: ₹${inv.total.toFixed(2)}\n`;
    if (!isQuote) {
        const paid = inv.paidAmount || 0;
        const due = inv.total - paid;
        if (paid > 0) message += `Paid: ₹${paid.toFixed(2)}\n`;
        if (due > 0) message += `Due: ₹${due.toFixed(2)}\n`;
    }
    message += `\nThank you for your business!`;
    const url = 'https://wa.me/' + encodeURIComponent(phone) + '?text=' + encodeURIComponent(message);
    window.open(url, '_blank');
}

// Display purchase details in modal
function showPurchaseDetails(purchase) {
    let itemsHTML = '';
    purchase.items.forEach(item => {
        itemsHTML += `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${item.rate.toFixed(2)}</td><td>${item.total.toFixed(2)}</td></tr>`;
    });
    const html = `
        <h3>Purchase ${purchase.number}</h3>
        <p><strong>Date:</strong> ${purchase.date}</p>
        <p><strong>Supplier:</strong> ${purchase.supplierName}</p>
        <table>
            <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
            <tbody>${itemsHTML}</tbody>
        </table>
        <div style="text-align:right; margin-top:1rem;">
            <p><strong>Subtotal:</strong> ₹${purchase.subtotal !== undefined ? purchase.subtotal.toFixed(2) : purchase.total.toFixed(2)}</p>
            ${purchase.gstRate !== undefined ? `<p><strong>GST (${purchase.gstRate}%):</strong> ₹${purchase.gstAmount.toFixed(2)}</p>` : ''}
            <p style="font-weight:bold;">Grand Total: ₹${purchase.total.toFixed(2)}</p>
        </div>
        <div style="text-align:right;">
            <button class="primary-btn" id="close-modal">Close</button>
        </div>
    `;
    openModal(html);
    document.getElementById('close-modal').addEventListener('click', closeModal);
}

// Render reports based on type
function renderReport(type) {
    const container = document.getElementById('report-content');
    container.innerHTML = '';
    if (type === 'salesReport') {
        // Group invoices by date (daily summary)
        const summary = {};
        AppData.invoices.forEach(inv => {
            if (!summary[inv.date]) summary[inv.date] = 0;
            summary[inv.date] += inv.total;
        });
        let reportHTML = '<h4>Sales Report</h4><table><thead><tr><th>Date</th><th>Total Sales (₹)</th></tr></thead><tbody>';
        Object.keys(summary).sort().forEach(date => {
            reportHTML += `<tr><td>${date}</td><td>${summary[date].toFixed(2)}</td></tr>`;
        });
        reportHTML += '</tbody></table>';
        container.innerHTML = reportHTML;
    } else if (type === 'purchaseReport') {
        const summary = {};
        AppData.purchases.forEach(pur => {
            if (!summary[pur.date]) summary[pur.date] = 0;
            summary[pur.date] += pur.total;
        });
        let reportHTML = '<h4>Purchase Report</h4><table><thead><tr><th>Date</th><th>Total Purchases (₹)</th></tr></thead><tbody>';
        Object.keys(summary).sort().forEach(date => {
            reportHTML += `<tr><td>${date}</td><td>${summary[date].toFixed(2)}</td></tr>`;
        });
        reportHTML += '</tbody></table>';
        container.innerHTML = reportHTML;
    } else if (type === 'expenseReport') {
        const summary = {};
        AppData.expenses.forEach(exp => {
            if (!summary[exp.date]) summary[exp.date] = 0;
            summary[exp.date] += exp.amount;
        });
        let reportHTML = '<h4>Expense Report</h4><table><thead><tr><th>Date</th><th>Total Expenses (₹)</th></tr></thead><tbody>';
        Object.keys(summary).sort().forEach(date => {
            reportHTML += `<tr><td>${date}</td><td>${summary[date].toFixed(2)}</td></tr>`;
        });
        reportHTML += '</tbody></table>';
        container.innerHTML = reportHTML;
    } else if (type === 'profitLossReport') {
        // Profit & loss summary: income - purchases - expenses
        const income = AppData.invoices.reduce((sum, inv) => sum + inv.total, 0);
        const purchaseTotal = AppData.purchases.reduce((sum, pur) => sum + pur.total, 0);
        const expenseTotal = AppData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const profit = income - purchaseTotal - expenseTotal;
        let reportHTML = '<h4>Profit &amp; Loss Report</h4><table><tbody>';
        reportHTML += `<tr><td>Total Income</td><td>₹${income.toFixed(2)}</td></tr>`;
        reportHTML += `<tr><td>Total Purchases</td><td>₹${purchaseTotal.toFixed(2)}</td></tr>`;
        reportHTML += `<tr><td>Total Expenses</td><td>₹${expenseTotal.toFixed(2)}</td></tr>`;
        reportHTML += `<tr><th>Net Profit / Loss</th><th>₹${profit.toFixed(2)}</th></tr>`;
        reportHTML += '</tbody></table>';
        container.innerHTML = reportHTML;
    } else if (type === 'gstReport') {
        // Summarize GST across invoices and purchases
        const gstSummary = {};
        // Sales (output GST)
        AppData.invoices.forEach(inv => {
            let rate = inv.gstRate;
            if (rate === undefined || isNaN(rate)) rate = 0;
            if (!gstSummary[rate]) gstSummary[rate] = { salesTaxable: 0, salesGST: 0, purchaseTaxable: 0, purchaseGST: 0 };
            gstSummary[rate].salesTaxable += inv.subtotal || 0;
            gstSummary[rate].salesGST += inv.gstAmount || 0;
        });
        // Purchases (input GST)
        AppData.purchases.forEach(pur => {
            let rate = pur.gstRate;
            if (rate === undefined || isNaN(rate)) rate = 0;
            if (!gstSummary[rate]) gstSummary[rate] = { salesTaxable: 0, salesGST: 0, purchaseTaxable: 0, purchaseGST: 0 };
            gstSummary[rate].purchaseTaxable += pur.subtotal || 0;
            gstSummary[rate].purchaseGST += pur.gstAmount || 0;
        });
        let reportHTML = '<h4>GST Summary Report</h4><table><thead><tr><th>GST Rate</th><th>Sales Taxable (₹)</th><th>Sales GST (₹)</th><th>Purchase Taxable (₹)</th><th>Purchase GST (₹)</th><th>Net GST (₹)</th></tr></thead><tbody>';
        Object.keys(gstSummary).sort((a,b) => parseFloat(a) - parseFloat(b)).forEach(rate => {
            const entry = gstSummary[rate];
            const netGST = entry.salesGST - entry.purchaseGST;
            reportHTML += `<tr><td>${rate}%</td><td>${entry.salesTaxable.toFixed(2)}</td><td>${entry.salesGST.toFixed(2)}</td><td>${entry.purchaseTaxable.toFixed(2)}</td><td>${entry.purchaseGST.toFixed(2)}</td><td>${netGST.toFixed(2)}</td></tr>`;
        });
        reportHTML += '</tbody></table>';
        container.innerHTML = reportHTML;
    }
}

/* ---------------------------------------------------------------------------
 * Additional modules inspired by Zoho Books: Sales Orders, Purchase Orders,
 * Credit Notes and Document management. These functions handle rendering,
 * creation and conversion of these documents. They closely mirror the logic
 * used for invoices, estimates and purchases, but do not immediately affect
 * stock or revenue until converted.  This separation allows users to record
 * orders and credit notes in a workflow similar to professional accounting
 * software.
 */

// Render the Sales Orders table
function renderSalesOrders() {
    const tbody = document.querySelector('#sales-order-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.salesOrders.forEach((order, index) => {
        const tr = document.createElement('tr');
        const status = order.status || 'Draft';
        tr.innerHTML = `<td>${order.number}</td>
            <td>${order.date}</td>
            <td>${order.customerName}</td>
            <td>${order.total.toFixed(2)}</td>
            <td>${status}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="convert" data-index="${index}">Convert</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showSalesOrderDetails(AppData.salesOrders[idx]);
            } else if (action === 'convert') {
                convertSalesOrderToInvoice(idx);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this sales order?')) {
                    AppData.salesOrders.splice(idx, 1);
                    saveData();
                    renderSalesOrders();
                }
            }
        });
    });
}

// Render the Purchase Orders table
function renderPurchaseOrders() {
    const tbody = document.querySelector('#purchase-order-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.purchaseOrders.forEach((order, index) => {
        const tr = document.createElement('tr');
        const status = order.status || 'Draft';
        tr.innerHTML = `<td>${order.number}</td>
            <td>${order.date}</td>
            <td>${order.supplierName}</td>
            <td>${order.total.toFixed(2)}</td>
            <td>${status}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="convert" data-index="${index}">Convert</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showPurchaseOrderDetails(AppData.purchaseOrders[idx]);
            } else if (action === 'convert') {
                convertPurchaseOrderToPurchase(idx);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this purchase order?')) {
                    AppData.purchaseOrders.splice(idx, 1);
                    saveData();
                    renderPurchaseOrders();
                }
            }
        });
    });
}

// Render the Credit Notes table
function renderCreditNotes() {
    const tbody = document.querySelector('#credit-note-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.creditNotes.forEach((note, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${note.number}</td>
            <td>${note.date}</td>
            <td>${note.type}</td>
            <td>${note.referenceNumber}</td>
            <td>${note.total.toFixed(2)}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showCreditNoteDetails(AppData.creditNotes[idx]);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this credit note?')) {
                    AppData.creditNotes.splice(idx, 1);
                    saveData();
                    renderCreditNotes();
                    renderItems();
                }
            }
        });
    });
}

// Render the Documents table
function renderDocuments() {
    const tbody = document.querySelector('#document-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.documents.forEach((doc, index) => {
        const assoc = doc.associatedWith || '';
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${doc.name}</td>
            <td>${doc.type}</td>
            <td>${assoc}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showDocumentDetails(AppData.documents[idx]);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this document?')) {
                    AppData.documents.splice(idx, 1);
                    saveData();
                    renderDocuments();
                }
            }
        });
    });
}

// Form to create a Sales Order
function showAddSalesOrderForm() {
    if (AppData.customers.length === 0 || AppData.items.length === 0) {
        alert('Please add at least one customer and one item before creating a sales order.');
        return;
    }
    let customerOptions = AppData.customers.map((c, idx) => `<option value="${idx}">${c.name}</option>`).join('');
    let itemOptions = AppData.items.map((item, idx) => `<option value="${idx}">${item.name} (Price: ₹${item.price})</option>`).join('');
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Create Sales Order</h3>
        <form id="sales-order-form">
            <label for="so-customer">Customer</label>
            <select id="so-customer" required>
                ${customerOptions}
            </select>
            <label for="so-date">Date</label>
            <input type="date" id="so-date" value="${today}" required>
            <h4>Items</h4>
            <div id="so-items-container"></div>
            <button type="button" id="add-so-item" class="primary-btn">Add Item</button>
            <label for="so-gst-rate" style="margin-top:1rem; display:block;">GST Rate (%)</label>
            <select id="so-gst-rate" style="width:100px;">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
            </select>
            <div id="so-summary" style="margin-top:1rem;">
                <p><strong>Subtotal:</strong> ₹<span id="so-subtotal">0.00</span></p>
                <p><strong>GST Amount:</strong> ₹<span id="so-gst-amount">0.00</span></p>
                <p style="font-weight:bold;">Grand Total: ₹<span id="so-grand-total">0.00</span></p>
            </div>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save Order</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    const itemsContainer = document.getElementById('so-items-container');
    const subtotalSpan = document.getElementById('so-subtotal');
    const gstAmountSpan = document.getElementById('so-gst-amount');
    const grandTotalSpan = document.getElementById('so-grand-total');
    // Add first item row
    addSOItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    document.getElementById('add-so-item').addEventListener('click', () => {
        addSOItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    });
    document.getElementById('so-gst-rate').addEventListener('change', () => {
        updateSOTotal(itemsContainer, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('so-gst-rate'));
    });
    document.getElementById('sales-order-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const custIndex = parseInt(document.getElementById('so-customer').value);
        const date = document.getElementById('so-date').value;
        const itemRows = itemsContainer.querySelectorAll('.so-item-row');
        let soItems = [];
        let subtotal = 0;
        for (const row of itemRows) {
            const itemSelect = row.querySelector('.item-select');
            const qtyInput = row.querySelector('.item-qty');
            const itemIdx = parseInt(itemSelect.value);
            const qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty <= 0) continue;
            const item = AppData.items[itemIdx];
            const lineTotal = item.price * qty;
            soItems.push({ itemIndex: itemIdx, quantity: qty, rate: item.price, total: lineTotal, name: item.name });
            subtotal += lineTotal;
        }
        if (soItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        const gstRate = parseFloat(document.getElementById('so-gst-rate').value);
        const gstAmount = subtotal * (gstRate / 100);
        const grandTotal = subtotal + gstAmount;
        const newNumber = generateDocumentNumber('SO', AppData.salesOrders);
        const salesOrder = {
            number: newNumber,
            date: date,
            customerName: AppData.customers[custIndex].name,
            customerIndex: custIndex,
            items: soItems,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: grandTotal,
            status: 'Draft'
        };
        AppData.salesOrders.push(salesOrder);
        saveData();
        renderSalesOrders();
        closeModal();
        alert('Sales order created successfully!');
    });
}

// Utility to add a row to Sales Order form
function addSOItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, grandTotalSpan) {
    const row = document.createElement('div');
    row.classList.add('so-item-row');
    row.style.display = 'flex';
    row.style.gap = '0.5rem';
    row.style.marginTop = '0.5rem';
    row.innerHTML = `
        <select class="item-select" style="flex:2;">${optionsHTML}</select>
        <input type="number" class="item-qty" style="flex:1;" min="1" value="1">
        <span class="item-subtotal" style="flex:1; align-self:center;">₹0.00</span>
        <button type="button" class="remove-item-btn" style="flex:0; background-color:#ccc; border:none; border-radius:4px; padding:0 0.5rem; cursor:pointer;">x</button>
    `;
    container.appendChild(row);
    const updateSubtotal = () => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        const price = AppData.items[idx].price;
        const subtotal = price * qty;
        row.querySelector('.item-subtotal').textContent = '₹' + subtotal.toFixed(2);
        updateSOTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('so-gst-rate'));
    };
    row.querySelector('.item-select').addEventListener('change', updateSubtotal);
    row.querySelector('.item-qty').addEventListener('input', updateSubtotal);
    row.querySelector('.remove-item-btn').addEventListener('click', () => {
        row.remove();
        updateSOTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('so-gst-rate'));
    });
    updateSubtotal();
}

// Update totals for Sales Order form
function updateSOTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, gstRateEl) {
    let subtotal = 0;
    container.querySelectorAll('.so-item-row').forEach(row => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        const price = AppData.items[idx].price;
        subtotal += price * qty;
    });
    subtotalSpan.textContent = subtotal.toFixed(2);
    const rate = parseFloat(gstRateEl.value);
    const gstAmount = subtotal * (rate / 100);
    gstAmountSpan.textContent = gstAmount.toFixed(2);
    const grandTotal = subtotal + gstAmount;
    grandTotalSpan.textContent = grandTotal.toFixed(2);
}

// Convert sales order to invoice
function convertSalesOrderToInvoice(index) {
    const order = AppData.salesOrders[index];
    // Check stock availability for each item
    for (const itm of order.items) {
        const available = AppData.items[itm.itemIndex].quantity;
        if (itm.quantity > available) {
            alert(`Cannot convert. Not enough stock for ${itm.name}. Available: ${available}`);
            return;
        }
    }
    // Deduct stock and create invoice
    order.items.forEach(itm => {
        AppData.items[itm.itemIndex].quantity -= itm.quantity;
    });
    const prefix = AppData.settings.invoicePrefix || 'VSOL';
    const newNumber = generateDocumentNumber(prefix, AppData.invoices);
    const invoice = {
        number: newNumber,
        date: order.date,
        customerName: order.customerName,
        customerIndex: order.customerIndex,
        items: order.items,
        subtotal: order.subtotal,
        gstRate: order.gstRate,
        gstAmount: order.gstAmount,
        total: order.total,
        paidAmount: 0
    };
    AppData.invoices.push(invoice);
    // Remove sales order
    AppData.salesOrders.splice(index, 1);
    saveData();
    renderSalesOrders();
    renderInvoices();
    renderItems();
    renderDashboard();
    alert('Sales order converted to invoice successfully!');
}

// Display sales order details
function showSalesOrderDetails(order) {
    let itemsHTML = '';
    order.items.forEach(item => {
        itemsHTML += `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${item.rate.toFixed(2)}</td><td>${item.total.toFixed(2)}</td></tr>`;
    });
    const companyLogo = AppData.settings.logo ? `<img src="${AppData.settings.logo}" style="max-height:60px;margin-bottom:0.5rem;">` : '';
    const companyDetails = `<strong>${AppData.settings.companyName || ''}</strong><br>` +
        `${AppData.settings.companyAddress || ''}<br>` +
        `${AppData.settings.companyPhone || ''}` +
        `${AppData.settings.companyGstin ? '<br>GSTIN: ' + AppData.settings.companyGstin : ''}`;
    const cust = AppData.customers[order.customerIndex] || {};
    const customerDetails = `<strong>${order.customerName}</strong><br>` +
        `${cust.address || ''}` +
        `${cust.gst ? '<br>GSTIN: ' + cust.gst : ''}`;
    const html = `
        <div style="padding:1rem; font-size:14px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div style="flex:1;">
                    ${companyLogo}
                    <div>${companyDetails}</div>
                </div>
                <div style="text-align:right; flex:1;">
                    <h3 style="margin:0;">Sales Order</h3>
                    <p><strong>Order No:</strong> ${order.number}</p>
                    <p><strong>Date:</strong> ${order.date}</p>
                </div>
            </div>
            <div style="margin-top:1rem;">
                <h4 style="margin:0;">Bill To:</h4>
                <p>${customerDetails}</p>
            </div>
            <table style="width:100%; margin-top:1rem; border-collapse:collapse;">
                <thead><tr><th style="text-align:left; border-bottom:1px solid #ccc;">Item</th><th style="text-align:right; border-bottom:1px solid #ccc;">Qty</th><th style="text-align:right; border-bottom:1px solid #ccc;">Rate</th><th style="text-align:right; border-bottom:1px solid #ccc;">Amount</th></tr></thead>
                <tbody>${itemsHTML}</tbody>
            </table>
            <div style="text-align:right; margin-top:1rem;">
                <p><strong>Subtotal:</strong> ₹${order.subtotal.toFixed(2)}</p>
                ${order.gstRate !== undefined ? `<p><strong>GST (${order.gstRate}%):</strong> ₹${order.gstAmount.toFixed(2)}</p>` : ''}
                <p style="font-weight:bold;">Grand Total: ₹${order.total.toFixed(2)}</p>
            </div>
            ${AppData.settings.signature ? `<div style="margin-top:2rem; text-align:right;"><img src="${AppData.settings.signature}" style="max-height:60px;"><br><span>Authorised Signatory</span></div>` : ''}
            <div style="text-align:right; margin-top:1rem;">
                <button class="primary-btn" id="close-modal">Close</button>
            </div>
        </div>
    `;
    openModal(html);
    document.getElementById('close-modal').addEventListener('click', closeModal);
}

// Form to create a Purchase Order
function showAddPurchaseOrderForm() {
    if (AppData.items.length === 0) {
        alert('Please add at least one item before creating a purchase order.');
        return;
    }
    let itemOptions = AppData.items.map((item, idx) => `<option value="${idx}">${item.name} (Price: ₹${item.price})</option>`).join('');
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Create Purchase Order</h3>
        <form id="purchase-order-form">
            <label for="po-supplier">Supplier</label>
            <input type="text" id="po-supplier" required>
            <label for="po-date">Date</label>
            <input type="date" id="po-date" value="${today}" required>
            <h4>Items</h4>
            <div id="po-items-container"></div>
            <button type="button" id="add-po-item" class="primary-btn">Add Item</button>
            <label for="po-gst-rate" style="margin-top:1rem; display:block;">GST Rate (%)</label>
            <select id="po-gst-rate" style="width:100px;">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
            </select>
            <div id="po-summary" style="margin-top:1rem;">
                <p><strong>Subtotal:</strong> ₹<span id="po-subtotal">0.00</span></p>
                <p><strong>GST Amount:</strong> ₹<span id="po-gst-amount">0.00</span></p>
                <p style="font-weight:bold;">Grand Total: ₹<span id="po-grand-total">0.00</span></p>
            </div>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save Order</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    const itemsContainer = document.getElementById('po-items-container');
    const subtotalSpan = document.getElementById('po-subtotal');
    const gstAmountSpan = document.getElementById('po-gst-amount');
    const grandTotalSpan = document.getElementById('po-grand-total');
    // Add first row
    addPOItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    document.getElementById('add-po-item').addEventListener('click', () => {
        addPOItemRow(itemsContainer, itemOptions, subtotalSpan, gstAmountSpan, grandTotalSpan);
    });
    document.getElementById('po-gst-rate').addEventListener('change', () => {
        updatePOTotal(itemsContainer, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('po-gst-rate'));
    });
    document.getElementById('purchase-order-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const supplierName = document.getElementById('po-supplier').value.trim();
        const date = document.getElementById('po-date').value;
        const rows = itemsContainer.querySelectorAll('.po-item-row');
        let poItems = [];
        let subtotal = 0;
        for (const row of rows) {
            const itemSelect = row.querySelector('.item-select');
            const qtyInput = row.querySelector('.item-qty');
            const idx = parseInt(itemSelect.value);
            const qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty <= 0) continue;
            const item = AppData.items[idx];
            const lineTotal = item.price * qty;
            poItems.push({ itemIndex: idx, quantity: qty, rate: item.price, total: lineTotal, name: item.name });
            subtotal += lineTotal;
        }
        if (poItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        const gstRate = parseFloat(document.getElementById('po-gst-rate').value);
        const gstAmount = subtotal * (gstRate / 100);
        const total = subtotal + gstAmount;
        const newNumber = generateDocumentNumber('PO', AppData.purchaseOrders);
        const po = {
            number: newNumber,
            date: date,
            supplierName: supplierName,
            items: poItems,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: total,
            status: 'Draft'
        };
        AppData.purchaseOrders.push(po);
        saveData();
        renderPurchaseOrders();
        closeModal();
        alert('Purchase order created successfully!');
    });
}

// Utility to add a row to Purchase Order form
function addPOItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, grandTotalSpan) {
    const row = document.createElement('div');
    row.classList.add('po-item-row');
    row.style.display = 'flex';
    row.style.gap = '0.5rem';
    row.style.marginTop = '0.5rem';
    row.innerHTML = `
        <select class="item-select" style="flex:2;">${optionsHTML}</select>
        <input type="number" class="item-qty" style="flex:1;" min="1" value="1">
        <span class="item-subtotal" style="flex:1; align-self:center;">₹0.00</span>
        <button type="button" class="remove-item-btn" style="flex:0; background-color:#ccc; border:none; border-radius:4px; padding:0 0.5rem; cursor:pointer;">x</button>
    `;
    container.appendChild(row);
    const updateSubtotal = () => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        const price = AppData.items[idx].price;
        const subtotal = price * qty;
        row.querySelector('.item-subtotal').textContent = '₹' + subtotal.toFixed(2);
        updatePOTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('po-gst-rate'));
    };
    row.querySelector('.item-select').addEventListener('change', updateSubtotal);
    row.querySelector('.item-qty').addEventListener('input', updateSubtotal);
    row.querySelector('.remove-item-btn').addEventListener('click', () => {
        row.remove();
        updatePOTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, document.getElementById('po-gst-rate'));
    });
    updateSubtotal();
}

// Update totals for Purchase Order form
function updatePOTotal(container, subtotalSpan, gstAmountSpan, grandTotalSpan, gstRateEl) {
    let subtotal = 0;
    container.querySelectorAll('.po-item-row').forEach(row => {
        const idx = parseInt(row.querySelector('.item-select').value);
        const qty = parseInt(row.querySelector('.item-qty').value);
        const price = AppData.items[idx].price;
        subtotal += price * qty;
    });
    subtotalSpan.textContent = subtotal.toFixed(2);
    const rate = parseFloat(gstRateEl.value);
    const gstAmount = subtotal * (rate / 100);
    gstAmountSpan.textContent = gstAmount.toFixed(2);
    const grandTotal = subtotal + gstAmount;
    grandTotalSpan.textContent = grandTotal.toFixed(2);
}

// Convert purchase order to purchase
function convertPurchaseOrderToPurchase(index) {
    const order = AppData.purchaseOrders[index];
    // Increase stock quantities
    order.items.forEach(item => {
        AppData.items[item.itemIndex].quantity += item.quantity;
    });
    const newNumber = generateDocumentNumber('PUR', AppData.purchases);
    const purchase = {
        number: newNumber,
        date: order.date,
        supplierName: order.supplierName,
        items: order.items,
        subtotal: order.subtotal,
        gstRate: order.gstRate,
        gstAmount: order.gstAmount,
        total: order.total
    };
    AppData.purchases.push(purchase);
    AppData.purchaseOrders.splice(index, 1);
    saveData();
    renderPurchaseOrders();
    renderPurchases();
    renderItems();
    renderDashboard();
    alert('Purchase order converted to purchase successfully!');
}

// Display purchase order details
function showPurchaseOrderDetails(order) {
    let itemsHTML = '';
    order.items.forEach(item => {
        itemsHTML += `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${item.rate.toFixed(2)}</td><td>${item.total.toFixed(2)}</td></tr>`;
    });
    const html = `
        <h3>Purchase Order ${order.number}</h3>
        <p><strong>Date:</strong> ${order.date}</p>
        <p><strong>Supplier:</strong> ${order.supplierName}</p>
        <table>
            <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
            <tbody>${itemsHTML}</tbody>
        </table>
        <div style="text-align:right; margin-top:1rem;">
            <p><strong>Subtotal:</strong> ₹${order.subtotal.toFixed(2)}</p>
            ${order.gstRate !== undefined ? `<p><strong>GST (${order.gstRate}%):</strong> ₹${order.gstAmount.toFixed(2)}</p>` : ''}
            <p style="font-weight:bold;">Grand Total: ₹${order.total.toFixed(2)}</p>
        </div>
        <div style="text-align:right;">
            <button class="primary-btn" id="close-modal">Close</button>
        </div>
    `;
    openModal(html);
    document.getElementById('close-modal').addEventListener('click', closeModal);
}

// Form to create a Credit Note
function showAddCreditNoteForm() {
    // Prepare lists of available invoices and purchases
    const salesOptions = AppData.invoices.map((inv, idx) => `<option value="inv-${idx}">${inv.number} (₹${inv.total.toFixed(2)})</option>`).join('');
    const purchaseOptions = AppData.purchases.map((pur, idx) => `<option value="pur-${idx}">${pur.number} (₹${pur.total.toFixed(2)})</option>`).join('');
    if (!salesOptions && !purchaseOptions) {
        alert('There are no invoices or purchases to create credit notes against.');
        return;
    }
    const today = new Date().toISOString().split('T')[0];
    const formHTML = `
        <h3>Create Credit Note</h3>
        <form id="credit-note-form">
            <label for="cn-type">Type</label>
            <select id="cn-type">
                ${salesOptions ? '<option value="sales">Sales (Invoice)</option>' : ''}
                ${purchaseOptions ? '<option value="purchase">Purchase</option>' : ''}
            </select>
            <label for="cn-reference">Reference</label>
            <select id="cn-reference" required></select>
            <label for="cn-date">Date</label>
            <input type="date" id="cn-date" value="${today}" required>
            <label for="cn-reason">Reason</label>
            <textarea id="cn-reason" placeholder="Enter reason"></textarea>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save Credit Note</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    const typeSelect = document.getElementById('cn-type');
    const refSelect = document.getElementById('cn-reference');
    // Populate reference options based on type
    const populateReferences = () => {
        const type = typeSelect.value;
        refSelect.innerHTML = '';
        if (type === 'sales') {
            AppData.invoices.forEach((inv, idx) => {
                const option = document.createElement('option');
                option.value = 'inv-' + idx;
                option.textContent = `${inv.number} (₹${inv.total.toFixed(2)})`;
                refSelect.appendChild(option);
            });
        } else if (type === 'purchase') {
            AppData.purchases.forEach((pur, idx) => {
                const option = document.createElement('option');
                option.value = 'pur-' + idx;
                option.textContent = `${pur.number} (₹${pur.total.toFixed(2)})`;
                refSelect.appendChild(option);
            });
        }
    };
    typeSelect.addEventListener('change', populateReferences);
    populateReferences();
    document.getElementById('credit-note-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const type = typeSelect.value;
        const refValue = refSelect.value;
        const date = document.getElementById('cn-date').value;
        const reason = document.getElementById('cn-reason').value.trim();
        let refIndex;
        let referenceNumber;
        let items;
        let subtotal;
        let gstRate;
        let gstAmount;
        let total;
        if (type === 'sales') {
            refIndex = parseInt(refValue.split('-')[1]);
            const inv = AppData.invoices[refIndex];
            referenceNumber = inv.number;
            items = inv.items;
            subtotal = inv.subtotal;
            gstRate = inv.gstRate;
            gstAmount = inv.gstAmount;
            total = inv.total;
            // Return stock to inventory
            items.forEach(itm => {
                AppData.items[itm.itemIndex].quantity += itm.quantity;
            });
        } else {
            refIndex = parseInt(refValue.split('-')[1]);
            const pur = AppData.purchases[refIndex];
            referenceNumber = pur.number;
            items = pur.items;
            subtotal = pur.subtotal;
            gstRate = pur.gstRate;
            gstAmount = pur.gstAmount;
            total = pur.total;
            // Reduce stock for returned items
            items.forEach(itm => {
                AppData.items[itm.itemIndex].quantity -= itm.quantity;
                if (AppData.items[itm.itemIndex].quantity < 0) AppData.items[itm.itemIndex].quantity = 0;
            });
        }
        const newNumber = generateDocumentNumber('CN', AppData.creditNotes);
        const creditNote = {
            number: newNumber,
            date: date,
            type: type,
            referenceNumber: referenceNumber,
            items: items,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: total,
            reason: reason
        };
        AppData.creditNotes.push(creditNote);
        saveData();
        renderCreditNotes();
        renderItems();
        closeModal();
        alert('Credit note created successfully!');
    });
}

// Display credit note details
function showCreditNoteDetails(note) {
    let itemsHTML = '';
    note.items.forEach(item => {
        itemsHTML += `<tr><td>${item.name}</td><td>${item.quantity}</td><td>${item.rate.toFixed(2)}</td><td>${item.total.toFixed(2)}</td></tr>`;
    });
    const html = `
        <h3>Credit Note ${note.number}</h3>
        <p><strong>Date:</strong> ${note.date}</p>
        <p><strong>Type:</strong> ${note.type}</p>
        <p><strong>Reference:</strong> ${note.referenceNumber}</p>
        ${note.reason ? `<p><strong>Reason:</strong> ${note.reason}</p>` : ''}
        <table>
            <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
            <tbody>${itemsHTML}</tbody>
        </table>
        <div style="text-align:right; margin-top:1rem;">
            <p><strong>Subtotal:</strong> ₹${note.subtotal.toFixed(2)}</p>
            ${note.gstRate !== undefined ? `<p><strong>GST (${note.gstRate}%):</strong> ₹${note.gstAmount.toFixed(2)}</p>` : ''}
            <p style="font-weight:bold;">Grand Total: ₹${note.total.toFixed(2)}</p>
        </div>
        <div style="text-align:right;">
            <button class="primary-btn" id="close-modal">Close</button>
        </div>
    `;
    openModal(html);
    document.getElementById('close-modal').addEventListener('click', closeModal);
}

// Form to upload a Document
function showAddDocumentForm() {
    // Prepare associated transaction options
    let assocOptions = '<option value="">None</option>';
    AppData.invoices.forEach(inv => {
        assocOptions += `<option value="${inv.number}">Invoice: ${inv.number}</option>`;
    });
    AppData.purchases.forEach(pur => {
        assocOptions += `<option value="${pur.number}">Purchase: ${pur.number}</option>`;
    });
    AppData.salesOrders.forEach(so => {
        assocOptions += `<option value="${so.number}">Sales Order: ${so.number}</option>`;
    });
    AppData.purchaseOrders.forEach(po => {
        assocOptions += `<option value="${po.number}">Purchase Order: ${po.number}</option>`;
    });
    const formHTML = `
        <h3>Upload Document</h3>
        <form id="document-form">
            <label for="doc-name">Name</label>
            <input type="text" id="doc-name" required>
            <label for="doc-type">Type</label>
            <input type="text" id="doc-type" placeholder="e.g., Receipt, Contract" required>
            <label for="doc-file">File</label>
            <input type="file" id="doc-file" accept="image/*,application/pdf" required>
            <label for="doc-associated">Associated With</label>
            <select id="doc-associated">
                ${assocOptions}
            </select>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Upload</button>
                <button type="button" class="primary-btn" id="cancel-btn" style="background-color:#ccc; color:#333; margin-left:0.5rem;">Cancel</button>
            </div>
        </form>
    `;
    openModal(formHTML);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('document-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('doc-name').value.trim();
        const type = document.getElementById('doc-type').value.trim();
        const assoc = document.getElementById('doc-associated').value;
        const fileInput = document.getElementById('doc-file');
        const file = fileInput.files && fileInput.files[0];
        if (!file) {
            alert('Please select a file to upload.');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(ev) {
            const doc = {
                name: name,
                type: type,
                fileData: ev.target.result,
                associatedWith: assoc
            };
            AppData.documents.push(doc);
            saveData();
            renderDocuments();
            closeModal();
            alert('Document uploaded successfully!');
        };
        reader.readAsDataURL(file);
    });
}

// Display document details
function showDocumentDetails(doc) {
    // Determine how to display based on file type (image or other)
    let contentHTML;
    if (doc.fileData.startsWith('data:image')) {
        contentHTML = `<img src="${doc.fileData}" style="max-width:100%; height:auto;">`;
    } else {
        contentHTML = `<p>Preview not available for this file type.</p>`;
    }
    const html = `
        <h3>${doc.name}</h3>
        <p><strong>Type:</strong> ${doc.type}</p>
        ${doc.associatedWith ? `<p><strong>Associated With:</strong> ${doc.associatedWith}</p>` : ''}
        <div style="margin-top:1rem;">${contentHTML}</div>
        <div style="text-align:right; margin-top:1rem;">
            <button class="primary-btn" id="close-modal">Close</button>
        </div>
    `;
    openModal(html);
    document.getElementById('close-modal').addEventListener('click', closeModal);
}

// ================== Banking Module ==================
// Render banking accounts table
function renderBanking() {
    const tbody = document.querySelector('#bank-account-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.bankAccounts.forEach((acc, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${acc.name}</td>
            <td>${(acc.balance || 0).toFixed(2)}</td>
            <td>
                <button class="small-btn" data-action="deposit" data-index="${index}">Deposit</button>
                <button class="small-btn" data-action="withdraw" data-index="${index}">Withdraw</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    // Attach handlers
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'deposit' || action === 'withdraw') {
                showBankTransactionForm(idx, action);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this bank account?')) {
                    AppData.bankAccounts.splice(idx, 1);
                    saveData();
                    renderBanking();
                    renderDashboard();
                }
            }
        });
    });
}

// Show form to add a new bank account
function showAddBankAccountForm() {
    const html = `
        <h3>Add Bank Account</h3>
        <form id="bank-account-form">
            <label for="bank-account-name">Account Name</label>
            <input type="text" id="bank-account-name" required>
            <label for="bank-account-balance">Initial Balance (₹)</label>
            <input type="number" id="bank-account-balance" min="0" step="0.01" value="0">
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save</button>
                <button type="button" class="small-btn" id="cancel-bank-account">Cancel</button>
            </div>
        </form>
    `;
    openModal(html);
    document.getElementById('cancel-bank-account').addEventListener('click', closeModal);
    document.getElementById('bank-account-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('bank-account-name').value.trim();
        const bal = parseFloat(document.getElementById('bank-account-balance').value) || 0;
        if (!name) {
            alert('Please provide an account name.');
            return;
        }
        AppData.bankAccounts.push({ name: name, balance: bal, transactions: [] });
        saveData();
        renderBanking();
        renderDashboard();
        closeModal();
        alert('Bank account added successfully!');
    });
}

// Show deposit/withdraw form
function showBankTransactionForm(index, type) {
    const acc = AppData.bankAccounts[index];
    if (!acc) return;
    const title = type === 'deposit' ? 'Deposit Funds' : 'Withdraw Funds';
    const html = `
        <h3>${title} - ${acc.name}</h3>
        <form id="bank-txn-form">
            <label for="bank-txn-date">Date</label>
            <input type="date" id="bank-txn-date" value="${new Date().toISOString().split('T')[0]}">
            <label for="bank-txn-amount">Amount (₹)</label>
            <input type="number" id="bank-txn-amount" min="0" step="0.01" required>
            <label for="bank-txn-desc">Description</label>
            <input type="text" id="bank-txn-desc" placeholder="Optional">
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save</button>
                <button type="button" class="small-btn" id="cancel-bank-txn">Cancel</button>
            </div>
        </form>
    `;
    openModal(html);
    document.getElementById('cancel-bank-txn').addEventListener('click', closeModal);
    document.getElementById('bank-txn-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('bank-txn-amount').value);
        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid amount.');
            return;
        }
        if (type === 'deposit') {
            acc.balance = (acc.balance || 0) + amount;
        } else {
            if (acc.balance < amount) {
                alert('Insufficient balance for withdrawal.');
                return;
            }
            acc.balance -= amount;
        }
        // Save transaction record
        acc.transactions = acc.transactions || [];
        acc.transactions.push({
            type: type,
            date: document.getElementById('bank-txn-date').value,
            amount: amount,
            description: document.getElementById('bank-txn-desc').value.trim()
        });
        AppData.bankAccounts[index] = acc;
        saveData();
        renderBanking();
        renderDashboard();
        closeModal();
        alert('Transaction recorded successfully!');
    });
}

// ================== Recurring Invoices Module ==================
function renderRecurringInvoices() {
    const tbody = document.querySelector('#recurring-invoice-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.recurringInvoices.forEach((tmpl, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${tmpl.number}</td>
            <td>${tmpl.customerName}</td>
            <td>${tmpl.frequency}</td>
            <td>${tmpl.nextDate || tmpl.startDate}</td>
            <td>${tmpl.total.toFixed(2)}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    // Handle actions
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showRecurringInvoiceDetails(AppData.recurringInvoices[idx]);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this recurring invoice?')) {
                    AppData.recurringInvoices.splice(idx, 1);
                    saveData();
                    renderRecurringInvoices();
                }
            }
        });
    });
}

function showAddRecurringInvoiceForm() {
    if (AppData.customers.length === 0 || AppData.items.length === 0) {
        alert('Please ensure customers and items exist before creating a recurring invoice.');
        return;
    }
    // Options for customer select
    let customerOptions = '';
    AppData.customers.forEach((cust, idx) => {
        customerOptions += `<option value="${idx}">${cust.name}</option>`;
    });
    // Options for items
    let itemOptions = '';
    AppData.items.forEach((item, idx) => {
        itemOptions += `<option value="${idx}">${item.name} (₹${item.price})</option>`;
    });
    const today = new Date().toISOString().split('T')[0];
    const html = `
        <h3>Create Recurring Invoice</h3>
        <form id="rec-invoice-form">
            <label for="rec-invoice-customer">Customer</label>
            <select id="rec-invoice-customer">${customerOptions}</select>
            <label for="rec-invoice-start-date">Start Date</label>
            <input type="date" id="rec-invoice-start-date" value="${today}">
            <label for="rec-invoice-frequency">Frequency</label>
            <select id="rec-invoice-frequency">
                <option value="Monthly">Monthly</option>
                <option value="Weekly">Weekly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
            </select>
            <h4>Items</h4>
            <div id="rec-invoice-items"></div>
            <button type="button" class="small-btn" id="add-rec-invoice-item">Add Item</button>
            <label for="rec-invoice-gst-rate">GST Rate (%)</label>
            <select id="rec-invoice-gst-rate">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
            </select>
            <p>Subtotal: ₹<span id="rec-invoice-subtotal">0.00</span></p>
            <p>GST Amount: ₹<span id="rec-invoice-gst-amount">0.00</span></p>
            <p>Total: ₹<span id="rec-invoice-total">0.00</span></p>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save</button>
                <button type="button" class="small-btn" id="cancel-rec-invoice">Cancel</button>
            </div>
        </form>
    `;
    openModal(html);
    // Add first item row
    const container = document.getElementById('rec-invoice-items');
    const subtotalSpan = document.getElementById('rec-invoice-subtotal');
    const gstAmountSpan = document.getElementById('rec-invoice-gst-amount');
    const totalSpan = document.getElementById('rec-invoice-total');
    const optionsHTML = itemOptions;
    addRecInvoiceItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, totalSpan);
    document.getElementById('add-rec-invoice-item').addEventListener('click', () => {
        addRecInvoiceItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, totalSpan);
    });
    document.getElementById('cancel-rec-invoice').addEventListener('click', closeModal);
    // Update totals when GST rate changes
    document.getElementById('rec-invoice-gst-rate').addEventListener('change', () => {
        updateRecInvoiceTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    document.getElementById('rec-invoice-form').addEventListener('submit', (e) => {
        e.preventDefault();
        // Collect items
        const itemRows = container.querySelectorAll('.rec-invoice-item-row');
        const recItems = [];
        let subtotal = 0;
        for (const row of itemRows) {
            const sel = row.querySelector('.rec-invoice-item-select');
            const qtyInput = row.querySelector('.rec-invoice-item-qty');
            const idx = parseInt(sel.value);
            const qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty <= 0) continue;
            const it = AppData.items[idx];
            const lineTotal = it.price * qty;
            recItems.push({ itemIndex: idx, quantity: qty, rate: it.price, total: lineTotal, name: it.name });
            subtotal += lineTotal;
        }
        if (recItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        const gstRate = parseFloat(document.getElementById('rec-invoice-gst-rate').value);
        const gstAmount = subtotal * (gstRate / 100);
        const total = subtotal + gstAmount;
        // Generate template number
        const tmplNum = generateDocumentNumber('RCI', AppData.recurringInvoices);
        const customerIndex = parseInt(document.getElementById('rec-invoice-customer').value);
        const frequency = document.getElementById('rec-invoice-frequency').value;
        const startDate = document.getElementById('rec-invoice-start-date').value;
        const nextDate = calculateNextDate(startDate, frequency);
        const tmpl = {
            number: tmplNum,
            customerName: AppData.customers[customerIndex].name,
            customerIndex: customerIndex,
            startDate: startDate,
            frequency: frequency,
            nextDate: nextDate,
            items: recItems,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: total
        };
        AppData.recurringInvoices.push(tmpl);
        saveData();
        renderRecurringInvoices();
        closeModal();
        alert('Recurring invoice template created successfully!');
    });
}

// Add row for recurring invoice items
function addRecInvoiceItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, totalSpan) {
    const row = document.createElement('div');
    row.classList.add('rec-invoice-item-row');
    row.innerHTML = `
        <select class="rec-invoice-item-select">${optionsHTML}</select>
        <input type="number" class="rec-invoice-item-qty" min="1" value="1" style="width:60px;">
        <button type="button" class="small-btn remove-rec-invoice-item">&times;</button>
    `;
    container.appendChild(row);
    // Remove button event
    row.querySelector('.remove-rec-invoice-item').addEventListener('click', () => {
        row.remove();
        updateRecInvoiceTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    // Change events
    row.querySelector('.rec-invoice-item-select').addEventListener('change', () => {
        updateRecInvoiceTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    row.querySelector('.rec-invoice-item-qty').addEventListener('input', () => {
        updateRecInvoiceTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    updateRecInvoiceTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
}

// Update totals for recurring invoice
function updateRecInvoiceTotal(container, subtotalSpan, gstAmountSpan, totalSpan) {
    let subtotal = 0;
    const rows = container.querySelectorAll('.rec-invoice-item-row');
    rows.forEach(row => {
        const idx = parseInt(row.querySelector('.rec-invoice-item-select').value);
        const qty = parseInt(row.querySelector('.rec-invoice-item-qty').value);
        if (!isNaN(idx) && !isNaN(qty) && qty > 0) {
            const item = AppData.items[idx];
            subtotal += item.price * qty;
        }
    });
    const gstRate = parseFloat(document.getElementById('rec-invoice-gst-rate').value);
    const gstAmount = subtotal * (gstRate / 100);
    const total = subtotal + gstAmount;
    subtotalSpan.textContent = subtotal.toFixed(2);
    gstAmountSpan.textContent = gstAmount.toFixed(2);
    totalSpan.textContent = total.toFixed(2);
}

// Display recurring invoice details
function showRecurringInvoiceDetails(tmpl) {
    // Use invoice display template but show recurrence details
    let itemsHTML = '';
    tmpl.items.forEach(item => {
        itemsHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${item.rate.toFixed(2)}</td>
                <td>${(item.rate * item.quantity).toFixed(2)}</td>
            </tr>
        `;
    });
    const html = `
        <h3>Recurring Invoice Template</h3>
        <p><strong>Template No:</strong> ${tmpl.number}</p>
        <p><strong>Customer:</strong> ${tmpl.customerName}</p>
        <p><strong>Frequency:</strong> ${tmpl.frequency}</p>
        <p><strong>Next Invoice Date:</strong> ${tmpl.nextDate || tmpl.startDate}</p>
        <table class="detail-table">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                ${itemsHTML}
            </tbody>
            <tfoot>
                <tr><td colspan="3">Subtotal</td><td>₹${tmpl.subtotal.toFixed(2)}</td></tr>
                <tr><td colspan="3">GST (${tmpl.gstRate}%)</td><td>₹${tmpl.gstAmount.toFixed(2)}</td></tr>
                <tr><td colspan="3">Total</td><td>₹${tmpl.total.toFixed(2)}</td></tr>
            </tfoot>
        </table>
        <div style="text-align:right; margin-top:1rem;">
            <button class="primary-btn" id="close-rec-invoice-detail">Close</button>
        </div>
    `;
    openModal(html);
    document.getElementById('close-rec-invoice-detail').addEventListener('click', closeModal);
}

// Calculate next date based on frequency
function calculateNextDate(startDate, frequency) {
    const date = new Date(startDate);
    switch (frequency) {
        case 'Weekly':
            date.setDate(date.getDate() + 7);
            break;
        case 'Monthly':
            date.setMonth(date.getMonth() + 1);
            break;
        case 'Quarterly':
            date.setMonth(date.getMonth() + 3);
            break;
        case 'Yearly':
            date.setFullYear(date.getFullYear() + 1);
            break;
    }
    return date.toISOString().split('T')[0];
}

// ================== Recurring Bills Module ==================
function renderRecurringBills() {
    const tbody = document.querySelector('#recurring-bill-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    AppData.recurringBills.forEach((tmpl, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${tmpl.number}</td>
            <td>${tmpl.supplierName}</td>
            <td>${tmpl.frequency}</td>
            <td>${tmpl.nextDate || tmpl.startDate}</td>
            <td>${tmpl.total.toFixed(2)}</td>
            <td>
                <button class="small-btn" data-action="view" data-index="${index}">View</button>
                <button class="small-btn" data-action="delete" data-index="${index}">Delete</button>
            </td>`;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-index'));
            const action = btn.getAttribute('data-action');
            if (action === 'view') {
                showRecurringBillDetails(AppData.recurringBills[idx]);
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this recurring bill?')) {
                    AppData.recurringBills.splice(idx, 1);
                    saveData();
                    renderRecurringBills();
                }
            }
        });
    });
}

function showAddRecurringBillForm() {
    if (AppData.customers.length === 0 || AppData.items.length === 0) {
        alert('Please ensure suppliers and items exist before creating a recurring bill.');
        return;
    }
    // In this simple implementation, suppliers are stored in customers list too; they can be flagged separately if needed
    let supplierOptions = '';
    AppData.customers.forEach((cust, idx) => {
        supplierOptions += `<option value="${idx}">${cust.name}</option>`;
    });
    let itemOptions = '';
    AppData.items.forEach((item, idx) => {
        itemOptions += `<option value="${idx}">${item.name} (₹${item.price})</option>`;
    });
    const today = new Date().toISOString().split('T')[0];
    const html = `
        <h3>Create Recurring Bill</h3>
        <form id="rec-bill-form">
            <label for="rec-bill-supplier">Supplier</label>
            <select id="rec-bill-supplier">${supplierOptions}</select>
            <label for="rec-bill-start-date">Start Date</label>
            <input type="date" id="rec-bill-start-date" value="${today}">
            <label for="rec-bill-frequency">Frequency</label>
            <select id="rec-bill-frequency">
                <option value="Monthly">Monthly</option>
                <option value="Weekly">Weekly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Yearly">Yearly</option>
            </select>
            <h4>Items</h4>
            <div id="rec-bill-items"></div>
            <button type="button" class="small-btn" id="add-rec-bill-item">Add Item</button>
            <label for="rec-bill-gst-rate">GST Rate (%)</label>
            <select id="rec-bill-gst-rate">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
            </select>
            <p>Subtotal: ₹<span id="rec-bill-subtotal">0.00</span></p>
            <p>GST Amount: ₹<span id="rec-bill-gst-amount">0.00</span></p>
            <p>Total: ₹<span id="rec-bill-total">0.00</span></p>
            <div style="margin-top:1rem; text-align:right;">
                <button type="submit" class="primary-btn">Save</button>
                <button type="button" class="small-btn" id="cancel-rec-bill">Cancel</button>
            </div>
        </form>
    `;
    openModal(html);
    const container = document.getElementById('rec-bill-items');
    const subtotalSpan = document.getElementById('rec-bill-subtotal');
    const gstAmountSpan = document.getElementById('rec-bill-gst-amount');
    const totalSpan = document.getElementById('rec-bill-total');
    const optionsHTML = itemOptions;
    addRecBillItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, totalSpan);
    document.getElementById('add-rec-bill-item').addEventListener('click', () => {
        addRecBillItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, totalSpan);
    });
    document.getElementById('cancel-rec-bill').addEventListener('click', closeModal);
    document.getElementById('rec-bill-gst-rate').addEventListener('change', () => {
        updateRecBillTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    document.getElementById('rec-bill-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const itemRows = container.querySelectorAll('.rec-bill-item-row');
        const recItems = [];
        let subtotal = 0;
        for (const row of itemRows) {
            const sel = row.querySelector('.rec-bill-item-select');
            const qtyInput = row.querySelector('.rec-bill-item-qty');
            const idx = parseInt(sel.value);
            const qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty <= 0) continue;
            const it = AppData.items[idx];
            const lineTotal = it.price * qty;
            recItems.push({ itemIndex: idx, quantity: qty, rate: it.price, total: lineTotal, name: it.name });
            subtotal += lineTotal;
        }
        if (recItems.length === 0) {
            alert('Please add at least one item.');
            return;
        }
        const gstRate = parseFloat(document.getElementById('rec-bill-gst-rate').value);
        const gstAmount = subtotal * (gstRate / 100);
        const total = subtotal + gstAmount;
        const tmplNum = generateDocumentNumber('RCB', AppData.recurringBills);
        const supplierIndex = parseInt(document.getElementById('rec-bill-supplier').value);
        const frequency = document.getElementById('rec-bill-frequency').value;
        const startDate = document.getElementById('rec-bill-start-date').value;
        const nextDate = calculateNextDate(startDate, frequency);
        const tmpl = {
            number: tmplNum,
            supplierName: AppData.customers[supplierIndex].name,
            supplierIndex: supplierIndex,
            startDate: startDate,
            frequency: frequency,
            nextDate: nextDate,
            items: recItems,
            subtotal: subtotal,
            gstRate: gstRate,
            gstAmount: gstAmount,
            total: total
        };
        AppData.recurringBills.push(tmpl);
        saveData();
        renderRecurringBills();
        closeModal();
        alert('Recurring bill template created successfully!');
    });
}

function addRecBillItemRow(container, optionsHTML, subtotalSpan, gstAmountSpan, totalSpan) {
    const row = document.createElement('div');
    row.classList.add('rec-bill-item-row');
    row.innerHTML = `
        <select class="rec-bill-item-select">${optionsHTML}</select>
        <input type="number" class="rec-bill-item-qty" min="1" value="1" style="width:60px;">
        <button type="button" class="small-btn remove-rec-bill-item">&times;</button>
    `;
    container.appendChild(row);
    row.querySelector('.remove-rec-bill-item').addEventListener('click', () => {
        row.remove();
        updateRecBillTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    row.querySelector('.rec-bill-item-select').addEventListener('change', () => {
        updateRecBillTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    row.querySelector('.rec-bill-item-qty').addEventListener('input', () => {
        updateRecBillTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
    });
    updateRecBillTotal(container, subtotalSpan, gstAmountSpan, totalSpan);
}

function updateRecBillTotal(container, subtotalSpan, gstAmountSpan, totalSpan) {
    let subtotal = 0;
    const rows = container.querySelectorAll('.rec-bill-item-row');
    rows.forEach(row => {
        const idx = parseInt(row.querySelector('.rec-bill-item-select').value);
        const qty = parseInt(row.querySelector('.rec-bill-item-qty').value);
        if (!isNaN(idx) && !isNaN(qty) && qty > 0) {
            const item = AppData.items[idx];
            subtotal += item.price * qty;
        }
    });
    const gstRate = parseFloat(document.getElementById('rec-bill-gst-rate').value);
    const gstAmount = subtotal * (gstRate / 100);
    const total = subtotal + gstAmount;
    subtotalSpan.textContent = subtotal.toFixed(2);
    gstAmountSpan.textContent = gstAmount.toFixed(2);
    totalSpan.textContent = total.toFixed(2);
}

function showRecurringBillDetails(tmpl) {
    let itemsHTML = '';
    tmpl.items.forEach(item => {
        itemsHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${item.rate.toFixed(2)}</td>
                <td>${(item.rate * item.quantity).toFixed(2)}</td>
            </tr>
        `;
    });
    const html = `
        <h3>Recurring Bill Template</h3>
        <p><strong>Template No:</strong> ${tmpl.number}</p>
        <p><strong>Supplier:</strong> ${tmpl.supplierName}</p>
        <p><strong>Frequency:</strong> ${tmpl.frequency}</p>
        <p><strong>Next Bill Date:</strong> ${tmpl.nextDate || tmpl.startDate}</p>
        <table class="detail-table">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                ${itemsHTML}
            </tbody>
            <tfoot>
                <tr><td colspan="3">Subtotal</td><td>₹${tmpl.subtotal.toFixed(2)}</td></tr>
                <tr><td colspan="3">GST (${tmpl.gstRate}%)</td><td>₹${tmpl.gstAmount.toFixed(2)}</td></tr>
                <tr><td colspan="3">Total</td><td>₹${tmpl.total.toFixed(2)}</td></tr>
            </tfoot>
        </table>
        <div style="text-align:right; margin-top:1rem;">
            <button class="primary-btn" id="close-rec-bill-detail">Close</button>
        </div>
    `;
    openModal(html);
    document.getElementById('close-rec-bill-detail').addEventListener('click', closeModal);
}
