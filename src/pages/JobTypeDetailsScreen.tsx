import type { ChartDataSeries } from '@/components/ui/LineChart';

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spinner, Chip, Button } from '@heroui/react';

import NavigationBar from '@/components/NavigationBar';
import CustomCard from '@/components/ui/CustomCard';
import EntityCard from '@/components/ui/EntityCard';
import LineChart from '@/components/ui/LineChart';
import { mapCIStatus } from '@/utils/statusUtils';
import {
  jobTypesAPI,
  jobsAPI,
  packagesAPI,
  type JobType,
  type Job,
} from '@/services/api';
import {
  fetchJobTypeStats,
  formatDateByDuration,
} from '@/services/statsService';

export default function JobTypeDetailsScreen() {
  const { jobTypeName } = useParams<{ jobTypeName: string }>();
  const navigate = useNavigate();
  const [jobType, setJobType] = useState<JobType | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [packageNames, setPackageNames] = useState<Record<number, string>>({});

  // Chart related states
  const [selectedDuration, setSelectedDuration] = useState('7d');
  const [chartLoading, setChartLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataSeries[]>([]);
  const [chartError, setChartError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobTypeAndJobs = async () => {
      if (!jobTypeName) return;

      setLoading(true);
      try {
        const [jobTypeResponse, jobsResponse] = await Promise.all([
          jobTypesAPI.getByName(jobTypeName),
          jobsAPI.getByJobType(jobTypeName),
        ]);

        setJobType(jobTypeResponse.data);
        setJobs(jobsResponse.data);

        const projectIds = [
          ...new Set(jobsResponse.data.map((job) => job.project_id)),
        ];

        if (projectIds.length > 0) {
          try {
            // Fetch all packages
            const packagePromises = projectIds.map((projectId) =>
              packagesAPI
                .getById(projectId)
                .then((response) => ({ projectId, name: response.data.name }))
                .catch((error) => {
                  console.error(
                    `Failed to fetch package for project #${projectId}:`,
                    error
                  );

                  return { projectId, name: `Project ${projectId}` };
                })
            );

            const packageResults = await Promise.all(packagePromises);

            const packageMap: Record<number, string> = {};

            packageResults.forEach((result) => {
              packageMap[result.projectId] = result.name;
            });

            setPackageNames(packageMap);
          } catch (error) {
            console.error('Error fetching packages:', error);
          }
        }
      } catch (error) {
        console.error('Error fetching job type details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobTypeAndJobs();
  }, [jobTypeName]);

  // Fetch chart data when duration changes
  useEffect(() => {
    const loadJobTypeStats = async () => {
      if (!jobType) return;

      setChartLoading(true);
      setChartError(null);

      const { chartData: data, error } = await fetchJobTypeStats(
        jobType.id,
        selectedDuration
      );

      setChartData(data);
      setChartError(error);
      setChartLoading(false);
    };

    loadJobTypeStats();
  }, [jobType, selectedDuration]);

  const formatChartDate = (date: Date) =>
    formatDateByDuration(date, selectedDuration);

  const handleRetry = async () => {
    if (!jobType) return;
    const { chartData: data, error } = await fetchJobTypeStats(
      jobType.id,
      selectedDuration
    );

    setChartData(data);
    setChartError(error);
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-periwinkle-light flex items-center justify-center'>
        <Spinner color='primary' size='lg' />
      </div>
    );
  }

  if (!jobType) {
    return (
      <div className='min-h-screen bg-periwinkle-light'>
        <NavigationBar />
        <div className='container mx-auto px-6 pt-20 pb-16 text-center'>
          <h1 className='text-4xl font-bold mb-4'>Job Type Not Found</h1>
          <p className='mb-6'>
            The job type &quot;{jobTypeName}&quot; could not be found.
          </p>
          <Button color='primary' radius='full' onPress={() => navigate('/')}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-periwinkle-light'>
      <NavigationBar />

      <div className='container mx-auto px-6 pt-20 pb-16'>
        {/* Header */}
        {/* Add breadcrumbs later */}
        <div className='flex items-center p-6 px-8'>
          <div>
            <h1 className='text-4xl font-bold'>{jobType.name}</h1>
            <div className='flex items-center gap-2 mt-1'>
              <Chip
                className={` text-medium text-default-900 ${
                  jobType.origin === 'salsaci'
                    ? 'bg-tint-light'
                    : 'bg-slate-200'
                }`}
                size='sm'
                variant='flat'
              >
                {jobType.origin === 'salsaci' ? 'Salsa CI' : 'External'}
              </Chip>
              {jobType.stage && <span>Stage: {jobType.stage}</span>}
              {jobType.is_critical === true && (
                <Chip color='danger' size='sm' variant='flat'>
                  Critical
                </Chip>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {jobType.description && (
          <div className='mb-8'>
            <h2 className='text-xl font-semibold mb-2'>Description</h2>
            <p className='text-default-600'>{jobType.description}</p>
          </div>
        )}

        {/* Stats Graph */}
        <LineChart
          title='Job Performance Stats'
          description={`Performance stats for ${jobType.name} job`}
          data={chartData}
          loading={chartLoading}
          error={chartError}
          selectedDuration={selectedDuration}
          formatDate={formatChartDate}
          onRetry={handleRetry}
          onDurationChange={setSelectedDuration}
        />

        {/* Recent Jobs Grid */}
        <CustomCard
          title='Recent Jobs'
          description={`Showing ${jobs.length} recent jobs of type "${jobType.name}"`}
          isBodyCardTransparent={true}
        >
          <div className='grid gap-4 lg:grid-cols-3 xl:grid-cols-4'>
            {jobs.map((job) => (
              <EntityCard
                key={job.id}
                title={`#${job.id}`}
                description={`${jobType.name} job for ${packageNames[job.project_id]}`}
                gitlabUrl={job.web_url || '#'}
                status={mapCIStatus(job.status)}
                jobInfo={{
                  id: job.id,
                  pipeline_id: job.pipeline_id,
                  project_id: job.project_id,
                  project_namespace: packageNames[job.project_id],
                  duration: job.duration,
                  runner: job.runner_info || 'Unknown runner',
                  finished_at: job.finished_at,
                  created_at: job.finished_at, // modify schema to include created_at
                  started_at: job.started_at,
                }}
              />
            ))}
            {jobs.length === 0 && (
              <div className='col-span-full text-center py-12'>
                <p className='text-default-500'>
                  No jobs found for this job type
                </p>
              </div>
            )}
          </div>
        </CustomCard>
      </div>
    </div>
  );
}
