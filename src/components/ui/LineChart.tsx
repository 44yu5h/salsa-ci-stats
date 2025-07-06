import { Select, SelectItem, Spinner } from '@heroui/react';
import { ResponsiveLine } from '@nivo/line';

import CustomCard from '@/components/ui/CustomCard';

export interface ChartDataPoint {
  x: Date;
  y: number;
}

export interface ChartDataSeries {
  id: string;
  data: ChartDataPoint[];
  color: string;
}

export interface DurationOption {
  key: string;
  label: string;
}

export const DEFAULT_DURATIONS: DurationOption[] = [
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
