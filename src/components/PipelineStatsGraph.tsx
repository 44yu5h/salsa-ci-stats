import { useState, useEffect } from 'react';
import { Select, SelectItem, Spinner } from '@heroui/react';
import { ResponsiveLine } from '@nivo/line';
import { statsAPI } from '@/services/api';
import CustomCard from '@/components/ui/CustomCard';

interface PipelineStatsPoint {
  date: string;
  total: number;
  passed: number;
  failed: number;
}

const DURATION_OPTIONS = [
  { key: '24h', label: 'Last 24 Hours' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '6m', label: 'Last 6 Months' },
  { key: '1y', label: 'Last Year' },
];

const PipelineStatsGraph = () => {
  const [selectedDuration, setSelectedDuration] = useState('7d');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PipelineStatsPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPipelineStats();
  }, [selectedDuration]);

  const fetchPipelineStats = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await statsAPI.getPipelineStats(selectedDuration);
      setData(response?.data || []);
    } catch (error) {
      console.error('Failed to fetch pipeline stats:', error);
      setError('Failed to load pipeline statistics');
    } finally {
      setLoading(false);
    }
  };

  // Format data for the line chart
  const chartData = [
    {
      id: 'Total Pipelines',
      data: data.map((d) => ({
        x: new Date(d.date),
        y: d.total,
      })),
      color: '#9DB2BF',
    },
    {
      id: 'Passed',
      data: data.map((d) => ({
        x: new Date(d.date),
        y: d.passed,
      })),
      color: '#A0E9FF',
    },
    {
      id: 'Failed',
      data: data.map((d) => ({
        x: new Date(d.date),
        y: d.failed,
      })),
      color: '#FFB4B4',
    },
  ];

  // Format the date based on selected duration
  const formatDate = (date: Date) => {
    if (selectedDuration === '24h') {
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } else if (selectedDuration === '7d' || selectedDuration === '30d') {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } else {
      return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
    }
  };

  const handleDurationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDuration(e.target.value);
  };

  return (
    <CustomCard
      title='Pipeline Stats'
      description='Pipeline activity over time'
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
            {DURATION_OPTIONS.map((option) => (
              <SelectItem key={option.key}>{option.label}</SelectItem>
            ))}
          </Select>
        </div>
      }
    >
      <div className='h-[350px] w-full'>
        {loading ? (
          <div className='flex items-center justify-center h-full'>
            <Spinner color='primary' />
          </div>
        ) : error ? (
          <div className='flex items-center justify-center h-full'>
            <div className='text-center'>
              <p className='text-default-500 mb-2'>{error}</p>
              <button
                onClick={fetchPipelineStats}
                className='text-primary hover:underline'
              >
                Retry
              </button>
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
            data={chartData}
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

export default PipelineStatsGraph;
