import type { ChartDataSeries } from '@/components/ui/LineChart';

import { useState, useEffect } from 'react';
import { Spinner } from '@heroui/react';
import { useNavigate } from 'react-router-dom';

import NavigationBar from '@/components/NavigationBar';
import CustomCard from '@/components/ui/CustomCard';
import JobTypesTable from '@/components/JobTypesTable';
import LineChart from '@/components/ui/LineChart';
import { statsAPI, jobTypesAPI, type JobType } from '@/services/api';
import { fetchPipelineStats } from '@/services/statsService';
import { formatDateByDuration } from '@/utils/formatters';

export default function HomeScreen() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    jobsCount: 0,
    jobTypesCount: 0,
    pipelinesCount: 0,
    packagesCount: 0,
    successRate: 0,
    loading: true,
  });
  const [jobTypes, setJobTypes] = useState<JobType[]>([]);
  const [jobTypesLoading, setJobTypesLoading] = useState(true);

  // Pipeline stats state
  const [selectedDuration, setSelectedDuration] = useState('7d');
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
      <div className='min-h-screen bg-periwinkle-light flex items-center justify-center'>
        <Spinner color='primary' size='lg' />
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-periwinkle-light'>
      <NavigationBar />

      <div className='container mx-auto px-6 pt-20 pb-16'>
        <div className='mb-4 px-8'>
          <h1 className='text-4xl font-bold mb-2'>Greetings, Maintainer!</h1>
          <p className='text-default-500 text-base'>
            Behind every great package is a great CI
          </p>
        </div>

        {/* First row with columns in 1:3 ratio */}
        <div className='grid grid-cols-4 gap-4'>
          {/* Stats Card: 1/4 width */}
          <div className='col-span-1'>
            <CustomCard title='Salsa CI Stats' description='System overview'>
              <div className='space-y-6'>
                <div>
                  <h3 className='text-xl font-semibold mb-1'>Jobs</h3>
                  <p className='text-sm text-default-500'>
                    Across {stats.jobTypesCount} types
                  </p>
                  <p className='text-3xl font-bold'>{stats.jobsCount}</p>
                </div>

                <div>
                  <h3 className='text-xl font-semibold mb-1'>Pipelines</h3>
                  <p className='text-sm text-default-500'>
                    Success rate: {stats.successRate}%
                  </p>
                  <p className='text-3xl font-bold'>{stats.pipelinesCount}</p>
                </div>

                <div>
                  <h3 className='text-xl font-semibold mb-1'>Packages</h3>
                  <p className='text-sm text-default-500'>With CI enabled</p>
                  <p className='text-3xl font-bold'>{stats.packagesCount}</p>
                </div>
              </div>
            </CustomCard>
          </div>

          {/* Pipeline Stats Graph: 3/4 width */}
          <div className='col-span-3'>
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
        </div>

        {/* Job Types Table */}
        <JobTypesTable
          jobTypes={jobTypes}
          loading={jobTypesLoading}
          onJobTypeClick={handleJobTypeClick}
        />
      </div>
    </div>
  );
}
