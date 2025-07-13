import {
  Select,
  SelectItem,
  Spinner,
  Tooltip,
  Avatar,
  Chip,
  Divider,
} from '@heroui/react';
import { ResponsiveLine } from '@nivo/line';

import CustomCard from '@/components/ui/CustomCard';
import {
  useMergeRequests,
  findClosestDataPoint,
  type MergeRequest,
  type ChartDataPoint,
} from '@/services/mergeRequestService';

export interface ChartDataSeries {
  id: string;
  data: ChartDataPoint[];
  color: string;
}

export interface DurationOption {
  key: string;
  label: string;
}

const DEFAULT_DURATIONS: DurationOption[] = [
  { key: '24h', label: 'Last 24 Hours' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '6m', label: 'Last 6 Months' },
  { key: '1y', label: 'Last Year' },
];

interface LineChartProps {
  title: string;
  description: string;
  data: ChartDataSeries[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  selectedDuration: string;
  onDurationChange: (duration: string) => void;
  durationOptions?: DurationOption[];
  formatDate: (date: Date) => string;
  height?: number;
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
  durationOptions = DEFAULT_DURATIONS,
  formatDate,
  height = 350,
}: LineChartProps) => {
  const handleDurationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onDurationChange(e.target.value);
  };

  const AVATAR_SIZE = 16;

  // Now passing the selectedDuration to the hook to fetch merge requests
  const {
    mergeRequests: visibleMergeRequests,
    isLoading: mergeRequestsLoading,
  } = useMergeRequests(selectedDuration);

  // Grab the main pipeline series for position of merge request markers
  const pipelineDataSeries = data.find(
    (series) => series.id === 'Total Pipelines'
  );

  // Custom layer for rendering merge request avatars on the chart
  const MergeRequestAvatarLayer = ({
    xScale,
    yScale,
  }: {
    xScale: (value: Date) => number;
    yScale: (value: number) => number;
  }) => {
    if (!pipelineDataSeries || visibleMergeRequests.length === 0) return null;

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
                        className='text-xs font-semibold truncate'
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
                className='w-64 bg-white shadow-medium rounded-2xl p-2'
              >
                <div className='flex items-center justify-center cursor-pointer'>
                  <Avatar
                    src={mr.author_avatar_url}
                    name={mr.author_name.charAt(0)}
                    className='border-2 border-white shadow-lg hover:shadow-xl hover:scale-150 transition-all duration-100'
                    style={{
                      width: `${AVATAR_SIZE * 1.5}px`,
                      height: `${AVATAR_SIZE * 1.5}px`,
                    }}
                  />
                </div>
              </Tooltip>
            </foreignObject>
          );
        })}
      </g>
    );
  };

  // ================== Main LineChart component rendering ==================

  return (
    <CustomCard
      title={title}
      description={description}
      headerContent={
        <div className='flex justify-end'>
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
      <div className='w-full' style={{ height: `${height}px` }}>
        {loading || mergeRequestsLoading ? (
          <div className='flex items-center justify-center h-full'>
            <Spinner color='primary' />
          </div>
        ) : error ? (
          <div className='flex items-center justify-center h-full'>
            <div className='text-center'>
              <p className='text-default-500 mb-2'>{error}</p>
              {onRetry && (
                <button
                  onClick={onRetry}
                  className='text-primary hover:underline'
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
            data={data}
            margin={{ top: 10, right: 30, bottom: 50, left: 40 }}
            xScale={{
              type: 'time',
              format: 'native',
            }}
            xFormat={(date) => formatDate(date as Date)}
            yScale={{
              type: 'linear',
              min: 0,
              max: 'auto',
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
            enablePoints={false}
            enableArea={true}
            areaOpacity={0.15}
            useMesh={true}
            layers={[
              'grid',
              'axes',
              'areas',
              'crosshair',
              'lines',
              'points',
              'slices',
              'mesh',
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
            enableSlices='x'
          />
        )}
      </div>
    </CustomCard>
  );
};

export default LineChart;
