import ApexCharts, { type ApexOptions } from 'apexcharts';
import { useState, useEffect, useMemo } from 'react';
import ReactApexChart from 'react-apexcharts';

import { statsAPI } from '@/services/api';
import { DEFAULT_LINE_CHART_DURATION } from '@/constants/defaults';

interface SparklineProps {
  jobTypeId: number;
  dangerThreshold?: number;
  duration?: string;
  width?: number;
  height?: number;
}

export default function SuccessRateSparkline({
  jobTypeId,
  dangerThreshold = 85,
  duration = DEFAULT_LINE_CHART_DURATION,
  width = 130,
  height = 35,
}: SparklineProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<
    {
      x: number;
      y: number;
      total: number;
      passed: number;
      date?: string;
    }[]
  >([]);
  const [error, setError] = useState<string | null>(null);

  const totalAll = data.reduce((sum, item) => sum + item.total, 0);
  const passedAll = data.reduce((sum, item) => sum + item.passed, 0);
  const overallRate = totalAll > 5 ? (passedAll / totalAll) * 100 : 0; // at least 5 job runs
  const isUnderDangerThreshold = totalAll > 5 && overallRate < dangerThreshold;
  const chartColor = isUnderDangerThreshold ? '#E8BCCB' : '#9DB2BF';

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
        curve: 'smooth',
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
          formatter: (val) =>
            duration === '24h'
              ? new Date(val).toLocaleTimeString()
              : new Date(val).toDateString() || '',
        },
        y: {
          title: { formatter: () => '' },
          formatter: function (val: number, opts: any) {
            const { seriesIndex, dataPointIndex, w } = opts || {};
            const point =
              w?.config?.series?.[seriesIndex]?.data?.[dataPointIndex] || {};
            const total = typeof point.total === 'number' ? point.total : 0;
            const passed = typeof point.passed === 'number' ? point.passed : 0;

            return `${passed} of ${total} (${Math.round(val)}%)<br/>
              <p class='text-gray-400 font-normal'>jobs passed</p>`;
          },
        },
        marker: { show: false },
      },
      yaxis: {
        min: 5,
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
        const response = await statsAPI.getJobTypeStats(jobTypeId, duration);

        if (response.data && response.data.length) {
          const points = response.data.map((day: any) => {
            const total = day.total || 0;
            const passed = day.passed || 0;
            const y = total > 0 ? Math.round((passed / total) * 100) : 0;
            const x = Date.parse(day.date);

            return { x, y, total, passed };
          });

          setData(points);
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
        <div
          className={`bg-gray-100 animate-pulse rounded-lg`}
          style={{ height: height, width: width }}
        />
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
      <div className='min-w-[30px] text-s flex flex-col items-center justify-center'>
        <p className='text-xs text-gray-400'>overall</p>
        {Math.round(overallRate)}%
      </div>
      <div
        className='sparkline-container'
        style={{ width, height }}
        onMouseLeave={() =>
          ApexCharts.exec(`sparkline-${jobTypeId}`, 'hideTooltip')
        }
      >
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
