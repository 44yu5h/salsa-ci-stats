import { useState, useEffect, useMemo } from 'react';
import { Sparklines, SparklinesCurve } from 'react-sparklines';

import { statsAPI } from '@/services/api';

interface SparklineProps {
  jobTypeId: number;
  dangerThreshold?: number;
  width?: number;
  height?: number;
}

export default function SuccessRateSparkline({
  jobTypeId,
  dangerThreshold = 85,
  width = 130,
  height = 35,
}: SparklineProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await statsAPI.getJobTypeStats(jobTypeId, '7d');

        if (response.data && response.data.length) {
          const successRates = response.data.map((day) => {
            const total = day.total || 0;
            const passed = day.passed || 0;

            return total > 0 ? Math.round((passed / total) * 100) : 0;
          });

          setData(successRates);
        } else {
          setData([]);
          setError('No data available');
        }
      } catch (err) {
        console.error('Error fetching job type stats:', err);
        setError('Failed to load data');
        setData([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [jobTypeId]);

  if (loading) {
    return (
      <div className='flex justify-center'>
        <div className='h-[35px] w-[180px] bg-gray-100 animate-pulse rounded' />
      </div>
    );
  }

  if (error || data.length === 0) {
    return (
      <div className='flex justify-center'>
        <div className='h-[35px] w-[180px] text-s flex items-center justify-center rounded text-gray-400'>
          No data
        </div>
      </div>
    );
  }

  // Calculate the current or yesterday/today's success rate (last value)
  const currentRate = data.length > 0 ? data[data.length - 1] : 0;
  const chartColor = currentRate <= dangerThreshold ? '#FFBABA' : '#9DB2BF';

  return (
    <div
      className='flex gap-2 justify-center'
      role='img'
      aria-label={`Success rate for ${jobTypeId}`}
    >
      <div className='min-w-[30px] text-s flex items-center justify-center'>
        {currentRate}%
      </div>
      <div className='sparkline-container' style={{ width, height }}>
        <Sparklines data={data} min={0} max={100} height={height} width={width}>
          <SparklinesCurve
            style={{
              fill: `url(#sparkline-gradient-${jobTypeId})`,
              fillOpacity: 1,
              stroke: chartColor,
              strokeWidth: 2,
            }}
          />

          {/* Define gradient */}
          <defs>
            <linearGradient
              id={`sparkline-gradient-${jobTypeId}`}
              x1='0'
              y1='0'
              x2='0'
              y2='1'
            >
              <stop offset='0%' stopColor={chartColor} stopOpacity={0.3} />
              <stop offset='100%' stopColor={chartColor} stopOpacity={0.05} />
            </linearGradient>
          </defs>
        </Sparklines>
      </div>
    </div>
  );
}
