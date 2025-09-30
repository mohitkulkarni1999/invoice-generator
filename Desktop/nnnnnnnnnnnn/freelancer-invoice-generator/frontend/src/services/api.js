import axios from '../utils/axios';

// Client API
export const clientAPI = {
  getAll: (params) => axios.get('/clients', { params }),
  getOne: (id) => axios.get(`/clients/${id}`),
  create: (data) => axios.post('/clients', data),
  update: (id, data) => axios.put(`/clients/${id}`, data),
  delete: (id) => axios.delete(`/clients/${id}`),
  getStats: () => axios.get('/clients/stats')
};

// Invoice API
export const invoiceAPI = {
  getAll: (params) => axios.get('/invoices', { params }),
  getOne: (id) => axios.get(`/invoices/${id}`),
  create: (data) => axios.post('/invoices', data),
  update: (id, data) => axios.put(`/invoices/${id}`, data),
  updateStatus: (id, status) => axios.patch(`/invoices/${id}/status`, { status }),
  delete: (id) => axios.delete(`/invoices/${id}`),
  getStats: () => axios.get('/invoices/stats'),
  downloadPDF: (id, template = 1) => axios.get(`/invoices/${id}/pdf`, {
    params: { template },
    responseType: 'blob'
  }),
  previewPDF: (id, template = 1) => axios.get(`/invoices/${id}/preview`, {
    params: { template },
    responseType: 'blob'
  })
};

// Payment API
export const paymentAPI = {
  getPricing: () => axios.get('/payments/pricing'),
  createCheckout: (data) => axios.post('/payments/checkout', data),
  verifyPayment: (sessionId) => axios.post('/payments/verify', { session_id: sessionId }),
  getHistory: (params) => axios.get('/payments/history', { params })
};

// Template API
export const templateAPI = {
  getAll: () => axios.get('/templates')
};

export default {
  clientAPI,
  invoiceAPI,
  paymentAPI,
  templateAPI
};
