import type { ChartDataSeries } from '@/components/ui/LineChart';

import { useState, useEffect } from 'react';
import { Spacer, Spinner } from '@heroui/react';
import { useNavigate } from 'react-router-dom';

import NavigationBar from '@/components/NavigationBar';
import CustomCard from '@/components/ui/CustomCard';
import JobTypesTable from '@/components/JobTypesTable';
import LineChart from '@/components/ui/LineChart';
import { statsAPI, jobTypesAPI, type JobType } from '@/services/api';
import { fetchPipelineStats } from '@/services/statsService';
import { formatDateByDuration } from '@/utils/formatters';
import { DEFAULT_LINE_CHART_DURATION } from '@/constants/defaults';

export default function HomeScreen() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    jobsCount: 0,
    jobTypesCount: 0,
    pipelinesCount: 0,
    packagesCount: 0,
    successRate: 0,
    ciMinutes: 0,
    loading: true,
  });
  const [jobTypes, setJobTypes] = useState<JobType[]>([]);
  const [jobTypesLoading, setJobTypesLoading] = useState(true);

  // Pipeline stats state
  const [selectedDuration, setSelectedDuration] = useState(
    DEFAULT_LINE_CHART_DURATION
  );
  const [chartLoading, setChartLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataSeries[]>([]);
  const [chartError, setChartError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await statsAPI.getDashboardStats();

        setStats({
          ...response.data,
          loading: false,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    }

    async function fetchJobTypes() {
      try {
        const response = await jobTypesAPI.getAll();
        setJobTypes(response.data);
      } catch (error) {
        console.error('Failed to fetch job types:', error);
      } finally {
        setJobTypesLoading(false);
      }
    }

    fetchStats();
    fetchJobTypes();
  }, []);

  useEffect(() => {
    async function loadPipelineStats() {
      setChartLoading(true);
      setChartError(null);

      const { chartData: data, error } =
        await fetchPipelineStats(selectedDuration);
      setChartData(data);
      setChartError(error);
      setChartLoading(false);
    }

    loadPipelineStats();
  }, [selectedDuration]);

  const handleJobTypeClick = (jobTypeName: string) => {
    navigate(`/job-types/${jobTypeName}`);
  };

  const formatChartDate = (date: Date) =>
    formatDateByDuration(date, selectedDuration);

  const handleRetry = async () => {
    const { chartData: data, error } =
      await fetchPipelineStats(selectedDuration);
    setChartData(data);
    setChartError(error);
  };

  if (stats.loading) {
    return (
      <div className='min-h-screen bg-grid-light flex items-center justify-center'>
        <Spinner color='primary' size='lg' />
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-grid-light'>
      <NavigationBar />

      <div className='container mx-auto xl:px-6 pt-20 pb-16'>
        <CustomCard isBodyCardTransparent={true}>
          <div className='xl:px-8 xl:justify-between xl:flex'>
            <div className='mb-8 xl:px-8 sm:mb-8'>
              <h1 className='text-4xl md:text-3xl font-bold mb-2'>
                Salsa CI Statistics
              </h1>
              <p className='flex-wrap lg:text-lg text-default-500'>
                Statistics about public{' '}
                <a
                  href='https://salsa.debian.org/salsa-ci-team/pipeline'
                  className='text-slate-600 underline'
                >
                  Salsa CI pipeline
                </a>{' '}
                runs to help detect overload, excessive usage, project-wide
                Salsa CI health and potential systemic regressions.
              </p>
            </div>
            <Spacer className='lg:min-w-0 xl:min-w-24 2xl:min-w-72' />
            {/* Quick overview stats */}
            <div className='flex gap-10 items-center justify-center'>
              <div>
                <h3 className='text-xl font-semibold'>Packages</h3>
                <p className='text-sm text-default-500'>With CI enabled</p>
                <p className='text-3xl font-bold mt-2'>
                  {stats.packagesCount.toLocaleString()}
                </p>
              </div>

              <div>
                <h3 className='text-xl font-semibold'>Pipelines</h3>
                <p className='text-sm text-default-500'>
                  Success rate: {stats.successRate}%
                </p>
                <p className='text-3xl font-bold mt-2'>
                  {stats.pipelinesCount.toLocaleString()}
                </p>
              </div>

              <div>
                <h3 className='text-xl font-semibold'>Jobs</h3>
                <p className='text-sm text-default-500'>
                  Across {stats.jobTypesCount} job types
                </p>
                <p className='text-3xl font-bold mt-2'>
                  {stats.jobsCount.toLocaleString()}
                </p>
              </div>

              <div>
                <h3 className='text-xl font-semibold text-nowrap'>
                  CI Minutes
                </h3>
                <p className='text-sm text-default-500'>
                  Consumed {Math.floor(stats.ciMinutes / 60).toLocaleString()} hours
                </p>
                <p className='text-3xl font-bold mt-2'>
                  {stats.ciMinutes.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </CustomCard>

        {/* Pipeline Stats Graph */}
        <LineChart
          title='Pipeline Stats'
          description='Pipeline activity over time'
          data={chartData}
          loading={chartLoading}
          error={chartError}
          selectedDuration={selectedDuration}
          formatDate={formatChartDate}
          onRetry={handleRetry}
          onDurationChange={setSelectedDuration}
        />
      </div>

      {/* Job Types Table */}
      <JobTypesTable
        jobTypes={jobTypes}
        loading={jobTypesLoading}
        onJobTypeClick={handleJobTypeClick}
      />
    </div>
  );
}
