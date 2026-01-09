export const DEFAULT_LINE_CHART_DURATION = '30d';
export const DEFAULT_ENTITY_GRID_PAGE_LIMIT = 36;
export const DEFAULT_SORT = { field: 'started_at', order: 'DESC' };

export const DEFAULT_MAX_FILTER_DURATION_JOBS = 4 * 60 * 60; // 4 hour in seconds
export const DEFAULT_MAX_FILTER_DURATION_PIPELINES = 24 * 60 * 60;

// For all options (dropdown/select)
export interface Option {
  key: string;
  label: string;
}

export const DEFAULT_DURATION_OPTIONS: Option[] = [
  { key: '24h', label: 'Last 24 Hours' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '6m', label: 'Last 6 Months' },
  { key: '1y', label: 'Last Year' },
];

export const DEFAULT_STATUS_OPTIONS: Option[] = [
  { key: 'success', label: 'Passed' },
  { key: 'failed', label: 'Failed' },
  { key: 'running', label: 'Running' },
  { key: 'pending', label: 'Pending' },
  { key: 'canceled', label: 'Canceled' },
  { key: 'manual', label: 'Manual' },
  { key: 'created', label: 'Created' },
];

export const DEFAULT_SORT_OPTIONS: Option[] = [
  { key: 'created_at', label: 'Created' },
  { key: 'started_at', label: 'Started' },
  { key: 'finished_at', label: 'Finished' },
  { key: 'duration', label: 'Duration' },
  { key: 'status', label: 'Status' },
];

export const PROJECT_SORT_OPTIONS: Option[] = [
  { key: 'LOWER(name)', label: 'Name' },
  { key: 'created_at', label: 'Created' },
  { key: 'updated_at', label: 'Updated' },
  { key: 'last_activity_at', label: 'Last Activity' },
];

export const PROJECT_STATUS_OPTIONS: Option[] = [
  { key: 'active', label: 'Active' },
  { key: 'inactive', label: 'Inactive' },
];
