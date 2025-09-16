// Expense Tracker Pro - Advanced JavaScript Implementation

// Global state
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let currentEditingId = null;
let isEditingMode = false;
let appType = null; // 'household' or 'business'

// Categories for different app types
const CATEGORIES = {
    household: {
        expense: [
            'Food & Dining', 'Groceries', 'Transportation', 'Shopping', 
            'Entertainment', 'Bills & Utilities', 'Healthcare', 'Travel', 
            'Education', 'Personal Care', 'Home & Garden', 'Insurance', 'Other'
        ],
        income: [
            'Salary', 'Freelance', 'Part-time Job', 'Investment Returns',
            'Gift Money', 'Bonus', 'Refund', 'Side Business', 'Other'
        ]
    },
    business: {
        expense: [
            'Inventory/Stock', 'Raw Materials', 'Equipment', 'Rent/Utilities',
            'Employee Salaries', 'Marketing', 'Transportation/Delivery', 
            'Professional Services', 'Insurance', 'Maintenance', 'Office Supplies',
            'Taxes & Fees', 'Other'
        ],
        income: [
            'Sales Revenue', 'Service Income', 'Product Sales', 'Consultation',
            'Commission', 'Investment Income', 'Rental Income', 'Other Revenue'
        ]
    }
};

// Terminology based on app type
const TERMINOLOGY = {
    household: {
        incomeLabel: 'Monthly Income',
        incomeTitle: 'Set Your Monthly Income',
        incomeSubtext: "Let's start by setting up your monthly income",
        incomeButton: 'Monthly Income',
        dashboardIncome: 'Monthly Income',
        addIncomeBtn: 'Add Income',
        addExpenseBtn: 'Add Expense'
    },
    business: {
        incomeLabel: 'Monthly Revenue Target',
        incomeTitle: 'Set Your Monthly Revenue Target',
        incomeSubtext: "Let's start by setting up your monthly revenue target",
        incomeButton: 'Revenue Target',
        dashboardIncome: 'Revenue Target',
        addIncomeBtn: 'Add Revenue',
        addExpenseBtn: 'Add Expense'
    }
};

// Legacy categories for backwards compatibility
const EXPENSE_CATEGORIES = CATEGORIES.household.expense;
const INCOME_CATEGORIES = CATEGORIES.household.income;

// Data structure
const STORAGE_KEYS = {
    SALARY: 'expense_tracker_salary',
    TRANSACTIONS: 'expense_tracker_transactions',
    APP_TYPE: 'expense_tracker_app_type'
};

// DOM elements with error checking
const getElement = (id) => {
    const element = document.getElementById(id);
    if (!element) {
        console.error(`Element with id '${id}' not found`);
    }
    return element;
};

const elements = {
    loadingScreen: getElement('loadingScreen'),
    appTypeModal: getElement('appTypeModal'),
    householdOption: getElement('householdOption'),
    businessOption: getElement('businessOption'),
    salaryModal: getElement('salaryModal'),
    salaryModalTitle: getElement('salaryModalTitle'),
    salaryModalSubtext: getElement('salaryModalSubtext'),
    salaryInputLabel: getElement('salaryInputLabel'),
    mainApp: getElement('mainApp'),
    salaryInput: getElement('salaryInput'),
    setSalaryBtn: getElement('setSalaryBtn'),
    editSalaryBtn: getElement('editSalaryBtn'),
    salaryAmount: getElement('salaryAmount'),
    spentAmount: getElement('spentAmount'),
    earnedAmount: getElement('earnedAmount'),
    balanceAmount: getElement('balanceAmount'),
    currentMonth: getElement('currentMonth'),
    monthStats: getElement('monthStats'),
    prevMonth: getElement('prevMonth'),
    nextMonth: getElement('nextMonth'),
    addExpenseBtn: getElement('addExpenseBtn'),
    addIncomeBtn: getElement('addIncomeBtn'),
    transactionModal: getElement('transactionModal'),
    modalTitle: getElement('modalTitle'),
    transactionForm: getElement('transactionForm'),
    transactionAmount: getElement('transactionAmount'),
    transactionCategory: getElement('transactionCategory'),
    transactionDescription: getElement('transactionDescription'),
    transactionDate: getElement('transactionDate'),
    closeModal: getElement('closeModal'),
    cancelTransaction: getElement('cancelTransaction'),
    saveTransaction: getElement('saveTransaction'),
    transactionsList: getElement('transactionsList'),
    emptyState: getElement('emptyState')
};

// Utility functions
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(amount).replace(/^₹/, '₹');
};

const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

const getMonthName = (month, year) => {
    return new Date(year, month).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric'
    });
};

const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Data management
const saveToStorage = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const getFromStorage = (key, defaultValue = null) => {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        console.error('Error loading data:', error);
        return defaultValue;
    }
};

const getSalary = () => {
    return getFromStorage(STORAGE_KEYS.SALARY, 0);
};

const setSalary = (amount) => {
    saveToStorage(STORAGE_KEYS.SALARY, amount);
};

const getTransactions = () => {
    return getFromStorage(STORAGE_KEYS.TRANSACTIONS, []);
};

const saveTransactions = (transactions) => {
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
};

// App type management
const getAppType = () => {
    return getFromStorage(STORAGE_KEYS.APP_TYPE, null);
};

const setAppType = (type) => {
    appType = type;
    saveToStorage(STORAGE_KEYS.APP_TYPE, type);
    updateTerminology();
};

const updateTerminology = () => {
    if (!appType) return;
    
    const terms = TERMINOLOGY[appType];
    if (elements.salaryModalTitle) elements.salaryModalTitle.textContent = terms.incomeTitle;
    if (elements.salaryModalSubtext) elements.salaryModalSubtext.textContent = terms.incomeSubtext;
    if (elements.salaryInputLabel) elements.salaryInputLabel.textContent = terms.incomeLabel + ' (₹)';
    
    // Update dashboard labels
    const salaryCardTitle = document.querySelector('.salary-card h3');
    if (salaryCardTitle) salaryCardTitle.textContent = terms.dashboardIncome;
    
    // Update action buttons
    if (elements.addExpenseBtn && elements.addIncomeBtn) {
        elements.addExpenseBtn.innerHTML = `<span class="btn-icon">💸</span><span>${terms.addExpenseBtn}</span>`;
        elements.addIncomeBtn.innerHTML = `<span class="btn-icon">💰</span><span>${terms.addIncomeBtn}</span>`;
    }
};

// Transaction management
const addTransaction = (transaction) => {
    const transactions = getTransactions();
    transactions.push({
        ...transaction,
        id: generateId(),
        timestamp: Date.now()
    });
    saveTransactions(transactions);
};

const updateTransaction = (id, updatedData) => {
    const transactions = getTransactions();
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updatedData };
        saveTransactions(transactions);
    }
};

const deleteTransaction = (id) => {
    const transactions = getTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    saveTransactions(filtered);
};

// Analytics
const getMonthlyStats = (month, year) => {
    const transactions = getTransactions();
    const monthlyTransactions = transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === month && date.getFullYear() === year;
    });

    const stats = {
        totalTransactions: monthlyTransactions.length,
        totalSpent: 0,
        totalEarned: 0,
        transactions: monthlyTransactions
    };

    monthlyTransactions.forEach(t => {
        if (t.type === 'expense') {
            stats.totalSpent += t.amount;
        } else {
            stats.totalEarned += t.amount;
        }
    });

    const salary = getSalary();
    stats.balance = salary + stats.totalEarned - stats.totalSpent;

    return stats;
};

// UI Updates
const updateDashboard = () => {
    const stats = getMonthlyStats(currentMonth, currentYear);
    const salary = getSalary();

    // Animate number changes
    const animateValue = (element, start, end, duration = 500) => {
        const startTime = performance.now();
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const current = start + (end - start) * progress;
            element.textContent = formatCurrency(current);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    };

    // Get current values to animate from
    const getCurrentValue = (element) => {
        const text = element.textContent.replace(/[₹,]/g, '');
        return parseFloat(text) || 0;
    };

    animateValue(elements.salaryAmount, getCurrentValue(elements.salaryAmount), salary);
    animateValue(elements.spentAmount, getCurrentValue(elements.spentAmount), stats.totalSpent);
    animateValue(elements.earnedAmount, getCurrentValue(elements.earnedAmount), stats.totalEarned);
    animateValue(elements.balanceAmount, getCurrentValue(elements.balanceAmount), stats.balance);

    // Update balance color
    elements.balanceAmount.style.color = stats.balance >= 0 ? '#10b981' : '#ef4444';
};

const updateMonthDisplay = () => {
    const monthName = getMonthName(currentMonth, currentYear);
    const stats = getMonthlyStats(currentMonth, currentYear);
    
    elements.currentMonth.textContent = monthName;
    elements.monthStats.textContent = `${stats.totalTransactions} transactions`;
};

const groupTransactionsByDate = (transactions) => {
    const groups = {};
    
    transactions.forEach(transaction => {
        const date = transaction.date;
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(transaction);
    });

    // Sort dates descending (newest first)
    const sortedDates = Object.keys(groups).sort((a, b) => new Date(b) - new Date(a));
    
    return sortedDates.map(date => ({
        date,
        transactions: groups[date].sort((a, b) => b.timestamp - a.timestamp)
    }));
};

const renderTransactions = () => {
    const stats = getMonthlyStats(currentMonth, currentYear);
    const groupedTransactions = groupTransactionsByDate(stats.transactions);

    if (groupedTransactions.length === 0) {
        elements.transactionsList.innerHTML = `
            <div id="emptyState" class="empty-state">
                <div class="empty-icon">📊</div>
                <h3>No transactions yet</h3>
                <p>Start by adding your first expense or income for ${getMonthName(currentMonth, currentYear)}</p>
            </div>
        `;
        return;
    }

    const html = groupedTransactions.map(group => {
        const dateTotal = group.transactions.reduce((sum, t) => {
            return sum + (t.type === 'expense' ? -t.amount : t.amount);
        }, 0);

        const transactionItems = group.transactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-category">${transaction.category}</div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'expense' ? '-' : '+'}${formatCurrency(transaction.amount)}
                </div>
                <div class="transaction-actions">
                    <button class="action-btn-sm edit-btn" onclick="editTransaction('${transaction.id}')">Edit</button>
                    <button class="action-btn-sm delete-btn" onclick="confirmDeleteTransaction('${transaction.id}')">Delete</button>
                </div>
            </div>
        `).join('');

        return `
            <div class="date-group expanded" data-date="${group.date}">
                <div class="date-header" onclick="toggleDateGroup('${group.date}')">
                    <div class="date-title">${formatDate(group.date)}</div>
                    <div class="date-summary">
                        <span class="date-total" style="color: ${dateTotal >= 0 ? '#10b981' : '#ef4444'}">
                            ${dateTotal >= 0 ? '+' : ''}${formatCurrency(dateTotal)}
                        </span>
                        <span class="expand-icon">▼</span>
                    </div>
                </div>
                <div class="transaction-items">
                    ${transactionItems}
                </div>
            </div>
        `;
    }).join('');

    elements.transactionsList.innerHTML = html;
    
    // Animate in
    const dateGroups = elements.transactionsList.querySelectorAll('.date-group');
    dateGroups.forEach((group, index) => {
        group.style.opacity = '0';
        group.style.transform = 'translateY(20px)';
        setTimeout(() => {
            group.style.opacity = '1';
            group.style.transform = 'translateY(0)';
            group.style.transition = 'all 0.3s ease';
        }, index * 100);
    });
};

// Event handlers
const toggleDateGroup = (date) => {
    const dateGroup = document.querySelector(`[data-date="${date}"]`);
    if (dateGroup) {
        dateGroup.classList.toggle('expanded');
    }
};

const showSalaryModal = () => {
    const currentSalary = getSalary();
    elements.salaryInput.value = currentSalary || '';
    elements.salaryModal.classList.remove('hidden');
    elements.salaryInput.focus();
};

const hideSalaryModal = () => {
    elements.salaryModal.classList.add('hidden');
};

const handleSalarySubmit = () => {
    if (!elements.salaryInput) {
        console.error('Salary input element not found');
        return;
    }
    
    const salaryValue = elements.salaryInput.value.trim();
    if (!salaryValue) {
        alert('Please enter a salary amount');
        elements.salaryInput.focus();
        return;
    }
    
    const salary = parseFloat(salaryValue);
    if (isNaN(salary) || salary < 0) {
        alert('Please enter a valid salary amount (must be 0 or greater)');
        elements.salaryInput.focus();
        return;
    }
    
    if (salary > 10000000) {
        alert('Salary amount seems unusually high. Please check and try again.');
        elements.salaryInput.focus();
        return;
    }
    
    setSalary(salary);
    hideSalaryModal();
    updateDashboard();
    updateMonthDisplay();
    renderTransactions();
    
    // Show main app if first time
    if (elements.mainApp && elements.mainApp.classList.contains('hidden')) {
        elements.mainApp.classList.remove('hidden');
        elements.mainApp.classList.add('fade-in');
    }
    
    showToast('Salary updated successfully!', 'success');
};

const showTransactionModal = (type, transaction = null) => {
    isEditingMode = !!transaction;
    currentEditingId = transaction ? transaction.id : null;
    
    // Set modal title based on app type
    const typeLabel = appType === 'business' && type === 'income' ? 'Revenue' : type.charAt(0).toUpperCase() + type.slice(1);
    elements.modalTitle.textContent = isEditingMode 
        ? `Edit ${typeLabel}`
        : `Add ${typeLabel}`;

    // Populate categories based on app type
    const categories = appType && CATEGORIES[appType] ? CATEGORIES[appType][type] : (type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES);
    elements.transactionCategory.innerHTML = categories.map(cat => 
        `<option value="${cat}">${cat}</option>`
    ).join('');

    // Set form values
    if (transaction) {
        elements.transactionAmount.value = transaction.amount;
        elements.transactionCategory.value = transaction.category;
        elements.transactionDescription.value = transaction.description;
        elements.transactionDate.value = transaction.date;
    } else {
        elements.transactionForm.reset();
        elements.transactionDate.value = new Date().toISOString().split('T')[0];
    }

    // Store transaction type
    elements.transactionForm.dataset.type = type;
    
    elements.transactionModal.classList.remove('hidden');
    elements.transactionAmount.focus();
};

const hideTransactionModal = () => {
    elements.transactionModal.classList.add('hidden');
    currentEditingId = null;
    isEditingMode = false;
};

const handleTransactionSubmit = (e) => {
    e.preventDefault();
    
    // Validate form elements exist
    if (!elements.transactionForm || !elements.transactionAmount || !elements.transactionCategory || 
        !elements.transactionDescription || !elements.transactionDate) {
        alert('Form elements not found. Please refresh the page.');
        return;
    }
    
    const type = elements.transactionForm.dataset.type;
    const amountValue = elements.transactionAmount.value.trim();
    const category = elements.transactionCategory.value;
    const description = elements.transactionDescription.value.trim();
    const date = elements.transactionDate.value;

    // Validate type
    if (!type || (type !== 'expense' && type !== 'income')) {
        alert('Invalid transaction type. Please try again.');
        return;
    }

    // Validate amount
    if (!amountValue) {
        alert('Please enter an amount');
        elements.transactionAmount.focus();
        return;
    }

    const amount = parseFloat(amountValue);
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount greater than 0');
        elements.transactionAmount.focus();
        return;
    }

    if (amount > 1000000) {
        alert('Amount seems unusually high. Please check and try again.');
        elements.transactionAmount.focus();
        return;
    }

    // Validate category
    if (!category) {
        alert('Please select a category');
        elements.transactionCategory.focus();
        return;
    }

    // Validate description
    if (!description) {
        alert('Please enter a description');
        elements.transactionDescription.focus();
        return;
    }

    if (description.length > 100) {
        alert('Description is too long. Please keep it under 100 characters.');
        elements.transactionDescription.focus();
        return;
    }

    // Validate date
    if (!date) {
        alert('Please select a date');
        elements.transactionDate.focus();
        return;
    }

    const selectedDate = new Date(date);
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(today.getFullYear() + 1);

    if (selectedDate < oneYearAgo || selectedDate > oneYearFromNow) {
        alert('Please select a date within the last year or next year');
        elements.transactionDate.focus();
        return;
    }

    const transactionData = {
        type,
        amount,
        category,
        description,
        date
    };

    try {
        if (isEditingMode && currentEditingId) {
            updateTransaction(currentEditingId, transactionData);
            showToast('Transaction updated successfully!', 'success');
        } else {
            addTransaction(transactionData);
            showToast('Transaction added successfully!', 'success');
        }

        hideTransactionModal();
        updateDashboard();
        renderTransactions();
    } catch (error) {
        console.error('Error saving transaction:', error);
        alert('Failed to save transaction. Please try again.');
    }
};

const editTransaction = (id) => {
    const transactions = getTransactions();
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
        showTransactionModal(transaction.type, transaction);
    }
};

const confirmDeleteTransaction = (id) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
        deleteTransaction(id);
        updateDashboard();
        renderTransactions();
        showToast('Transaction deleted!', 'error');
    }
};

const navigateMonth = (direction) => {
    if (direction === 'prev') {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
    } else {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
    }
    
    updateMonthDisplay();
    updateDashboard();
    renderTransactions();
};

const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Add toast animations to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);

// App type selection handlers
const selectAppType = (type) => {
    // Remove previous selections
    const allCards = document.querySelectorAll('.app-type-card');
    allCards.forEach(card => card.classList.remove('selected'));
    
    // Select current type
    const selectedCard = type === 'household' ? elements.householdOption : elements.businessOption;
    if (selectedCard) selectedCard.classList.add('selected');
    
    // Set app type and continue to salary setup after short delay
    setTimeout(() => {
        setAppType(type);
        hideAppTypeModal();
        showSalaryModal();
    }, 500);
};

const showAppTypeModal = () => {
    if (elements.appTypeModal) {
        elements.appTypeModal.classList.remove('hidden');
    }
};

const hideAppTypeModal = () => {
    if (elements.appTypeModal) {
        elements.appTypeModal.classList.add('hidden');
    }
};

// Event listeners with error checking
const setupEventListeners = () => {
    // App type selection
    if (elements.householdOption) {
        elements.householdOption.addEventListener('click', () => selectAppType('household'));
    }
    if (elements.businessOption) {
        elements.businessOption.addEventListener('click', () => selectAppType('business'));
    }
    // Salary modal
    if (elements.setSalaryBtn) {
        elements.setSalaryBtn.addEventListener('click', handleSalarySubmit);
    }
    if (elements.editSalaryBtn) {
        elements.editSalaryBtn.addEventListener('click', showSalaryModal);
    }
    if (elements.salaryInput) {
        elements.salaryInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSalarySubmit();
        });
    }

    // Month navigation
    if (elements.prevMonth) {
        elements.prevMonth.addEventListener('click', () => navigateMonth('prev'));
    }
    if (elements.nextMonth) {
        elements.nextMonth.addEventListener('click', () => navigateMonth('next'));
    }

    // Add transaction buttons
    if (elements.addExpenseBtn) {
        elements.addExpenseBtn.addEventListener('click', () => showTransactionModal('expense'));
    }
    if (elements.addIncomeBtn) {
        elements.addIncomeBtn.addEventListener('click', () => showTransactionModal('income'));
    }

    // Transaction modal
    if (elements.closeModal) {
        elements.closeModal.addEventListener('click', hideTransactionModal);
    }
    if (elements.cancelTransaction) {
        elements.cancelTransaction.addEventListener('click', hideTransactionModal);
    }
    if (elements.transactionForm) {
        elements.transactionForm.addEventListener('submit', handleTransactionSubmit);
    }

    // Close modals on backdrop click
    if (elements.appTypeModal) {
        elements.appTypeModal.addEventListener('click', (e) => {
            if (e.target === elements.appTypeModal) hideAppTypeModal();
        });
    }
    if (elements.salaryModal) {
        elements.salaryModal.addEventListener('click', (e) => {
            if (e.target === elements.salaryModal) hideSalaryModal();
        });
    }
    if (elements.transactionModal) {
        elements.transactionModal.addEventListener('click', (e) => {
            if (e.target === elements.transactionModal) hideTransactionModal();
        });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (elements.salaryModal && !elements.salaryModal.classList.contains('hidden')) {
                hideSalaryModal();
            }
            if (elements.transactionModal && !elements.transactionModal.classList.contains('hidden')) {
                hideTransactionModal();
            }
        }
    });
};

// Initialization
const init = () => {
    setupEventListeners();
    
    // Hide loading screen after animation
    setTimeout(() => {
        elements.loadingScreen.classList.add('hidden');
        
        // Check if app type and salary are set
        appType = getAppType();
        const salary = getSalary();
        
        if (!appType) {
            // Show app type selection
            showAppTypeModal();
        } else if (salary > 0) {
            // Both app type and salary are set, show main app
            updateTerminology();
            elements.mainApp.classList.remove('hidden');
            elements.mainApp.classList.add('fade-in');
            updateDashboard();
            updateMonthDisplay();
            renderTransactions();
        } else {
            // App type is set but not salary
            updateTerminology();
            showSalaryModal();
        }
    }, 2500);
};

// Global functions for onclick handlers
window.toggleDateGroup = toggleDateGroup;
window.editTransaction = editTransaction;
window.confirmDeleteTransaction = confirmDeleteTransaction;

// Start the app
document.addEventListener('DOMContentLoaded', init);