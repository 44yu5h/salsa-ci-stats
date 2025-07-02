import { useState, useEffect, useMemo } from 'react';
import { Spinner } from '@heroui/react';

import NavigationBar from '@/components/NavigationBar';
import CustomCard from '@/components/ui/CustomCard';
import JobTypesTable from '@/components/JobTypesTable';
import JobTypesFilter from '@/components/JobTypesFilter';
import PipelineStatsGraph from '@/components/PipelineStatsGraph';
import { statsAPI, jobTypesAPI, type JobType } from '@/services/api';

export default function HomeScreen() {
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
  const [filterValue, setFilterValue] = useState('');
  const [originFilter, setOriginFilter] = useState<
    'all' | 'salsaci' | 'external'
  >('salsaci');

  // Calculate filtered count for description
  const filteredJobTypesCount = useMemo(() => {
    let filtered = [...jobTypes];

    if (filterValue) {
      filtered = filtered.filter(
        (jobType) =>
          jobType.name.toLowerCase().includes(filterValue.toLowerCase()) ||
          (jobType.description &&
            jobType.description
              .toLowerCase()
              .includes(filterValue.toLowerCase())) ||
          (jobType.stage &&
            jobType.stage.toLowerCase().includes(filterValue.toLowerCase()))
      );
    }

    if (originFilter !== 'all') {
      filtered = filtered.filter((jobType) => jobType.origin === originFilter);
    }

    return filtered.length;
  }, [jobTypes, filterValue, originFilter]);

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

  const handleJobTypeClick = (jobTypeName: string) => {
    // Navigate to specific job type view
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
            <CustomCard
              title='Pipeline Stats'
              description='Pipeline activity over time'
            >
              <div className='min-h-[400px] w-full'>
                <PipelineStatsGraph />
              </div>
            </CustomCard>
          </div>
        </div>

        {/* Job Types Table */}
        <CustomCard
          title='Job Types'
          description={`Showing ${filteredJobTypesCount} of ${jobTypes.length} job types`}
          headerContent={
            <JobTypesFilter
              filterValue={filterValue}
              onFilterChange={setFilterValue}
              originFilter={originFilter}
              onOriginFilterChange={setOriginFilter}
              jobTypes={jobTypes}
            />
          }
        >
          <JobTypesTable
            jobTypes={jobTypes}
            loading={jobTypesLoading}
            onJobTypeClick={handleJobTypeClick}
            filterValue={filterValue}
            originFilter={originFilter}
          />
        </CustomCard>
      </div>
    </div>
  );
}
