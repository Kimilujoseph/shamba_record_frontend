import axiosClient from './client';

export interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'AGENT';
  createdAt: string;
}

interface UserResponse {
  user: User;
}

export const getUsers = async (): Promise<User[]> => {
  const response = await axiosClient.get<{ user: User }[]>('/users/');
  // The API returns an array of objects, each containing a 'user' object.
  // We want to return an array of 'User' objects directly.
  return response.data.map(item => item.user);
};

export const getAgents = async (): Promise<User[]> => {
  const allUsers = await getUsers();
  return allUsers.filter(user => user.role === 'AGENT');
};

export const getUserById = async (id: string): Promise<User> => {
  const response = await axiosClient.get<UserResponse>(`/users/${id}`);
  return response.data.user;
};
