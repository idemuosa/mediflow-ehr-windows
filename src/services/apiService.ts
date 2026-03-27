/**
 * Laravel API Service Template
 * 
 * This file provides a template for transitioning from Firebase to a Laravel backend.
 * To use this, you would replace the Firebase calls in useEHR.ts with calls to these functions.
 */

const API_BASE_URL = 'https://your-laravel-api.com/api';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
}

async function apiRequest(endpoint: string, options: ApiOptions = {}) {
  const token = localStorage.getItem('auth_token');
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'API Request failed');
  }

  return response.json();
}

export const laravelApi = {
  // Patients
  getPatients: () => apiRequest('/patients'),
  createPatient: (data: any) => apiRequest('/patients', { method: 'POST', body: data }),
  
  // Inventory
  getInventory: () => apiRequest('/inventory'),
  addInventoryItem: (data: any) => apiRequest('/inventory', { method: 'POST', body: data }),
  updateStock: (id: string, stock: number) => apiRequest(`/inventory/${id}/stock`, { method: 'PUT', body: { stock } }),
  
  // Prescriptions
  getPrescriptions: () => apiRequest('/prescriptions'),
  dispensePrescription: (id: string) => apiRequest(`/prescriptions/${id}/dispense`, { method: 'POST' }),
  
  // Returns & Receipts
  processReturn: (data: any) => apiRequest('/returns', { method: 'POST', body: data }),
  generateReceipt: (data: any) => apiRequest('/receipts', { method: 'POST', body: data }),
  
  // Auth
  login: (credentials: any) => apiRequest('/login', { method: 'POST', body: credentials }),
  logout: () => apiRequest('/logout', { method: 'POST' }),
};
