import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
  Chip,
  Divider,
  Spinner,
  Input,
  Select,
  SelectItem,
} from '@heroui/react';

import { SearchIcon } from '@/components/icons';
import NavigationBar from '@/components/NavigationBar';
import CustomCard from '@/components/ui/CustomCard';
import SuccessRateSparkline from '@/components/Sparklines';
import StatsSummaryGrid from '@/components/microComponents/StatsSummaryGrid';
import { jobTypesAPI, type JobType } from '@/services/api';
import JobTypesTreemap from '@/components/charts/JobTypesTreemap';

export default function JobTypesScreen() {
  const navigate = useNavigate();
  const [jobTypes, setJobTypes] = useState<JobType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState('');
  const [originFilter, setOriginFilter] = useState<
    'all' | 'salsaci' | 'external'
  >('salsaci');

  useEffect(() => {
    const fetchJobTypes = async () => {
      try {
        setLoading(true);
        const response = await jobTypesAPI.getAll();
        const allJobTypes = response.data;

        // Apply origin filter to decide which stats to fetch
        const filteredForStats =
          originFilter === 'all' || originFilter === 'external'
            ? allJobTypes
            : allJobTypes.filter((jt) => jt.origin === 'salsaci');

        setJobTypes(allJobTypes);

        // Fetch stats for filtered job types
        if (filteredForStats.length > 0) {
          const ids = filteredForStats.map((jt) => jt.id);
          const statsRes = await jobTypesAPI.getSummaryStats(ids);
          const statsMap = statsRes.data || {};

          setJobTypes((prev) =>
            prev.map((jt) =>
              statsMap[jt.id] ? { ...jt, stats: statsMap[jt.id] } : jt
            )
          );
        }
      } catch (error) {
        console.error('Failed to fetch job types:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobTypes();
  }, [originFilter]);

  const filteredJobTypes = useMemo(() => {
    let filtered = [...jobTypes];

    // Filter by search text
    if (filterValue) {
      filtered = filtered.filter(
        (jobType) =>
          jobType.name.toLowerCase().includes(filterValue.toLowerCase()) ||
          (jobType.description &&
            jobType.description
              .toLowerCase()
              .includes(filterValue.toLowerCase()))
      );
    }

    // Filter by origin
    if (originFilter !== 'all') {
      filtered = filtered.filter((jobType) => jobType.origin === originFilter);
    }

    return filtered;
  }, [jobTypes, filterValue, originFilter]);

  const handleJobTypeClick = (jobTypeName: string) => {
    navigate(`/job-types/${jobTypeName}`);
  };

  return (
    <div className='min-h-screen bg-grid-light'>
      <NavigationBar />

      <div className='container mx-auto px-6 pt-20 pb-16'>
        <div className='mb-4 px-8'>
          <h1 className='text-4xl font-bold mb-2'>Job Types</h1>
          <p className='text-default-500 text-base'>
            Browse and explore all job types ran in & on top of Salsa CI
          </p>
        </div>

        {/* Treemap component */}
        <JobTypesTreemap jobTypes={jobTypes} loading={loading} />

        <CustomCard
          isBodyCardTransparent={true}
          title={
            originFilter === 'all'
              ? 'All Job Types'
              : originFilter === 'salsaci'
                ? 'Jobs in Salsa CI'
                : 'External Jobs ran on top of Salsa CI'
          }
          description={`Showing ${filteredJobTypes.length} of ${jobTypes.length} job types`}
          headerContent={
            <div className='flex gap-4 items-end text-medium'>
              <Input
                isClearable
                radius='full'
                className='w-full max-w-sm'
                size='lg'
                placeholder='Search'
                startContent={<SearchIcon className='text-slate-500' />}
                value={filterValue}
                onValueChange={setFilterValue}
              />
              <div>
                <Select
                  label='Origin'
                  size='sm'
                  radius='full'
                  className='w-40'
                  style={{ padding: '0 25px' }}
                  onChange={(e) =>
                    setOriginFilter(
                      e.target.value as 'all' | 'salsaci' | 'external'
                    )
                  }
                >
                  <SelectItem key='all'>All</SelectItem>
                  <SelectItem key='salsaci'>Salsa CI</SelectItem>
                  <SelectItem key='external'>External</SelectItem>
                </Select>
              </div>
            </div>
          }
        >
          {loading ? (
            <div className='flex justify-center items-center py-20'>
              <Spinner color='primary' size='lg' />
            </div>
          ) : (
            <div className='grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
              {filteredJobTypes.map((jobType) => (
                <Card
                  key={jobType.id}
                  isPressable
                  className='rounded-[24px]'
                  onPress={() => handleJobTypeClick(jobType.name)}
                >
                  <CardBody className='p-4'>
                    <div className='flex flex-col h-full'>
                      {/* Card Header */}
                      <div className='flex items-center justify-between mb-2'>
                        <Chip
                          variant='flat'
                          className='min-w-0 overflow-clip text-md text-zinc bg-zinc-100 flex-1'
                        >
                          {jobType.name}
                        </Chip>
                        <Chip
                          className={
                            jobType.origin === 'salsaci'
                              ? 'bg-tint-light text-sm'
                              : 'bg-slate-200 text-sm'
                          }
                          size='sm'
                          variant='flat'
                        >
                          {jobType.origin === 'salsaci'
                            ? 'Salsa CI'
                            : 'External'}
                        </Chip>
                      </div>

                      {/* Card Body */}
                      <div className='p-2 flex justify-between'>
                        {jobType.stage && (
                          <div className='text-sm flex-col flex'>
                            <span className='text-gray-400 text-xs'>Stage</span>
                            {jobType.stage}
                          </div>
                        )}
                        {jobType.origin === 'salsaci' && (
                          <SuccessRateSparkline
                            jobTypeId={jobType.id}
                            dangerThreshold={85}
                            width={110}
                            height={40}
                          />
                        )}
                      </div>

                      {/* Stats of the job type */}
                      <StatsSummaryGrid stats={jobType.stats} />

                      {/* Description */}
                      <div
                        className='text-sm text-default-500 flex-grow line-clamp-2'
                        title={jobType.description ?? undefined}
                      >
                        {jobType.description || 'No description provided'}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}

              {filteredJobTypes.length === 0 && (
                <div className='col-span-full flex justify-center items-center py-10'>
                  <p className='text-default-500'>
                    No job types found matching your filters
                  </p>
                </div>
              )}
            </div>
          )}
        </CustomCard>
      </div>
    </div>
  );
}
