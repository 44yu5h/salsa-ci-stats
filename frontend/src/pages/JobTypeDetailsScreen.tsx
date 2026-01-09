import type { ChartDataSeries } from '@/components/ui/LineChart';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spinner, Chip, Button } from '@heroui/react';
import { ImFlickr2 } from 'react-icons/im';

import NavigationBar from '@/components/NavigationBar';
import EntityCard from '@/components/ui/EntityCard';
import EntityGrid from '@/components/ui/EntityGrid';
import LineChart from '@/components/ui/LineChart';
import { mapCIStatus } from '@/utils/statusUtils';
import {
  jobTypesAPI,
  jobsAPI,
  packagesAPI,
  type JobType,
  type Job,
  type JobFilterParams,
} from '@/services/api';
import { fetchJobTypeStats } from '@/services/statsService';
import { formatDateByDuration } from '@/utils/formatters';
import CustomCard from '@/components/ui/CustomCard';
import { DEFAULT_LINE_CHART_DURATION } from '@/constants/defaults';

export default function JobTypeDetailsScreen() {
  const { jobTypeName } = useParams<{ jobTypeName: string }>();
  const navigate = useNavigate();
  const [jobType, setJobType] = useState<JobType | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [packageMap, setPackageMap] = useState<
    Record<number, { name: string; url: string }>
  >({});
  const [totalJobs, setTotalJobs] = useState(0);

  // Chart related states
  const [selectedDuration, setSelectedDuration] = useState(
    DEFAULT_LINE_CHART_DURATION
  );
  const [chartLoading, setChartLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataSeries[]>([]);
  const [chartError, setChartError] = useState<string | null>(null);

  // Fetch job type details
  useEffect(() => {
    const fetchJobTypeAndJobs = async () => {
      if (!jobTypeName) return;

      setLoading(true);
      try {
        const jobTypeResponse = await jobTypesAPI.getByName(jobTypeName);
        setJobType(jobTypeResponse.data);

        // Initial fetch with default filters
        await fetchJobs({});
      } catch (error) {
        console.error('Error getting job type details:', error);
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

  // Fetch jobs with set params
  const fetchJobs = useCallback(
    async (params: JobFilterParams) => {
      if (!jobTypeName) return;

      setLoading(true);

      try {
        const jobsResponse = await jobsAPI.getByJobType(jobTypeName, params);

        setJobs(jobsResponse.data.jobs);
        setTotalJobs(jobsResponse.data.total);

        const projectIds = [
          ...new Set(jobsResponse.data.jobs.map((job) => job.project_id)),
        ];

        if (projectIds.length > 0) {
          try {
            // Fetch all packages
            const packagePromises = projectIds.map((projectId) =>
              packagesAPI
                .getById(projectId)
                .then((response) => ({
                  projectId,
                  name: response.data.name_with_namespace,
                  url: response.data.web_url,
                }))
                .catch((error) => {
                  console.error(
                    `Failed to fetch package for project #${projectId}:`,
                    error
                  );

                  return {
                    projectId,
                    name: `Project ${projectId}`,
                    url: '#',
                  };
                })
            );

            const packageResults = await Promise.all(packagePromises);
            const map: Record<number, { name: string; url: string }> = {};
            packageResults.forEach((result) => {
              map[result.projectId] = { name: result.name, url: result.url };
            });
            setPackageMap(map);
          } catch (error) {
            console.error('Error fetching packages:', error);
          }
        }
      } catch (error) {
        console.error('Error fetching job type details:', error);
      } finally {
        setLoading(false);
      }
    },
    [jobTypeName]
  );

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

  if (loading && !jobs.length) {
    return (
      <div className='min-h-screen bg-grid-light flex items-center justify-center'>
        <Spinner color='primary' size='lg' />
      </div>
    );
  }

  if (!jobType) {
    return (
      <div className='min-h-screen bg-grid-light'>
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
    <div className='min-h-screen bg-grid-light'>
      <NavigationBar />

      <div className='container mx-auto px-6 pt-20'>
        {/* Header */}
        {/* Add breadcrumbs later */}

        <div className='flex items-center px-8 gap-5'>
          <h1 className='text-4xl font-bold'>{jobType.name}</h1>
          <div>
            <div className='flex items-center gap-2 mt-1'>
              <Chip
                className={`text-medium ${
                  jobType.origin === 'salsaci'
                    ? 'bg-tint-light'
                    : 'bg-slate-200'
                }`}
                size='sm'
                variant='flat'
              >
                {jobType.origin === 'salsaci' ? 'Salsa CI' : 'External'}
              </Chip>
              {jobType.stage && (
                <Chip
                  size='sm'
                  variant='flat'
                  className='text-medium bg-slate-100 gap-1 px-2'
                  startContent={<ImFlickr2 />}
                >
                  {jobType.stage}
                </Chip>
              )}
              {jobType.is_critical === true && (
                <Chip color='danger' size='sm' variant='flat'>
                  Critical
                </Chip>
              )}
            </div>
          </div>
        </div>
        <span className='p-8'> {jobType.description ?? undefined} </span>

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
        <EntityGrid
          entities={jobs}
          loading={loading}
          totalItems={totalJobs}
          title='Recent Jobs'
          description={`Showing jobs of type "${jobType.name}"`}
          emptyMessage='No jobs found for this job type'
          entityType='job'
          renderEntity={(job) => (
            <EntityCard
              title={`#${job.job_id}`}
              project={packageMap[job.project_id]?.name}
              projectWebUrl={packageMap[job.project_id]?.url}
              status={mapCIStatus(job.status)}
              jobInfo={{
                id: job.job_id,
                pipeline_id: job.pipeline_id,
                project_id: job.project_id,
                runner: job.runner_info || 'Unknown runner',
              }}
              timeInfo={{
                created_at: job.started_at, // TODO Use created_at after altering the schema
                started_at: job.started_at,
                finished_at: job.finished_at,
                duration: job.duration,
              }}
            />
          )}
          onFetch={fetchJobs}
        />
      </div>
    </div>
  );
}
