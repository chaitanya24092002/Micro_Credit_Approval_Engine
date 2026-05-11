import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '';

export const api = axios.create({
  baseURL: baseURL || undefined,
  withCredentials: false,
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export async function loginRequest(payload) {
  const { data } = await api.post('/api/auth/login', payload);
  return data;
}

export async function registerRequest(payload) {
  const { data } = await api.post('/api/auth/register', payload);
  return data;
}

export async function meRequest() {
  const { data } = await api.get('/api/auth/me');
  return data;
}

export async function applyLoanRequest(payload) {
  const { data } = await api.post('/api/loan/apply', payload);
  return data;
}

export async function fetchHistory(params) {
  const { data } = await api.get('/api/loan/history', { params });
  return data;
}

export async function fetchStats() {
  const { data } = await api.get('/api/loan/stats');
  return data;
}

export async function fetchRules() {
  const { data } = await api.get('/api/rules');
  return data;
}

export async function updateRuleRequest(id, payload) {
  const { data } = await api.put(`/api/rules/${id}`, payload);
  return data;
}

export async function downloadLoanPdf(id) {
  const res = await api.get(`/api/loan/${id}/report/pdf`, { responseType: 'blob' });
  return res.data;
}

export async function downloadCsv() {
  const res = await api.get('/api/loan/export/csv', { responseType: 'blob' });
  return res.data;
}
