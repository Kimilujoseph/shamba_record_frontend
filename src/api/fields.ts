import api from './client';

export interface Field {
  id: string;
  name: string;
  cropType: string;
  plantingDate: string;
  stage: 'PLANTED' | 'GROWING' | 'READY' | 'HARVESTED';
  notes: string | null;
  status: 'ACTIVE' | 'AT_RISK' | 'COMPLETED' | null;
  assignedTo: {
    id: string;
    email: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFieldData {
  name: string;
  cropType: string;
  plantingDate: string; // ISO date
  assignedToId?: string;
}

export interface UpdateFieldData {
  name?: string;
  cropType?: string;
  plantingDate?: string;
  stage?: 'PLANTED' | 'GROWING' | 'READY' | 'HARVESTED';
  notes?: string;
  assignedToId?: string | null;
}

export const fieldsApi = {
  getAll: () => api.get<Field[]>('/fields'),

  getById: (id: string) => api.get<Field>(`/fields/${id}`),

  create: (data: CreateFieldData) => api.post<Field>('/fields', data),

  update: (id: string, data: UpdateFieldData) =>
    api.put<Field>(`/fields/${id}`, data),

  delete: (id: string) => api.delete(`/fields/${id}`),
};
