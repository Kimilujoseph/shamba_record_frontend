import api from './client';

export interface DashboardSummary {
  total: number;
  byStatus: {
    ACTIVE: number;
    AT_RISK: number;
    COMPLETED: number;
  };
  byStage?: {
    PLANTED: number;
    GROWING: number;
    READY: number;
    HARVESTED: number;
  };
}

export const dashboardApi = {
  getSummary: () => api.get<DashboardSummary>('/dashboard/summary'),
};
