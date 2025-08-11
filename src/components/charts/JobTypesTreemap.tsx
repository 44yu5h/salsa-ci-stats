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

    // Group stages
    const stageMap = new Map<string, JobType[]>();
    for (const jt of salsaJobTypes) {
      const stage = jt.stage || 'Unknown';
      if (!stageMap.has(stage)) stageMap.set(stage, []);
      stageMap.get(stage)!.push(jt);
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
        })),
      };
    });
  }, [salsaJobTypes]);

  const options: ApexOptions = {
    chart: {
      type: 'treemap',
      toolbar: { show: false },
    },
    legend: { show: false },
    plotOptions: {
      treemap: {
        distributed: false,
      },
    },
    dataLabels: {
      enabled: true,
      style: { fontSize: '14px', colors: ['#000'] },
    },
  };

  return (
    <CustomCard
      title='Salsa CI Jobs Treemap'
      description='Grouped by stage (size = monthly runs)'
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
        <div className='w-full h-[400px]'>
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
