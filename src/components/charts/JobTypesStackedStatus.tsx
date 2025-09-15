import type { ApexOptions } from 'apexcharts';
import type { JobType } from '@/services/api';

import { useMemo } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Spinner } from '@heroui/react';

interface Props {
  jobTypes: JobType[];
  loading: boolean;
  height?: number;
}

export default function JobTypesStackedStatus({
  jobTypes,
  loading,
  height = 360,
}: Props) {
  const salsaJobTypes = useMemo(
    () => jobTypes.filter((jt) => jt.origin === 'salsaci'),
    [jobTypes]
  );

  const { categories, series } = useMemo(() => {
    if (!salsaJobTypes.length)
      return { categories: [] as string[], series: [] as any[] };
    const selected = salsaJobTypes.sort(
      (a, b) => (b.stats?.monthly_runs || 0) - (a.stats?.monthly_runs || 0)
    );

    const categories = selected.map((jt) => jt.name);

    const passedCounts = selected.map((jt) => {
      const runs = jt.stats?.monthly_runs || 0;
      const sr = jt.stats?.success_rate ?? 0;

      return Math.round((runs * sr) / 100);
    });
    const failedCounts = selected.map((jt, idx) => {
      const runs = jt.stats?.monthly_runs || 0;

      return Math.max(0, runs - passedCounts[idx]);
    });

    return {
      categories,
      series: [
        { name: 'Passed', data: passedCounts },
        { name: 'Failed', data: failedCounts },
      ],
    };
  }, [salsaJobTypes]);

  const options: ApexOptions = {
    chart: {
      type: 'bar',
      stacked: true,
      stackType: '100%',
      toolbar: { show: false },
      animations: { enabled: true },
    },
    legend: { show: false },
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 0,
        columnWidth: '75%',
      },
    },
    stroke: { show: false },
    xaxis: {
      categories,
      labels: {
        offsetY: 15,
        rotate: 270,
        trim: true,
        hideOverlappingLabels: true,
      },
    },
    yaxis: {
      max: 100,
      tickAmount: 5,
      labels: {
        formatter: (val) => `${Math.round(val)}%`,
      },
    },
    dataLabels: { enabled: false },
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: (value: number, { seriesIndex, series, dataPointIndex }) => {
          const passed = series[0]?.[dataPointIndex] || 0;
          const failed = series[1]?.[dataPointIndex] || 0;
          const total = passed + failed;

          if (seriesIndex === 0) {
            const passedPct =
              total > 0 ? Math.round((passed / total) * 100) : 0;
            return `${passed} (${passedPct}%)`;
          } else {
            const failedPct =
              total > 0 ? Math.round((failed / total) * 100) : 0;
            return `${failed} (${failedPct}%)`;
          }
        },
      },
      followCursor: true,
    },

    colors: ['#CEE4F0', '#EDCCD7'],
    states: {
      hover: { filter: { type: 'none' } },
      active: { filter: { type: 'none' } },
    },
  };

  return (
    <>
      {loading ? (
        <div className='flex justify-center items-center h-[280px]'>
          <Spinner color='primary' size='lg' />
        </div>
      ) : !series.length ? (
        <div className='flex justify-center items-center h-[120px] text-default-500'>
          No Salsa CI job types available
        </div>
      ) : (
        <div className='w-full mb-2'>
          <ReactApexChart
            options={options}
            series={series as any}
            type='bar'
            height={height}
          />
        </div>
      )}
    </>
  );
}
