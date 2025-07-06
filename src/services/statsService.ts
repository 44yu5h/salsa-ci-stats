import type { ChartDataSeries } from '@/components/ui/LineChart';

import { statsAPI } from './api';

// Format date based o selected duration
export const formatDateByDuration = (date: Date, duration: string): string => {
  if (duration === '24h') {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } else if (duration === '7d' || duration === '30d') {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } else {
    return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
  }
};

// Fetch and transform them for the chart component
export const fetchPipelineStats = async (
  duration: string
): Promise<{ chartData: ChartDataSeries[]; error: string | null }> => {
  try {
    const response = await statsAPI.getPipelineStats(duration);
    const data = response?.data || [];

    const chartData = [
      {
        id: 'Total Pipelines',
        data: data.map((d) => ({
          x: new Date(d.date),
          y: d.total,
        })),
        color: '#9DB2BF',
      },
      {
        id: 'Passed',
        data: data.map((d) => ({
          x: new Date(d.date),
          y: d.passed,
        })),
        color: '#A0E9FF',
      },
      {
        id: 'Failed',
        data: data.map((d) => ({
          x: new Date(d.date),
          y: d.failed,
        })),
        color: '#FFB4B4',
      },
    ];

    return { chartData, error: null };
  } catch (error) {
    console.error('Failed to fetch pipeline stats:', error);

    return { chartData: [], error: 'Failed to load statistics' };
  }
};

// Fetch job type stats for line chart
export const fetchJobTypeStats = async (
  jobTypeId: number,
  duration: string
): Promise<{ chartData: ChartDataSeries[]; error: string | null }> => {
  try {
    const response = await statsAPI.getJobTypeStats(jobTypeId, duration);
    const data = response?.data || [];

    const chartData = [
      {
        id: 'Total Jobs',
        data: data.map((d) => ({
          x: new Date(d.date),
          y: d.total,
        })),
        color: '#9DB2BF',
      },
      {
        id: 'Passed',
        data: data.map((d) => ({
          x: new Date(d.date),
          y: d.passed,
        })),
        color: '#A0E9FF',
      },
      {
        id: 'Failed',
        data: data.map((d) => ({
          x: new Date(d.date),
          y: d.failed,
        })),
        color: '#FFB4B4',
      },
    ];

    return { chartData, error: null };
  } catch (error) {
    console.error('Failed to fetch job type stats:', error);

    return { chartData: [], error: 'Failed to load job statistics' };
  }
};
