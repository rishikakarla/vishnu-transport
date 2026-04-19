import axios from 'axios';
import toast from 'react-hot-toast';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Resolves once Firebase has determined the initial auth state
const authReady = new Promise((resolve) => {
  const unsub = onAuthStateChanged(auth, (user) => {
    unsub();
    resolve(user);
  });
});

const API = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request: attach Firebase ID token ─────────────────────────────────────────
API.interceptors.request.use(
  async (config) => {
    // Wait for Firebase to resolve auth state before sending any request
    await authReady;
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response: global error handling ───────────────────────────────────────────
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    const status  = error.response?.status;

    if (status === 401) {
      // Token expired or invalid — Firebase Auth's onAuthStateChanged will handle sign-out
      toast.error('Session expired. Please sign in again.');
    } else if (status === 403) {
      toast.error('You are not authorised to perform this action.');
    } else if (status >= 500) {
      toast.error('Server error. Please try again.');
    }

    return Promise.reject({ message, status });
  },
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  /** Called once after Firebase createUserWithEmailAndPassword */
  register:       (data)  => API.post('/auth/register', data),
  getMe:          ()      => API.get('/auth/me'),
  updateProfile:  (data)  => API.put('/auth/profile', data),
};

// ─── Colleges ─────────────────────────────────────────────────────────────────
export const collegeAPI = {
  getAll:             ()           => API.get('/colleges'),
  getOne:             (id)         => API.get(`/colleges/${id}`),
  getPaymentDetails:  (id)         => API.get(`/colleges/${id}/payment-details`),
  create:             (data)       => API.post('/colleges', data),
  update:             (id, data)   => API.put(`/colleges/${id}`, data),
  uploadQR:           (id, fd)     => API.put(`/colleges/${id}/qr-code`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete:             (id)         => API.delete(`/colleges/${id}`),
};

// ─── Routes ───────────────────────────────────────────────────────────────────
export const routeAPI = {
  getAll:  (params) => API.get('/routes', { params }),
  getOne:  (id)     => API.get(`/routes/${id}`),
  create:  (data)   => API.post('/routes', data),
  update:  (id, d)  => API.put(`/routes/${id}`, d),
  delete:  (id)     => API.delete(`/routes/${id}`),
};

// ─── Boarding Points ──────────────────────────────────────────────────────────
export const boardingPointAPI = {
  getAll:  (params) => API.get('/boarding-points', { params }),
  create:  (data)   => API.post('/boarding-points', data),
  update:  (id, d)  => API.put(`/boarding-points/${id}`, d),
  delete:  (id)     => API.delete(`/boarding-points/${id}`),
};

// ─── Applications ─────────────────────────────────────────────────────────────
export const applicationAPI = {
  submit:             (fd)         => API.post('/applications', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getMy:              ()           => API.get('/applications/my'),
  getAll:             (params)     => API.get('/applications', { params }),
  getOne:             (id)         => API.get(`/applications/${id}`),
  coordinatorVerify:  (id, data)   => API.put(`/applications/${id}/coordinator-verify`, data),
  accountsVerify:     (id, data)   => API.put(`/applications/${id}/accounts-verify`, data),
  getStats:           (params)     => API.get('/applications/stats', { params }),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getUsers:           (params) => API.get('/admin/users', { params }),
  createUser:         (data)   => API.post('/admin/users', data),
  updateUser:         (id, d)  => API.put(`/admin/users/${id}`, d),
  toggleStatus:       (id)     => API.put(`/admin/users/${id}/toggle-status`),
  getSystemStats:     ()       => API.get('/admin/stats'),
  getInchargeStudents:(params) => API.get('/admin/incharge/students', { params }),
};

// ─── Payments ─────────────────────────────────────────────────────────────────
export const paymentAPI = {
  getAll:    (params) => API.get('/payments', { params }),
  getRevenue: ()      => API.get('/payments/revenue'),
};

export default API;
