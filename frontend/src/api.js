// Aarogyam Medical Billing API Client
const BASE_URL = '';

export function getToken() {
  return localStorage.getItem('aarogyam_token') || '';
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('aarogyam_token', token);
  } else {
    localStorage.removeItem('aarogyam_token');
  }
}

export function getCurrentUserFromStorage() {
  try {
    const raw = localStorage.getItem('aarogyam_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCurrentUserInStorage(user) {
  if (user) {
    localStorage.setItem('aarogyam_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('aarogyam_user');
  }
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    ...(options.headers || {})
  };

  // Only set application/json if body is not FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errMessage = (data && data.detail) || (data && data.error) || (data && data.message) || response.statusText;
    const error = new Error(errMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (username, password) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  }),
  getMe: () => request('/api/auth/me'),

  // Health
  checkHealth: () => request('/api/health'),

  // Medicines
  getMedicines: (search = '', category = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category && category !== 'All') params.append('category', category);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request(`/api/medicines${qs}`);
  },
  getMedicine: (id) => request(`/api/medicines/${id}`),
  getCategories: () => request('/api/medicines/categories'),
  createMedicine: (data) => request('/api/medicines', { method: 'POST', body: JSON.stringify(data) }),
  updateMedicine: (id, data) => request(`/api/medicines/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMedicine: (id) => request(`/api/medicines/${id}`, { method: 'DELETE' }),

  // Batches & FEFO
  getBatches: (medicineId = '') => request(`/api/batches${medicineId ? `?medicineId=${medicineId}` : ''}`),
  getFefoBatches: (medicineId) => request(`/api/batches/fefo/${medicineId}`),
  createBatch: (data) => request('/api/batches', { method: 'POST', body: JSON.stringify(data) }),
  updateBatch: (id, data) => request(`/api/batches/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBatch: (id) => request(`/api/batches/${id}`, { method: 'DELETE' }),

  // POS Sales & Billing
  createSale: (saleData) => request('/api/sales', { method: 'POST', body: JSON.stringify(saleData) }),
  getSales: (search = '', limit = 50) => request(`/api/sales?search=${encodeURIComponent(search)}&limit=${limit}`),
  getSale: (id) => request(`/api/sales/${id}`),
  revertSale: (id, reason) => request(`/api/sales/${id}/revert`, { method: 'POST', body: JSON.stringify({ reason }) }),

  // Inventory
  getInventoryMetrics: () => request('/api/inventory/metrics'),
  getStock: () => request('/api/inventory/stock'),
  getLowStock: (threshold) => request(`/api/inventory/low-stock${threshold ? `?threshold=${threshold}` : ''}`),
  getExpiringStock: (days = 60) => request(`/api/inventory/expiring?days=${days}`),
  getInventoryLedger: (limit = 100) => request(`/api/inventory/ledger?limit=${limit}`),
  adjustStock: (data) => request('/api/inventory/adjust', { method: 'POST', body: JSON.stringify(data) }),

  // Inward Purchases
  getPurchases: (limit = 50) => request(`/api/purchases?limit=${limit}`),
  createPurchase: (data) => request('/api/purchases', { method: 'POST', body: JSON.stringify(data) }),

  // Customers
  getCustomers: (search = '') => request(`/api/customers?search=${encodeURIComponent(search)}`),
  getCustomer: (id) => request(`/api/customers/${id}`),
  createCustomer: (data) => request('/api/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id, data) => request(`/api/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCustomer: (id) => request(`/api/customers/${id}`, { method: 'DELETE' }),
  recordCustomerPayment: (id, data) => request(`/api/customers/${id}/payment`, { method: 'POST', body: JSON.stringify(data) }),

  // Suppliers
  getSuppliers: (search = '') => request(`/api/suppliers?search=${encodeURIComponent(search)}`),
  getSupplier: (id) => request(`/api/suppliers/${id}`),
  createSupplier: (data) => request('/api/suppliers', { method: 'POST', body: JSON.stringify(data) }),
  updateSupplier: (id, data) => request(`/api/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  recordSupplierPayment: (id, data) => request(`/api/suppliers/${id}/payment`, { method: 'POST', body: JSON.stringify(data) }),

  // Doctors
  getDoctors: (search = '', department = '', status = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (department && department !== 'all') params.append('department', department);
    if (status && status !== 'all') params.append('status', status);
    const qs = params.toString();
    return request(`/api/doctors${qs ? `?${qs}` : ''}`);
  },
  getDoctor: (id) => request(`/api/doctors/${id}`),
  getNextDoctorId: () => request('/api/doctors/next-id'),
  validateDoctorRegNo: (registrationNumber, excludeId = '') =>
    request('/api/doctors/validate-registration', {
      method: 'POST',
      body: JSON.stringify({ registrationNumber, excludeId })
    }),
  getDoctorRevenueReport: () => request('/api/doctors/revenue-report'),
  createDoctor: (data) => request('/api/doctors', { method: 'POST', body: JSON.stringify(data) }),
  updateDoctor: (id, data) => request(`/api/doctors/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDoctor: (id) => request(`/api/doctors/${id}`, { method: 'DELETE' }),
  importSampleDoctors: (file = null) => {
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      return request('/api/doctors/import-sample', {
        method: 'POST',
        body: formData
      });
    }
    return request('/api/doctors/import-sample', {
      method: 'POST'
    });
  },
  previewDoctorImport: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/doctors/import/preview', {
      method: 'POST',
      body: formData
    });
  },
  commitDoctorImport: (data) =>
    request('/api/doctors/import/commit', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  getDoctorHistory: () => request('/api/doctors/history'),
  exportDoctorsJsonUrl: '/api/doctors/export-json',
  csvTemplateUrl: '/api/doctors/templates/csv',
  jsonTemplateUrl: '/api/doctors/templates/json',
  getCsvExportUrl: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return `/api/doctors/export/csv${qs ? `?${qs}` : ''}`;
  },
  getJsonExportUrl: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return `/api/doctors/export-json${qs ? `?${qs}` : ''}`;
  },
  getPdfExportUrl: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return `/api/doctors/export/pdf${qs ? `?${qs}` : ''}`;
  },

  // Reports
  getDashboardSummary: () => request('/api/reports/dashboard'),
  getTaxReport: () => request('/api/reports/taxes'),
  getTopSelling: (limit = 10) => request(`/api/reports/top-selling?limit=${limit}`),

  // Settings
  getSettings: () => request('/api/settings'),
  updateSettings: (data) => request('/api/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // Users
  getUsers: () => request('/api/users'),
  createUser: (data) => request('/api/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) => request(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id) => request(`/api/users/${id}`, { method: 'DELETE' }),

  // Medical AI Copilot
  aiQuery: (query) => request('/api/ai/query', { method: 'POST', body: JSON.stringify({ query }) }),
  aiGenerateBill: (prompt) => request('/api/ai/generate-bill', { method: 'POST', body: JSON.stringify({ prompt }) }),

  // Backup & Restore
  exportDatabase: () => request('/api/backup/export'),
  createLocalBackup: () => request('/api/backup/create', { method: 'POST' }),
  importDatabase: (data) => request('/api/backup/import', { method: 'POST', body: JSON.stringify(data) })
};
