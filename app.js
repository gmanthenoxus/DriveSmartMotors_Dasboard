/**
 * DriveSmart Motors - Main Application Logic
 * Handles common functionality across all pages
 */

// Global reference to Supabase client
let supabaseClient;

/**
 * Initialize the application
 * - Check Supabase configuration
 * - Verify authentication
 * - Set up logout handler
 */
async function initApp() {
    // Get Supabase client from config
    supabaseClient = window.supabaseClient;
    
    // Check if Supabase is configured
    if (!window.supabaseConfig.isConfigured()) {
        showConfigWarning();
        return false;
    }
    
    // Check authentication (skip for login page)
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage !== 'login.html' && currentPage !== '') {
        const user = await window.supabaseConfig.getCurrentUser();
        if (!user) {
            // User not logged in, redirect to login
            // Uncomment the line below to enforce authentication
            // window.location.href = 'login.html';
            // return false;
        }
    }
    
    // Set up logout button
    setupLogoutHandler();
    
    return true;
}

/**
 * Show warning when Supabase is not configured
 */
function showConfigWarning() {
    const warning = document.createElement('div');
    warning.className = 'alert alert-warning';
    warning.style.cssText = 'position: fixed; top: 80px; left: 50%; transform: translateX(-50%); z-index: 1000; max-width: 600px;';
    warning.innerHTML = `
        <strong>⚠️ Supabase Not Configured</strong><br>
        Please update <code>supabaseConfig.js</code> with your Supabase URL and Anon Key.
        <br><small>Find these in your Supabase project settings under API.</small>
    `;
    document.body.appendChild(warning);
}

/**
 * Set up logout button handler
 */
function setupLogoutHandler() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                await window.supabaseConfig.signOut();
            }
        });
    }
}

/**
 * Format currency values
 */
function formatCurrency(value) {
    if (value === null || value === undefined) return '-';
    return '£' + parseFloat(value).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

/**
 * Format date values
 */
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

/**
 * Generic function to display alerts
 */
function displayAlert(message, type = 'info', containerId = 'alertContainer') {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    }
}

/**
 * Generic table rendering function
 */
function renderTable(data, columns, containerId) {
    const container = document.getElementById(containerId);
    if (!container || !data || data.length === 0) {
        if (container) {
            container.innerHTML = '<p class="text-center" style="padding: 2rem;">No data available</p>';
        }
        return;
    }
    
    let html = '<table><thead><tr>';
    columns.forEach(col => {
        html += `<th>${col.label}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    data.forEach(row => {
        html += '<tr>';
        columns.forEach(col => {
            let value = getNestedValue(row, col.key);
            if (col.format) {
                value = col.format(value);
            }
            html += `<td>${value ?? '-'}</td>`;
        });
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Get nested object value by dot notation key
 */
function getNestedValue(obj, key) {
    return key.split('.').reduce((o, k) => (o && o[k] !== undefined) ? o[k] : null, obj);
}

/**
 * Debounce function for search inputs
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Export data to CSV
 */
function exportToCSV(data, filename) {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(h => {
            let val = row[h];
            if (typeof val === 'string' && val.includes(',')) {
                val = `"${val}"`;
            }
            return val ?? '';
        }).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

// Export functions for global use
window.initApp = initApp;
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.displayAlert = displayAlert;
window.renderTable = renderTable;
window.debounce = debounce;
window.exportToCSV = exportToCSV;

