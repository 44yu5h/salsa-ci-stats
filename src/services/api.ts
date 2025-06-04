import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export interface Job {
  id: number;
  job_id: number;
  pipeline_id: number;
  project_id: number;
  name: string;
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
}

export const jobsAPI = {
  getUniqueJobs: () => api.get<{ name: string }[]>('/jobs/list'),
  getPackagesByJobName: (jobName: string) =>
    api.get<Package[]>(`/jobs/name/${jobName}/packages`),
  getJobsByPipeline: (pipelineId: number) =>
    api.get<Job[]>(`/jobs/pipeline/${pipelineId}`),
  getJobsByProject: (projectId: number) =>
    api.get<Job[]>(`/jobs/project/${projectId}`),
  getAllJobs: () => api.get('/jobs/all'),
};

export const pipelinesAPI = {
  getList: () => api.get<Pipeline[]>('/pipelines/list'),
  getByProject: (projectId: number) =>
    api.get<Pipeline[]>(`/pipelines/project/${projectId}`),
  getById: (pipelineId: number) =>
    api.get<Pipeline>(`/pipelines/${pipelineId}`),
};

export const packagesAPI = {
  getList: () => api.get<Package[]>('/packages/list'),
  getById: (packageId: number) => api.get<Package>(`/packages/${packageId}`),
};

export default api;
