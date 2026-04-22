import api from './client';

export interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'AGENT';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  role?: 'ADMIN' | 'AGENT';
}

export type AuthResponse = User;

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/auth/login', credentials),

  register: (data: RegisterData) =>
    api.post<AuthResponse>('/auth/register', data),
};
