import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Spinner,
  Input,
  Select,
  SelectItem,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from '@heroui/react';
import { TbLayoutGridFilled, TbPercentage } from 'react-icons/tb';
import { FaRegCircleDot } from 'react-icons/fa6';
import { IoFilter } from 'react-icons/io5';

import { SearchIcon } from '@/components/icons';
import NavigationBar from '@/components/NavigationBar';
import CustomCard from '@/components/ui/CustomCard';
import SuccessRateSparkline from '@/components/Sparklines';
import StatsSummaryGrid from '@/components/microComponents/StatsSummaryGrid';
import { jobTypesAPI, type JobType } from '@/services/api';
import JobTypesTreemap from '@/components/charts/JobTypesTreemap';
import JobTypesStackedStatus from '@/components/charts/JobTypesStackedStatus';
import { DEFAULT_DURATION_OPTIONS } from '@/constants/defaults';

export default function JobTypesScreen() {
  const navigate = useNavigate();
  const [jobTypes, setJobTypes] = useState<JobType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState('');
  const [originFilter, setOriginFilter] = useState<
    'all' | 'salsaci' | 'external'
  >('salsaci');
  const [sortBy, setSortBy] = useState<string>('name');
  const [dataViewMode, setDataViewMode] = useState<'treemap' | 'stacked'>(
    'stacked'
  );
  const [selectedDuration, setSelectedDuration] = useState('24h');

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
          const statsRes = await jobTypesAPI.getSummaryStats({
            jobTypeIds: ids.join(','),
            duration: selectedDuration,
          });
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
  }, [originFilter, selectedDuration]);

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

    // Sort by selected field
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'total_runs':
          return (b.stats?.total_runs || 0) - (a.stats?.total_runs || 0);
        case 'total_ci_minutes':
          return (
            (b.stats?.total_ci_minutes || 0) - (a.stats?.total_ci_minutes || 0)
          );
        case 'total_avg_duration':
          return (
            (b.stats?.total_avg_duration || 0) -
            (a.stats?.total_avg_duration || 0)
          );
        case 'success_rate':
          return (b.stats?.success_rate || 0) - (a.stats?.success_rate || 0);
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [jobTypes, filterValue, originFilter, sortBy]);

  const handleJobTypeClick = (jobTypeName: string) => {
    navigate(`/job-types/${jobTypeName}`);
  };

  const IconOnlyButton = (icon: React.ReactNode) => (
    <Button
      isIconOnly
      radius='full'
      size='lg'
      aria-label='Sort by'
      className='bg-white bg-opacity-50'
      startContent={icon}
    />
  );

  const DurationSelector = (
    <Select
      size='sm'
      radius='full'
      variant='flat'
      label='Show'
      style={{ padding: '0 25px' }}
      selectedKeys={[selectedDuration]}
      className='w-36 lg:w-40'
      aria-label='Duration'
      onChange={(e) => setSelectedDuration(e.target.value)}
    >
      {DEFAULT_DURATION_OPTIONS.map((option) => (
        <SelectItem key={option.key} textValue={option.label}>
          {option.label}
        </SelectItem>
      ))}
    </Select>
  );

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

        {/* Treemap / Stacked columns */}
        <CustomCard
          title={
            dataViewMode === 'treemap'
              ? 'Salsa CI Jobs Treemap'
              : 'Salsa CI Jobs Success Rates'
          }
          description={
            dataViewMode === 'treemap'
              ? `Grouped by stage (size = runs in ${DEFAULT_DURATION_OPTIONS.find((d) => d.key === selectedDuration)?.label.toLowerCase()}, label shows job name and success rate)`
              : 'Stacked status columns by job types'
          }
          headerContent={
            <div className='flex items-center gap-2'>
              {/* Duration Selector */}
              {DurationSelector}
              {/* Data View Mode Button Group */}
              <div className='flex bg-white bg-opacity-50 rounded-full'>
                <Button
                  isIconOnly
                  radius='full'
                  size='lg'
                  aria-label='Treemap view'
                  className={
                    dataViewMode === 'treemap'
                      ? 'text-tint-800 bg-tint-200'
                      : 'bg-transparent text-zinc-600'
                  }
                  startContent={<TbLayoutGridFilled size={20} />}
                  onPress={() => setDataViewMode('treemap')}
                />
                <Button
                  isIconOnly
                  radius='full'
                  size='lg'
                  aria-label='Stacked status view'
                  className={
                    dataViewMode === 'stacked'
                      ? 'text-tint-800 bg-tint-200'
                      : 'bg-transparent text-zinc-600'
                  }
                  startContent={<TbPercentage size={20} />}
                  onPress={() => setDataViewMode('stacked')}
                />
              </div>
            </div>
          }
        >
          {dataViewMode === 'treemap' ? (
            <JobTypesTreemap jobTypes={jobTypes} loading={loading} />
          ) : (
            <JobTypesStackedStatus jobTypes={jobTypes} loading={loading} />
          )}
        </CustomCard>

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
                className='lg:w-full w-48'
                size='lg'
                placeholder='Search'
                startContent={<SearchIcon className='text-slate-500' />}
                value={filterValue}
                onValueChange={setFilterValue}
              />
              <div>{DurationSelector}</div>
              <div>
                {/* Sort dropdown */}
                <Dropdown>
                  <DropdownTrigger>
                    {IconOnlyButton(<IoFilter size={20} />)}
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label='Sort by'
                    selectionMode='single'
                    defaultSelectedKeys={'name'}
                    selectedKeys={new Set([sortBy])}
                    onAction={(key) => setSortBy(String(key))}
                  >
                    <DropdownItem key='name'>Name</DropdownItem>
                    <DropdownItem key='total_runs'>Total Runs</DropdownItem>
                    <DropdownItem key='total_ci_minutes'>
                      CI Minutes
                    </DropdownItem>
                    <DropdownItem key='total_avg_duration'>
                      Avg Duration
                    </DropdownItem>
                    <DropdownItem key='success_rate'>Success Rate</DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </div>
              <div>
                {/* Origin dropdown */}
                <Dropdown>
                  <DropdownTrigger>
                    {IconOnlyButton(<FaRegCircleDot size={18} />)}
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label='Origin'
                    selectionMode='single'
                    defaultSelectedKeys={'salsaci'}
                    selectedKeys={new Set([originFilter])}
                    onAction={(key) =>
                      setOriginFilter(key as 'all' | 'salsaci' | 'external')
                    }
                  >
                    <DropdownItem key='all'>All Jobs</DropdownItem>
                    <DropdownItem key='salsaci'>Salsa CI Jobs</DropdownItem>
                    <DropdownItem key='external'>External Jobs</DropdownItem>
                  </DropdownMenu>
                </Dropdown>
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
                            duration={selectedDuration}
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
