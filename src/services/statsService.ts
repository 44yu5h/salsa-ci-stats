import type { ChartDataSeries } from '@/components/ui/LineChart';
import { statsAPI } from './api';

// Common series spec for jobs/pipelines
const SERIES_SPEC = [
  { id: 'Total', key: 'total' as const, color: '#9DB2BF' },
  { id: 'Passed', key: 'passed' as const, color: '#A0E9FF' },
  { id: 'Failed', key: 'failed' as const, color: '#FFB4B4' },
] as const;

export const toChartDataSeries = (data: any[]): ChartDataSeries[] =>
  SERIES_SPEC.map((spec) => ({
    id: spec.id,
    color: spec.color,
    data: (data ?? []).map((d) => ({
      x: new Date(d.date),
      y: d?.[spec.key],
    })),
  }));

// For line chart
export const fetchPipelineStats = async (
  duration: string
): Promise<{ chartData: ChartDataSeries[]; error: string | null }> => {
  try {
    const response = await statsAPI.getPipelineStats(duration);
    const data = response?.data || [];

    const chartData = toChartDataSeries(data);

    return { chartData, error: null };
  } catch (error) {
    console.error('Failed to fetch pipeline stats:', error);

    return { chartData: [], error: 'Failed to load statistics' };
  }
};

// For line chart
export const fetchJobTypeStats = async (
  jobTypeId: number,
  duration: string
): Promise<{ chartData: ChartDataSeries[]; error: string | null }> => {
  try {
    const response = await statsAPI.getJobTypeStats(jobTypeId, duration);
    const data = response?.data || [];

    const chartData = toChartDataSeries(data);

    return { chartData, error: null };
  } catch (error) {
    console.error('Failed to fetch job type stats:', error);

    return { chartData: [], error: 'Failed to load job statistics' };
  }
};
