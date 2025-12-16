import { ResponsiveTimeRange } from '@nivo/calendar';
import { Spinner, Divider } from '@heroui/react';
import { useState, useEffect } from 'react';

import { fetchPipelineStats } from '@/services/statsService';

// TODO: Click of any square filters the entity (job/pipeline) list by that date

interface CalendarData {
  day: string;
  value: number;
}

const CalendarHeatmap = () => {
  const [data, setData] = useState<CalendarData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCalendarData = async () => {
      setLoading(true);
      setError(null);

      try {
        const { chartData, error: fetchError } = await fetchPipelineStats('1y');

        if (fetchError) {
          setError(fetchError);
          return;
        }

        const calendarData: CalendarData[] = [];

        chartData.forEach((series) => {
          if (series.id === 'Total') {
            series.data.forEach((point) => {
              // Only add data points with values > 0 to let empty days be empty
              if (point.y && point.y > 0) {
                calendarData.push({
                  day: point.x.toISOString().split('T')[0], // YYYY-MM-DD format
                  value: point.y,
                });
              }
            });
          }
        });

        setData(calendarData);
      } catch (err) {
        setError('Failed to load calendar data');
        console.error('Failed to load calendar data', err);
      } finally {
        setLoading(false);
      }
    };

    loadCalendarData();
  }, []);

  // Calculate date range for the calendar
  const endDate = new Date();
  const startDate = new Date();
  startDate.setFullYear(endDate.getFullYear() - 1);
  startDate.setDate(startDate.getDate() + 1); // Start from tomorrow of last year

  const maxValue =
    data.length > 0 ? Math.max(...data.map((d) => d.value)) : 100;

  if (loading) {
    return (
      <div className='flex items-center justify-center h-52'>
        <Spinner color='primary' />
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center h-52'>
        <p className='text-default-500'>{error}</p>
      </div>
    );
  }

  return (
    <div className='w-full' style={{ aspectRatio: '6/1' }}>
      <ResponsiveTimeRange
        data={data}
        from={startDate.toISOString().split('T')[0]}
        to={endDate.toISOString().split('T')[0]}
        emptyColor='#ebedf0'
        colors={[
          '#D9EAF7',
          '#B3CDE3',
          '#8FB3D0',
          '#6A98BC',
          '#467EA9',
          '#245C96',
        ]}
        minValue={1}
        maxValue={maxValue}
        margin={{ top: 32, right: 20, bottom: 0, left: 20 }}
        dayBorderWidth={2}
        dayBorderColor='#ffffff'
        dayRadius={3}
        weekdayTicks={[0, 1, 2, 3, 4, 5, 6]}
        weekdayLegendOffset={52}
        weekdays={['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']}
        tooltip={({ day, value, color }) => (
          <div className='bg-white text-sm shadow-lg border rounded-[12px] p-3 inline-flex flex-col whitespace-nowrap min-w-40'>
            <div className='text-gray-600 whitespace-nowrap'>
              {new Date(day).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: '2-digit',
              })}
            </div>
            <Divider className='my-2' />
            <div className='flex items-center gap-2'>
              <div
                className='w-3 h-3 rounded-full'
                style={{ backgroundColor: color || '#ebedf0' }}
              />
              <span className='font-medium whitespace-nowrap'>
                {value || 0} pipeline(s)
              </span>
            </div>
          </div>
        )}
        theme={{
          text: {
            fontSize: 12,
            fill: '#9ca3af',
          },
        }}
      />
    </div>
  );
};

export default CalendarHeatmap;
