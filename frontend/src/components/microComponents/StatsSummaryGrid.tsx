import type { SummaryStats } from '@/services/api';

import { Tooltip } from '@heroui/react';
import { FiPlay, FiClock, FiCheckCircle } from 'react-icons/fi';
import { TbCalendarClock } from 'react-icons/tb';

import { formatDuration } from '@/utils/formatters';

interface Props {
  stats?: SummaryStats | null;
  statsLoading?: boolean;
}

export default function StatsSummaryGrid({
  stats,
  statsLoading = false,
}: Props) {
  return (
    <>
      {!stats || statsLoading ? (
        <div className='text-sm my-1 py-6 px-4 bg-zinc-100 opacity-80 rounded-lg items-center text-center text-gray-400'>
          {statsLoading ? 'Loading stats...' : 'No statistics available'}
        </div>
      ) : (
        <div className='grid grid-cols-2 gap-2 text-sm my-1 py-2 px-4 bg-zinc-100 opacity-80 rounded-lg'>
          <>
            <div className='flex items-center gap-2'>
              <FiPlay />
              <Tooltip content={`Total runs`}>
                <span>{stats.total_runs} runs</span>
              </Tooltip>
            </div>

            <div className='flex items-center gap-2'>
              <FiClock />
              <Tooltip content={`Average duration`}>
                <span>{formatDuration(stats.total_avg_duration)}</span>
              </Tooltip>
            </div>

            <div className='flex items-center gap-2'>
              <FiCheckCircle />
              <Tooltip content={`Success rate`}>
                <span>{stats.success_rate}% success</span>
              </Tooltip>
            </div>

            <div className='flex items-center gap-2'>
              <TbCalendarClock />
              <Tooltip content={`CI minutes consumed`}>
                <span>{stats.total_ci_minutes} mins</span>
              </Tooltip>
            </div>
          </>
        </div>
      )}
    </>
  );
}
