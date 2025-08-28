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

// Build success/failure rate series from Total/Passed/Failed
export const transformSeriesByViewMode = (
  series: ChartDataSeries[],
  mode: 'count' | 'rate'
): ChartDataSeries[] => {
  if (mode === 'count' || !series?.length) return series;

  const totalSeries = series.find((s) => s.id === 'Total');
  const passedSeries = series.find((s) => s.id === 'Passed');
  const failedSeries = series.find((s) => s.id === 'Failed');

  if (!totalSeries || !passedSeries || !failedSeries) return series;

  const passedMap = new Map<number, number>(
    passedSeries.data.map((p) => [p.x.getTime(), p.y])
  );
  const failedMap = new Map<number, number>(
    failedSeries.data.map((p) => [p.x.getTime(), p.y])
  );

  const round1 = (n: number) => Math.round(n * 10) / 10;
  const passedColor =
    SERIES_SPEC.find((s) => s.id === 'Passed')?.color || '#A0E9FF';
  const failedColor =
    SERIES_SPEC.find((s) => s.id === 'Failed')?.color || '#FFB4B4';

  const successRate: ChartDataSeries = {
    id: 'Success_Rate',
    color: passedColor,
    data: totalSeries.data.map((t) => {
      const total = t.y ?? 0;
      const passed = passedMap.get(t.x.getTime()) ?? 0;
      const rate = total > 0 ? (passed / total) * 100 : 0;
      return { x: t.x, y: round1(rate) };
    }),
  };

  const failureRate: ChartDataSeries = {
    id: 'Failure_Rate',
    color: failedColor,
    data: totalSeries.data.map((t) => {
      const total = t.y ?? 0;
      const failed = failedMap.get(t.x.getTime()) ?? 0;
      const rate = total > 0 ? (failed / total) * 100 : 0;
      return { x: t.x, y: round1(rate) };
    }),
  };

  return [successRate, failureRate];
};

// Choose the series to anchor MR avatars against
export const getPipelineSeriesForMR = (
  mode: 'count' | 'rate',
  original: ChartDataSeries[],
  transformed: ChartDataSeries[]
): ChartDataSeries | undefined => {
  return mode === 'count'
    ? original.find((s) => s.id === 'Total')
    : transformed.find((s) => s.id === 'Success_Rate');
};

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
