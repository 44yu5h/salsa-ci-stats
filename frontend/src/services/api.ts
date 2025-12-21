import axios from 'axios';

// API Configuration
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const API_VERSION = import.meta.env.VITE_API_VERSION || 'v1';
export const API_URL = `${API_BASE_URL}/api/${API_VERSION}`;

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

export interface Job {
  id: number;
  job_id: number;
  pipeline_id: number;
  project_id: number;
  name: string;
  job_name?: string;
  status: string;
  stage: string;
  started_at: string;
  finished_at: string;
  duration: number;
  web_url: string;
  runner_info: any;
}

export interface Pipeline {
  id: number;
  pipeline_id: number;
  project_id: number;
  status: string;
  ref: string;
  sha: string;
  web_url: string;
  created_at: string;
  started_at: string;
  finished_at: string;
  duration: number;
  user_id: number;
}

export interface Package {
  id: number;
  name: string;
  project_id: number;
  version: string;
  description: string;
  maintainer: string;
  status: string;
  name_with_namespace: string;
  web_url: string;
  last_activity_at: string;
  ci_config_path: string;
  created_at: string;
  updated_at: string;
  stats?: SummaryStats;
}

export interface JobType {
  id: number;
  name: string;
  origin: 'external' | 'salsaci';
  stage: string | null;
  description: string | null;
  is_critical: boolean;
  stats?: SummaryStats;
}

export interface SummaryStats {
  total_runs: number;
  total_ci_minutes: number;
  total_avg_duration: number;
  success_rate: number;
}

export interface DashboardStats {
  jobsCount: number;
  jobTypesCount: number;
  pipelinesCount: number;
  packagesCount: number;
  successRate: number;
  ciMinutes: number;
}

export interface PipelineStats {
  date: string;
  total: number;
  passed: number;
  failed: number;
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
}

export interface PipelinesResponse {
  pipelines: Pipeline[];
  total: number;
  page: number;
  limit: number;
}

export interface JobFilterParams {
  sortBy?: string;
  sortOrder?: string;
  status?: string;
  minDuration?: number;
  maxDuration?: number;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface MergeRequest {
  iid: number;
  title: string;
  description: string;
  created_at: string;
  merged_at: string;
  user_notes_count: number;
  author_id: number;
  author_username: string;
  author_name: string;
  author_avatar_url: string;
}

export interface PackagesResponse {
  packages: Package[];
  total: number;
  page: number;
  limit: number;
}

export const jobsAPI = {
  getUniqueJobs: () => api.get<{ name: string }[]>('/job-types'),
  getPackagesByJobName: (jobName: string) =>
    api.get<Package[]>(`/jobs/name/${jobName}/packages`),
  getJobsByPipeline: (pipelineId: number) =>
    api.get<Job[]>(`/jobs/pipeline/${pipelineId}`),
  getJobsByProject: (projectId: number) =>
    api.get<Job[]>(`/jobs/project/${projectId}`),
  getAllJobs: () => api.get('/jobs/all'),
  getByJobType: (jobTypeName: string, params?: JobFilterParams) =>
    api.get<JobsResponse>(`/jobs/job-type/${jobTypeName}`, { params }),
};

export const pipelinesAPI = {
  getList: () => api.get<Pipeline[]>('/pipelines/list'),
  getByProject: (projectId: number) =>
    api.get<Pipeline[]>(`/pipelines/project/${projectId}`),
  getById: (pipelineId: number) =>
    api.get<Pipeline>(`/pipelines/${pipelineId}`),
  getAll: (params?: JobFilterParams) =>
    api.get<PipelinesResponse>('/pipelines/all', { params }),
};

export const packagesAPI = {
  getList: () => api.get<Package[]>('/packages/list'),
  getById: (packageId: number) => api.get<Package>(`/packages/${packageId}`),
  getAll: (params?: JobFilterParams) =>
    api.get<PackagesResponse>('/packages/all', { params }),
  // Get merged CI yaml for a project
  getCIMergedYaml: (projectId: number, ref?: string) =>
    api.get<{ projectId: number; merged_yaml: string }>(
      `/ci-config/projects/${projectId}`
    ),
};

export const jobTypesAPI = {
  getAll: () => api.get<JobType[]>('/job-types'),
  getByOrigin: (origin: string) =>
    api.get<JobType[]>(`/job-types/origin/${origin}`),
  getByName: (name: string) => api.get<JobType>(`/job-types/${name}`),
  getSummaryStats: (params: { jobTypeIds: string; duration?: string }) =>
    api.get('/job-types/summary-stats', {
      params: {
        jobTypeIds: params.jobTypeIds,
        duration: params.duration,
      },
    }),
};

export const statsAPI = {
  getDashboardStats: () => api.get<DashboardStats>('/stats/dashboard'),
  getPipelineStats: (duration: string) =>
    api.get<PipelineStats[]>('/stats/pipelines?duration=' + duration),
  getJobTypeStats: (jobTypeId: number, duration: string) =>
    api.get<PipelineStats[]>(
      `/stats/job-types/${jobTypeId}?duration=${duration}`
    ),
  getProjectStats: (projectIds: number[]) =>
    api.get<Record<string, SummaryStats>>('/stats/projects', {
      params: { projectIds: projectIds.join(',') },
    }),
};

export const mergeRequestsAPI = {
  getByDuration: (duration: string) =>
    api.get<MergeRequest[]>(`/merge-requests?duration=${duration}`),
  getJson: () => api.get<MergeRequest[]>('/merge-requests/json'),
};

export default api;
