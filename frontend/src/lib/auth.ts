import Cookies from 'js-cookie';
import api from './api';

export async function login(compte: string, motDePasse: string) {
  const response = await api.post('/auth/login', { compte, motDePasse });
  const { token, utilisateur } = response.data;
  Cookies.set('token', token, { expires: 1 });
  return { token, utilisateur };
}

export function logout() {
  Cookies.remove('token');
  window.location.href = '/login';
}

export function getToken(): string | undefined {
  return Cookies.get('token');
}

export function isAuthenticated(): boolean {
  return !!Cookies.get('token');
}

export async function getProfile() {
  const response = await api.get('/auth/profile');
  return response.data;
}
