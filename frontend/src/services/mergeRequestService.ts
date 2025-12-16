import { useState, useEffect } from 'react';

import { mergeRequestsAPI, type MergeRequest } from './api';

export type { MergeRequest };

export const fetchMergeRequests = async (
  durationKey: string = '24h'
): Promise<MergeRequest[]> => {
  try {
    const response = await mergeRequestsAPI.getByDuration(durationKey);
    return response.data || [];
  } catch (error) {
    console.error('Failed to fetch merge requests:', error);
    return [];
  }
};

// Hook to fetch and manage merge requests with
export const useMergeRequests = (durationKey: string = '24h') => {
  const [mergeRequests, setMergeRequests] = useState<MergeRequest[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Skip fetching if durationKey is empty (when MR is disabled)
    if (!durationKey) {
      setMergeRequests([]);
      return;
    }

    const loadMergeRequests = async () => {
      try {
        const data = await fetchMergeRequests(durationKey);
        setMergeRequests(data);
        setError(null);
      } catch (err) {
        setError('Failed to load merge requests');
        console.error(err);
      } finally {
      }
    };

    loadMergeRequests();
  }, [durationKey]);

  return { mergeRequests: mergeRequests, error };
};

export interface ChartDataPoint {
  x: Date;
  y: number;
}

// Find the closest data point to a merge request's merge time
export const findClosestDataPoint = (
  mergeTimestamp: string,
  dataPoints: ChartDataPoint[]
): ChartDataPoint | null => {
  if (!dataPoints?.length) return null;

  const mergeTime = new Date(mergeTimestamp);
  const sortedDataPoints = [...dataPoints].sort(
    (pointA, pointB) =>
      Math.abs(pointA.x.getTime() - mergeTime.getTime()) -
      Math.abs(pointB.x.getTime() - mergeTime.getTime())
  );
  sortedDataPoints[0].y = sortedDataPoints[0].y ?? 0;

  return sortedDataPoints[0];
};

// Filter merge requests by date range
export const filterMergeRequestsByDateRange = (
  mergeRequests: MergeRequest[],
  startDate: Date,
  endDate: Date
): MergeRequest[] => {
  return mergeRequests.filter((mr) => {
    const mergedAt = new Date(mr.merged_at);

    return mergedAt >= startDate && mergedAt <= endDate;
  });
};
