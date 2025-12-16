import {
  Select,
  SelectItem,
  Spinner,
  Tooltip,
  Avatar,
  Chip,
  Divider,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSection,
  Switch,
  Card,
  CardBody,
} from '@heroui/react';
import { ResponsiveLine } from '@nivo/line';
import { useState, useEffect } from 'react';
import { FaCodeMerge } from 'react-icons/fa6';
import {
  TbChartArcs3,
  TbChartLine,
  TbCalendar,
  TbHash,
  TbPercentage,
} from 'react-icons/tb';

import CustomCard from '@/components/ui/CustomCard';
import MergeRequestModal from '@/components/ui/MergeRequestModal';
import {
  useMergeRequests,
  findClosestDataPoint,
  type MergeRequest,
  type ChartDataPoint,
} from '@/services/mergeRequestService';
import { DEFAULT_DURATION_OPTIONS, type Option } from '@/constants/defaults';
import RadarChart from '@/components/charts/RadarChart';
import CalendarHeatmap from '@/components/charts/CalendarHeatmap';
import {
  transformSeriesByViewMode,
  getPipelineSeriesForMR,
} from '@/services/statsService';

export interface ChartDataSeries {
  id: string;
  data: ChartDataPoint[];
  color: string;
}

interface LineChartProps {
  title: string;
  description: string;
  data: ChartDataSeries[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  selectedDuration: string;
  onDurationChange: (duration: string) => void;
  durationOptions?: Option[];
  formatDate: (date: Date) => string;
}

const LineChart = ({
  title,
  description,
  data,
  loading,
  error,
  onRetry,
  selectedDuration,
  onDurationChange,
  durationOptions = DEFAULT_DURATION_OPTIONS,
  formatDate,
}: LineChartProps) => {
  const handleDurationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onDurationChange(e.target.value);
  };

  // Data view mode state
  const [dataViewMode, setDataViewMode] = useState<'count' | 'rate'>('count');

  // MR configuration state
  const [mrEnabled, setMrEnabled] = useState(true);
  const [avatarSize, setAvatarSize] = useState<
    'xs' | 'sm' | 'md' | 'lg' | 'xl'
  >('sm');
  const [slicesEnabled, setSlicesEnabled] = useState(true);

  // Radar chart visibility
  const [radarEnabled, setRadarEnabled] = useState(false);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMergeRequest, setSelectedMergeRequest] =
    useState<MergeRequest | null>(null);

  const [viewMode, setViewMode] = useState<'chart' | 'calendar'>('chart');

  // Dynamic avatar size based on selection
  const getAvatarSize = () => {
    const baseSize = 22;
    switch (avatarSize) {
      case 'xs':
        return baseSize * 0.5;
      case 'sm':
        return baseSize * 0.8;
      case 'md':
        return baseSize;
      case 'lg':
        return baseSize * 1.2;
      case 'xl':
        return baseSize * 1.6;
    }
  };

  const AVATAR_SIZE = getAvatarSize();

  // Now passing the selectedDuration to the hook to fetch merge requests
  const { mergeRequests: visibleMergeRequests } = useMergeRequests(
    mrEnabled ? selectedDuration : ''
  );

  // Transform data based on view mode
  const transformedData = transformSeriesByViewMode(data, dataViewMode);

  // Grab the main pipeline series for position of merge request markers
  const pipelineDataSeries = getPipelineSeriesForMR(
    dataViewMode,
    data,
    transformedData
  );

  // Responsive height:
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);
  const height = isMobile ? 280 : 350;

  // Custom layer for rendering merge request avatars on the chart
  const MergeRequestAvatarLayer = ({
    xScale,
    yScale,
  }: {
    xScale: (value: Date) => number;
    yScale: (value: number) => number;
  }) => {
    if (!mrEnabled || !pipelineDataSeries || visibleMergeRequests.length === 0)
      return null;

    const handleAvatarClick = (mr: MergeRequest) => {
      setSelectedMergeRequest(mr);
      setIsModalOpen(true);
    };

    return (
      <g>
        {visibleMergeRequests.map((mr) => {
          const nearestDataPoint = findClosestDataPoint(
            mr.merged_at,
            pipelineDataSeries.data
          );
          if (!nearestDataPoint) return null;

          const avatarXPosition = xScale(nearestDataPoint.x);
          const avatarYPosition = yScale(nearestDataPoint.y);

          return (
            <foreignObject
              key={mr.iid}
              x={avatarXPosition - AVATAR_SIZE}
              y={avatarYPosition - AVATAR_SIZE}
              width={AVATAR_SIZE * 2}
              height={AVATAR_SIZE * 2}
              className='overflow-visible'
            >
              <Tooltip
                content={
                  <>
                    <div className='p-2 flex justify-start items gap-3'>
                      <Avatar
                        src={mr.author_avatar_url}
                        name={mr.author_name}
                        size='lg'
                      />
                      <div className='flex-1'>
                        <p className='font-semibold text-sm truncate'>
                          {mr.author_name.split(' ')[0]}
                        </p>
                        <p className='text-xs text-default-500 truncate'>
                          @{mr.author_username}
                        </p>
                        <p className='text-xs text-default-500 truncate'>
                          {new Date(mr.merged_at).toLocaleString()}
                        </p>
                      </div>
                      <Chip variant='flat' size='md' color='success'>
                        !{mr.iid}
                      </Chip>
                    </div>
                    <Divider />
                    <div className='px-2 py-2 max-w-fit'>
                      <p
                        className='text-sm font-semibold truncate'
                        style={{
                          display: 'block',
                          maxWidth: '100%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'pre-line',
                          wordBreak: 'break-word',
                        }}
                        title={mr.title}
                      >
                        {mr.title.length > 100
                          ? mr.title.slice(0, 100) + '...'
                          : mr.title}
                      </p>
                    </div>
                  </>
                }
                placement='top'
                delay={50}
                closeDelay={50}
                className='w-64 bg-white shadow-medium rounded-2xl p-2 pointer-events-auto'
              >
                <div className='flex items-center justify-center cursor-pointer hover:scale-150'>
                  <Avatar
                    src={mr.author_avatar_url}
                    name={mr.author_name.charAt(0)}
                    className='border-2 border-white hover:shadow-xl transition-all duration-50'
                    style={{
                      width: `${AVATAR_SIZE * 1.5}px`,
                      height: `${AVATAR_SIZE * 1.5}px`,
                    }}
                    onClick={() => handleAvatarClick(mr)}
                  />
                </div>
              </Tooltip>
            </foreignObject>
          );
        })}
      </g>
    );
  };

  // Buttons for CustomCard side switcher
  const switchCardButtons = [
    {
      icon: <TbChartLine size={16} />,
      label: 'Chart',
      isSelected: viewMode === 'chart',
      onPress: () => setViewMode('chart'),
    },
    {
      icon: <TbCalendar size={16} />,
      label: 'Calendar',
      isSelected: viewMode === 'calendar',
      onPress: () => setViewMode('calendar'),
    },
  ];

  // ================== Main LineChart component rendering ==================

  return (
    <>
      {viewMode === 'chart' ? (
        <>
          <CustomCard
            title={title}
            description={description}
            isBodyCardTransparent={'true&p-0'}
            switchCardButtons={switchCardButtons}
            headerContent={
              <div className='flex items-center gap-2'>
                {/* Data View Mode Button Group */}
                <div className='flex bg-white bg-opacity-50 rounded-full'>
                  <Button
                    isIconOnly
                    radius='full'
                    size='lg'
                    className={
                      dataViewMode === 'count'
                        ? 'text-tint-800 bg-tint-200'
                        : 'bg-transparent text-zinc-600'
                    }
                    startContent={<TbHash size={20} />}
                    onPress={() => setDataViewMode('count')}
                  />
                  <Button
                    isIconOnly
                    radius='full'
                    size='lg'
                    className={
                      dataViewMode === 'rate'
                        ? 'text-tint-800 bg-tint-200'
                        : 'bg-transparent text-zinc-600'
                    }
                    startContent={<TbPercentage size={20} />}
                    onPress={() => setDataViewMode('rate')}
                  />
                </div>

                {/* Radar toggle button */}
                <Button
                  isIconOnly
                  radius='full'
                  size='lg'
                  className={
                    radarEnabled
                      ? 'text-blue-800 bg-blue-100'
                      : 'bg-white bg-opacity-50 text-zinc-600'
                  }
                  startContent={<TbChartArcs3 size={22} />}
                  onPress={() => setRadarEnabled((v) => !v)}
                />

                <Dropdown>
                  <DropdownTrigger
                    onPress={() => (!mrEnabled ? setMrEnabled(true) : '')}
                  >
                    <Button
                      isIconOnly
                      radius='full'
                      size='lg'
                      className={
                        mrEnabled
                          ? 'text-purple-800 bg-purple-200'
                          : 'bg-white bg-opacity-50 text-zinc-600'
                      }
                    >
                      <FaCodeMerge size={18} />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    variant='light'
                    aria-label='Merge Request Options'
                    className='w-72'
                  >
                    <DropdownSection showDivider>
                      <DropdownItem
                        key='toggle'
                        className='cursor-default'
                        textValue='Enable Merge Requests'
                      >
                        <div className='flex items-center justify-between'>
                          <span>Enable Merge Requests</span>
                          <Switch
                            size='sm'
                            isSelected={mrEnabled}
                            onValueChange={setMrEnabled}
                          />
                        </div>
                      </DropdownItem>
                    </DropdownSection>
                    <>
                      <DropdownSection title='Merge Request Settings'>
                        <DropdownItem
                          key='avatar-size'
                          className='cursor-default'
                          isReadOnly={mrEnabled}
                          textValue='Avatar Size'
                        >
                          <div className='flex items-center justify-between'>
                            <span>Avatar Size</span>
                            <div className='flex bg-gray-100 rounded-lg'>
                              {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map(
                                (size) => (
                                  <Button
                                    key={size}
                                    size='sm'
                                    variant={
                                      avatarSize === size ? 'solid' : 'light'
                                    }
                                    color={
                                      avatarSize === size
                                        ? 'primary'
                                        : 'default'
                                    }
                                    className='min-w-8 h-6 px-1 text-xs'
                                    onPress={() => setAvatarSize(size)}
                                  >
                                    {size.toUpperCase()}
                                  </Button>
                                )
                              )}
                            </div>
                          </div>
                        </DropdownItem>
                        <DropdownItem
                          key='slices'
                          className='cursor-default'
                          textValue='Enable x-slices tooltips'
                        >
                          <div className='flex items-center justify-between'>
                            <span>Enable x-slices tooltips</span>
                            <Switch
                              size='sm'
                              isSelected={slicesEnabled}
                              onValueChange={setSlicesEnabled}
                            />
                          </div>
                        </DropdownItem>
                      </DropdownSection>
                    </>
                  </DropdownMenu>
                </Dropdown>
                <Select
                  size='sm'
                  label='Duration'
                  style={{ padding: '0 25px' }}
                  radius='full'
                  defaultSelectedKeys={[selectedDuration]}
                  value={selectedDuration}
                  className='w-40'
                  onChange={handleDurationChange}
                >
                  {durationOptions.map((option) => (
                    <SelectItem key={option.key}>{option.label}</SelectItem>
                  ))}
                </Select>
              </div>
            }
          >
            <div className='flex flex-nowrap gap-4'>
              {/* first child: Line chart */}
              <Card className='shadow-none z-10 rounded-[30px] bg-white w-full inline-flex h-full'>
                <CardBody className='py-6 px-2'>
                  <div className='w-full' style={{ height }}>
                    {loading ? (
                      <div className='flex items-center justify-center h-full'>
                        <Spinner color='primary' />
                      </div>
                    ) : error ? (
                      <div className='flex items-center justify-center h-full'>
                        <div className='text-center'>
                          <p className='text-default-500 mb-2'>{error}</p>
                          {onRetry && (
                            <button
                              className='text-primary hover:underline'
                              onClick={onRetry}
                            >
                              Retry
                            </button>
                          )}
                        </div>
                      </div>
                    ) : data.length === 0 ? (
                      <div className='flex items-center justify-center h-full'>
                        <p className='text-default-500'>
                          No data available for the selected period
                        </p>
                      </div>
                    ) : (
                      <ResponsiveLine
                        data={transformedData}
                        margin={{ top: 20, right: 30, bottom: 50, left: 40 }}
                        xScale={{
                          type: 'time',
                          format: 'native',
                        }}
                        xFormat={(date) => formatDate(date as Date)}
                        yScale={{
                          type: 'linear',
                          min: 0,
                          max: dataViewMode === 'rate' ? 100 : 'auto',
                        }}
                        curve='monotoneX'
                        axisBottom={{
                          format: formatDate,
                          tickValues:
                            selectedDuration === '24h'
                              ? 8
                              : selectedDuration === '7d'
                                ? 8
                                : 9,
                        }}
                        axisLeft={{
                          format: (value) =>
                            dataViewMode === 'rate'
                              ? `${value}%`
                              : value.toString(),
                        }}
                        enablePoints={false}
                        enableArea={true}
                        enableSlices={
                          mrEnabled ? (slicesEnabled ? 'x' : undefined) : 'x'
                        }
                        areaOpacity={0.15}
                        layers={[
                          'grid',
                          'axes',
                          'areas',
                          'crosshair',
                          'lines',
                          'points',
                          'slices',
                          'legends',
                          MergeRequestAvatarLayer,
                        ]}
                        legends={[
                          {
                            anchor: 'bottom-right',
                            direction: 'row',
                            justify: false,
                            translateY: 52,
                            itemsSpacing: 0,
                            itemDirection: 'left-to-right',
                            itemWidth: 80,
                            itemHeight: 20,
                            symbolSize: 12,
                            symbolShape: 'circle',
                            itemOpacity: 0.5,
                          },
                        ]}
                        theme={{
                          axis: {
                            ticks: {
                              text: {
                                fontSize: 12,
                                fill: '#bbb',
                              },
                            },
                          },
                          grid: {
                            line: {
                              stroke: '#eaeaea',
                              strokeWidth: 1,
                            },
                          },
                          tooltip: {
                            container: {
                              backgroundColor: 'white',
                              boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
                              borderRadius: '20px',
                              padding: '10px 15px',
                            },
                          },
                        }}
                        colors={{ datum: 'color' }}
                      />
                    )}
                  </div>
                </CardBody>
              </Card>

              {/* 2nd child: Radar chart */}
              {radarEnabled && (
                <Card className='shadow-none z-10 rounded-[30px] bg-white min-w-fit inline-flex h-full'>
                  <CardBody className='p-6'>
                    <div
                      className='w-full justify-self-center min-w-[300px] md:w-[300px] lg:w-[330px] 2xl:w-[360px]'
                      style={{ height }}
                    >
                      {true && (
                        <RadarChart
                          series={data}
                          height={height}
                          selectedDuration={selectedDuration}
                        />
                      )}
                    </div>
                  </CardBody>
                </Card>
              )}
            </div>
          </CustomCard>
          <MergeRequestModal
            isOpen={isModalOpen}
            mergeRequest={selectedMergeRequest}
            onClose={() => setIsModalOpen(false)}
          />
        </>
      ) : (
        <CustomCard
          title='Pipeline Calendar'
          description='Daily pipeline activity over the past year'
          switchCardButtons={switchCardButtons}
        >
          <div className='w-full h-auto min-h-0'>
            <CalendarHeatmap />
          </div>
        </CustomCard>
      )}
    </>
  );
};

export default LineChart;
