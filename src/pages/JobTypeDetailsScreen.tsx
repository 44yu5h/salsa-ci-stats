import type { ChartDataSeries } from '@/components/ui/LineChart';
import type { RangeValue, DateValue } from '@heroui/react';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Spinner,
  Chip,
  Button,
  Select,
  SelectItem,
  Spacer,
  Pagination,
  Slider,
  CheckboxGroup,
  Checkbox,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from '@heroui/react';
import { DateRangePicker } from '@heroui/date-picker';
import { getLocalTimeZone } from '@internationalized/date';

import NavigationBar from '@/components/NavigationBar';
import CustomCard from '@/components/ui/CustomCard';
import EntityCard from '@/components/ui/EntityCard';
import LineChart from '@/components/ui/LineChart';
import { mapCIStatus } from '@/utils/statusUtils';
import { formatDuration } from '@/utils/formatters';
import {
  jobTypesAPI,
  jobsAPI,
  packagesAPI,
  type JobType,
  type Job,
  type JobFilterParams,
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
  const [totalJobs, setTotalJobs] = useState(0);

  // Chart related states
  const [selectedDuration, setSelectedDuration] = useState('7d');
  const [chartLoading, setChartLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataSeries[]>([]);
  const [chartError, setChartError] = useState<string | null>(null);

  // Sorting, filtering and pagination states
  const [sortBy, setSortBy] = useState('started_at');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [durationRange, setDurationRange] = useState<[number, number]>([
    0, 3600,
  ]);
  const [dateRange, setDateRange] = useState<RangeValue<DateValue> | null>(
    null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(36);
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  // Track current applied filters
  const [appliedStatusFilter, setAppliedStatusFilter] = useState<string[]>([]);
  const [appliedDurationRange, setAppliedDurationRange] = useState<
    [number, number]
  >([0, 3600]);
  const [appliedDateRange, setAppliedDateRange] =
    useState<RangeValue<DateValue> | null>(null);

  // Status options for filter - ones that are actually reported by gitlab API
  const statusOptions = [
    { value: 'success', label: 'Passed' },
    { value: 'failed', label: 'Failed' },
    { value: 'running', label: 'Running' },
    { value: 'pending', label: 'Pending' },
    { value: 'canceled', label: 'Canceled' },
    { value: 'manual', label: 'Manual' },
    { value: 'created', label: 'Created' },
  ];

  // Fetch job type details
  useEffect(() => {
    const fetchJobTypeAndJobs = async () => {
      if (!jobTypeName) return;

      setLoading(true);
      try {
        const jobTypeResponse = await jobTypesAPI.getByName(jobTypeName);
        setJobType(jobTypeResponse.data);

        // Initial fetch with default filters
        await fetchData();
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
  const fetchJobsWithParams = async (params: JobFilterParams) => {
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

  // Main function to apply filters and fetching data
  const applyFiltersAndFetch = useCallback(
    (updates: Partial<JobFilterParams & { applyFilters?: boolean }> = {}) => {
      // Update state first if needed
      if (updates.sortBy !== undefined) setSortBy(updates.sortBy);
      if (updates.sortOrder !== undefined) setSortOrder(updates.sortOrder);
      if (updates.page !== undefined) setCurrentPage(updates.page);
      if (updates.limit !== undefined) setPageSize(updates.limit);

      // For filtering, update the applied filter states
      if (updates.applyFilters) {
        setAppliedStatusFilter(statusFilter);
        setAppliedDurationRange(durationRange);
        setAppliedDateRange(dateRange);
        setIsFilterVisible(false);
      }

      // Build params with all currently applied filters
      const params: JobFilterParams = {
        sortBy: updates.sortBy !== undefined ? updates.sortBy : sortBy,
        sortOrder:
          updates.sortOrder !== undefined ? updates.sortOrder : sortOrder,
        page: updates.page !== undefined ? updates.page : currentPage,
        limit: updates.limit !== undefined ? updates.limit : pageSize,
      };

      // Add filter parameters
      const filterStatus = updates.applyFilters
        ? statusFilter
        : appliedStatusFilter;

      if (filterStatus.length > 0) {
        params.status = filterStatus.join(',');
      }

      const filterDuration = updates.applyFilters
        ? durationRange
        : appliedDurationRange;
      if (filterDuration[0] > 0 || filterDuration[1] < 3600) {
        params.minDuration = filterDuration[0];
        params.maxDuration = filterDuration[1];
      }

      const filterDateRange = updates.applyFilters
        ? dateRange
        : appliedDateRange;
      if (filterDateRange) {
        params.startDate = filterDateRange.start
          .toDate(getLocalTimeZone())
          .toISOString();
        params.endDate = filterDateRange.end
          .toDate(getLocalTimeZone())
          .toISOString();
      }

      // Fetch jobs with constructed params
      fetchJobsWithParams(params);
    },
    [
      sortBy,
      sortOrder,
      currentPage,
      pageSize,
      statusFilter,
      durationRange,
      dateRange,
      appliedStatusFilter,
      appliedDurationRange,
      appliedDateRange,
    ]
  );

  const fetchData = useCallback(() => {
    applyFiltersAndFetch();
  }, [applyFiltersAndFetch]);

  const handleResetFilters = useCallback(() => {
    // Reset filter states
    setStatusFilter([]);
    setDurationRange([0, 3600]);
    setDateRange(null);

    // Reset applied filter states
    setAppliedStatusFilter([]);
    setAppliedDurationRange([0, 3600]);
    setAppliedDateRange(null);

    // Fetch now with default params
    applyFiltersAndFetch({
      sortBy: 'started_at',
      sortOrder: 'DESC',
      page: 1,
    });
  }, [applyFiltersAndFetch]);

  const handleApplyFilters = useCallback(() => {
    applyFiltersAndFetch({ page: 1, applyFilters: true });
  }, [applyFiltersAndFetch]);

  const handleSortChange = useCallback(
    (field: string) => {
      const newSortOrder =
        sortBy === field ? (sortOrder === 'ASC' ? 'DESC' : 'ASC') : 'DESC';
      applyFiltersAndFetch({ sortBy: field, sortOrder: newSortOrder });
    },
    [sortBy, sortOrder, applyFiltersAndFetch]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      applyFiltersAndFetch({ page });
    },
    [applyFiltersAndFetch]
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
          description={`Showing jobs of type "${jobType.name}"`}
          isBodyCardTransparent={true}
          headerContent={
            <div className='flex flex-wrap gap-2 items-center'>
              {/* Sort dropdown */}
              <Dropdown>
                <DropdownTrigger>
                  <Button>
                    Sort: {sortBy} {sortOrder}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu
                  aria-label='Sort options'
                  onAction={(key) => handleSortChange(key as string)}
                >
                  <DropdownItem key='started_at' textValue='Start time'>
                    Start Time {sortBy === 'started_at' ? sortOrder : ''}
                  </DropdownItem>
                  <DropdownItem key='finished_at' textValue='Finish time'>
                    Finish Time {sortBy === 'finished_at' ? sortOrder : ''}
                  </DropdownItem>
                  <DropdownItem key='duration' textValue='Duration'>
                    Duration {sortBy === 'duration' ? sortOrder : ''}
                  </DropdownItem>
                  <DropdownItem key='status' textValue='Status'>
                    Status {sortBy === 'status' ? sortOrder : ''}
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>

              {/* Filter button */}
              <Button onPress={() => setIsFilterVisible(!isFilterVisible)}>
                {appliedStatusFilter.length > 0 ||
                appliedDurationRange[0] > 0 ||
                appliedDurationRange[1] < 3600 ||
                appliedDateRange !== null
                  ? 'Filters Applied!'
                  : 'Filters'}
              </Button>

              {/* Items per page selector */}
              <Select
                label='Show'
                value={pageSize.toString()}
                selectedKeys={[pageSize.toString()]}
                className='w-24'
                onChange={(e) => {
                  const newPageSize = Number(e.target.value);
                  applyFiltersAndFetch({ limit: newPageSize, page: 1 });
                }}
              >
                {[36, 48, 60, 120].map((size) => (
                  // Multiples of 12 respecting the grid layout
                  <SelectItem key={size} textValue={size.toString()}>
                    {size}
                  </SelectItem>
                ))}
              </Select>
            </div>
          }
        >
          {/* Filter panel */}
          {isFilterVisible && (
            <div className='mb-6 p-4 bg-white rounded-lg'>
              <h3 className='text-md mb-3'>Filter Jobs</h3>

              <div>
                {/* Status filter */}
                <div>
                  <h4 className='text-sm mb-2'>Status</h4>
                  <CheckboxGroup
                    value={statusFilter}
                    onChange={setStatusFilter as (values: string[]) => void}
                  >
                    {statusOptions.map((status) => (
                      <Checkbox key={status.value} value={status.value}>
                        {status.label}
                      </Checkbox>
                    ))}
                  </CheckboxGroup>
                </div>

                <Spacer y={10} />

                {/* Duration range filter */}
                <div>
                  <h4 className='text-sm mb-2'>Duration (seconds)</h4>
                  <Slider
                    label='Duration'
                    step={10}
                    maxValue={3600}
                    minValue={0}
                    value={durationRange}
                    className='max-w-md'
                    onChange={(value) => {
                      let newRange: [number, number];

                      if (Array.isArray(value)) {
                        newRange = value as [number, number];
                        setDurationRange(newRange);
                      }
                    }}
                  />
                  <div className='text-sm mt-2'>
                    {formatDuration(durationRange[0])} -{' '}
                    {formatDuration(durationRange[1])}
                  </div>
                </div>

                <Spacer y={10} />

                {/* Date range picker */}
                <div className='max-w-md'>
                  <h4 className='text-sm mb-2'>Date Range</h4>
                  <DateRangePicker
                    label='Date range'
                    aria-label='Date range picker for filtering jobs'
                    value={dateRange}
                    onChange={setDateRange}
                  />
                </div>
              </div>

              <div className='flex justify-end mt-4 gap-2'>
                <Button variant='flat' onPress={handleResetFilters}>
                  Reset
                </Button>
                <Button color='primary' onPress={handleApplyFilters}>
                  Apply Filters
                </Button>
              </div>
            </div>
          )}

          {loading && (
            <div className='text-center py-8'>
              <Spinner />
            </div>
          )}

          {!loading && (
            <>
              <div className='grid gap-4 lg:grid-cols-2 xl:grid-cols-4'>
                {jobs.map((job) => (
                  <EntityCard
                    key={job.id}
                    title={`#${job.job_id}`}
                    description={`${jobType.name} job for ${packageNames[job.project_id]}`}
                    gitlabUrl={job.web_url || '#'}
                    status={mapCIStatus(job.status)}
                    jobInfo={{
                      id: job.job_id,
                      pipeline_id: job.pipeline_id,
                      project_id: job.project_id,
                      project_namespace: packageNames[job.project_id],
                      duration: job.duration,
                      runner: job.runner_info || 'Unknown runner',
                      finished_at: job.finished_at,
                      created_at: job.finished_at,
                      started_at: job.started_at,
                    }}
                  />
                ))}
                {jobs.length === 0 && (
                  <div className='col-span-full text-center py-12'>
                    <p className='text-default-500'>
                      No jobs found with the current filters
                    </p>
                  </div>
                )}
              </div>

              {/* Pagination */}
              <div className='flex justify-center mt-6'>
                <Pagination
                  total={Math.ceil(totalJobs / pageSize)}
                  initialPage={1}
                  page={currentPage}
                  onChange={handlePageChange}
                />
              </div>
              <div className='text-center text-sm text-gray-500 mt-2'>
                Showing {jobs.length} of {totalJobs} jobs
              </div>
            </>
          )}
        </CustomCard>
      </div>
    </div>
  );
}
