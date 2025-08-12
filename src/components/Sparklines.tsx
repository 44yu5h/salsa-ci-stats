import type { ApexOptions } from 'apexcharts';

import { useState, useEffect, useMemo } from 'react';
import ReactApexChart from 'react-apexcharts';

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

  const currentRate = data.length > 0 ? data[data.length - 1] : 0;
  const chartColor = currentRate <= dangerThreshold ? '#FCCEBB' : '#9DB2BF';

  const series = useMemo(() => [{ name: 'Success Rate', data }], [data]);

  const options: ApexOptions = useMemo(
    () => ({
      chart: {
        id: `sparkline-${jobTypeId}`,
        type: 'area',
        sparkline: { enabled: true },
        animations: { enabled: true },
        toolbar: { show: false },
        zoom: { enabled: false },
      },
      stroke: {
        curve: 'straight',
        width: 2,
        colors: [chartColor],
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 0.1,
          opacityFrom: 0.6,
          opacityTo: 0.15,
          stops: [0, 100],
        },
        colors: [chartColor],
      },
      dataLabels: { enabled: false },
      tooltip: {
        fixed: { enabled: true, position: 'top', offsetY: 48 },
        enabled: true,
        x: {
          formatter: (val: number) => `${Math.round(val)}`,
        },
        y: {
          formatter: (val: number) => `${Math.round(val)}%`,
          title: { formatter: () => 'success' },
        },
      },
      yaxis: {
        min: 0,
        max: 100,
      },
      colors: [chartColor],
    }),
    [chartColor, jobTypeId]
  );

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await statsAPI.getJobTypeStats(jobTypeId, '30d');

        if (response.data && response.data.length) {
          const successRates = response.data.map((day: any) => {
            const total = day.total || 0;
            const passed = day.passed || 0;

            return total > 0 ? Math.round((passed / total) * 100) : 0;
          });

          setData(successRates);
          setError(null);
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
        <ReactApexChart
          options={options}
          series={series}
          type='area'
          width={width}
          height={height}
        />
      </div>
    </div>
  );
}
