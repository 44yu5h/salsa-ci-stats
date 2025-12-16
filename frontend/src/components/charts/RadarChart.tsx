import type { ChartDataSeries } from '@/components/ui/LineChart';
import { useMemo } from 'react';
import { ResponsiveRadar } from '@nivo/radar';
import { formatDateByDuration } from '@/utils/formatters';

const COLORS = ['#B3CDE3', '#CCEBC5', '#FBB4AE'];

type RadarChartProps = {
  series: ChartDataSeries[];
  height?: number;
  selectedDuration: string;
};

function RadarChart({
  series,
  height = 360,
  selectedDuration,
}: RadarChartProps) {
  const formatX = (x: unknown) => {
    if (x instanceof Date) return formatDateByDuration(x, selectedDuration);
    const asDate = new Date(String(x ?? ''));
    if (!Number.isNaN(asDate.getTime()))
      return formatDateByDuration(asDate, selectedDuration);
    return String(x ?? '');
  };

  const { data, keys } = useMemo(() => {
    const keys = (series ?? []).map((s) => String((s as any).id));
    const dataMap = new Map<string, Record<string, number | string>>();

    (series ?? []).forEach((s) => {
      const seriesId = String((s as any).id);

      // Process each data point
      (s.data ?? []).forEach((d) => {
        const formattedLabel = formatX((d as any).x);
        const y = (d as any)?.y;
        const value = typeof y === 'number' && y !== null ? y : 0;

        // Get/initialize the data point
        if (!dataMap.has(formattedLabel)) {
          const newRow: Record<string, number | string> = {
            axis: formattedLabel,
          };
          keys.forEach((k) => (newRow[k] = 0));
          dataMap.set(formattedLabel, newRow);
        }

        const row = dataMap.get(formattedLabel)!;
        row[seriesId] = ((row[seriesId] as number) || 0) + value;
      });
    });

    const data = Array.from(dataMap.values());

    return { data, keys };
  }, [series]);

  if (!data.length) {
    return (
      <div style={{ height }} className='flex items-center justify-center'>
        <p className='text-gray-500'>No data available</p>
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveRadar
        data={data}
        keys={keys}
        margin={{ top: 24, right: 35, bottom: 24, left: 35 }}
        indexBy='axis'
        colors={COLORS}
        borderWidth={2}
        gridLevels={5}
        gridShape='circular'
        gridLabelOffset={10}
        dotBorderWidth={2}
        fillOpacity={0.25}
        animate={true}
        motionConfig='gentle'
        theme={{
          tooltip: {
            container: {
              backgroundColor: 'white',
              boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
              borderRadius: '20px',
              padding: '10px 15px',
            },
          },
        }}
      />
    </div>
  );
}

export default RadarChart;
