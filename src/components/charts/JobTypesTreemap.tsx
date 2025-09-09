import type { ApexOptions } from 'apexcharts';
import type { JobType } from '@/services/api';

import { useMemo } from 'react';
import ReactApexChart from 'react-apexcharts';
import { Spinner } from '@heroui/react';

import CustomCard from '@/components/ui/CustomCard';

interface Props {
  jobTypes: JobType[];
  loading: boolean;
  height?: number;
}

export default function JobTypesTreemap({
  jobTypes,
  loading,
  height = 400,
}: Props) {
  const salsaJobTypes = useMemo(
    () => jobTypes.filter((jt) => jt.origin === 'salsaci'),
    [jobTypes]
  );

  const series = useMemo(() => {
    if (!salsaJobTypes.length) return [];

    // Find the maximum monthly runs across all job types
    const maxRuns = Math.max(...salsaJobTypes.map(jt => jt.stats?.monthly_runs || 0));
    const hideThreshold = maxRuns * 0.1; // 10% of maximum to prevent clutter

    // Group stages
    const stageMap = new Map<string, JobType[]>();
    for (const jt of salsaJobTypes) {
      const stage = jt.stage || 'Unknown';
      const runs = jt.stats?.monthly_runs || 0;
      if (runs >= hideThreshold) {
        if (!stageMap.has(stage)) stageMap.set(stage, []);
        stageMap.get(stage)!.push(jt);
      }
    }

    // Reverse stage order to show correct sequence of stages
    const stages = Array.from(stageMap.keys()).reverse();

    return stages.map((stage) => {
      const items = stageMap.get(stage)!;

      return {
        name: stage,
        data: items.map((jt) => ({
          x: jt.name,
          y: jt.stats?.monthly_runs || 0,
          success: jt.stats?.success_rate ?? null,
          avg_duration: jt.stats?.monthly_avg_duration || 0,
          total_ci_minutes: jt.stats?.monthly_ci_minutes || 0,
        })),
      };
    });
  }, [salsaJobTypes]);

  const options: ApexOptions = {
    chart: {
      type: 'treemap',
      toolbar: { show: false },
      animations: { enabled: true },
    },
    stroke: {
      show: true,
      width: 8,
      colors: ['#fff'],
    },
    legend: { show: false },
    plotOptions: {
      treemap: {
        enableShades: true,
        shadeIntensity: 0.5,
        distributed: false,
        borderRadius: 16,
      },
    },
    dataLabels: {
      enabled: true,
      offsetY: -7,
      style: { fontSize: '14px', colors: ['#000'] },
      formatter: function (text: string, opts) {
        const item = series[opts.seriesIndex].data[opts.dataPointIndex];

        return item.success != null
          ? [text, `${item.y} (${item.success}%)`]
          : [text, `${item.y}`];
      },
    },
    tooltip: {
      enabled: true,
      followCursor: true,
      custom: ({ seriesIndex, dataPointIndex }) => {
        const item = series[seriesIndex].data[dataPointIndex];

        return `<div class="p-2">
          <strong>${item.x}</strong><br/>
          <p style="color: #aaa;">Last 30 days stats:</p>
          ${item.y} <i>runs</i><br/>
          ${item.avg_duration > 0 ? `${item.avg_duration} <i>mins avg duration</i><br/>` : ''}
          ${item.success !== null ? `${item.success}% <i>success rate</i><br/>` : ''}
          ${item.total_ci_minutes > 0 ? `${item.total_ci_minutes} <i>total CI mins</i>` : ''}
        </div>`;
      },
    },
    states: {
      hover: {
        filter: {
          type: 'none',
        },
      },
    },
    colors: ['#E8FEB9', '#FEE6EE', '#E7F6FE', '#F4E7FE', '#FCC6BB', '#FCBBF4'],
  };

  return (
    <CustomCard
      title='Salsa CI Jobs Treemap'
      description='Grouped by stage (size = monthly runs, label shows job name and success rate)'
    >
      {loading ? (
        <div className='flex justify-center items-center h-[340px]'>
          <Spinner color='primary' size='lg' />
        </div>
      ) : !series.length ? (
        <div className='flex justify-center items-center h-[120px] text-default-500'>
          No Salsa CI job types available
        </div>
      ) : (
        <div className='w-full h-[400px] mb-2'>
          <ReactApexChart
            options={options}
            series={series as any}
            type='treemap'
            height={height}
          />
        </div>
      )}
    </CustomCard>
  );
}
