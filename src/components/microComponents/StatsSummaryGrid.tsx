import type { JobTypeSummaryStats } from '@/services/api';

import React from 'react';
import { Tooltip } from '@heroui/react';
import { FiPlay, FiClock, FiCheckCircle } from 'react-icons/fi';
import { TbCalendarClock } from 'react-icons/tb';

import { formatDuration } from '@/utils/formatters';

interface Props {
  stats?: JobTypeSummaryStats | null;
  statsLoading?: boolean;
}

export default function StatsSummaryGrid({
  stats,
  statsLoading = false,
}: Props) {
  return (
    <div className='grid grid-cols-2 gap-2 text-sm my-1 py-2 px-4 bg-zinc-100 opacity-80 rounded-lg'>
      {!stats || statsLoading ? (
        <div className='col-span-2 text-center text-gray-500'>
          {statsLoading ? 'Loading stats...' : 'No statistics available'}
        </div>
      ) : (
        <>
          <div className='flex items-center gap-2'>
            <FiPlay />
            <Tooltip content='Pipeline runs (last 30 days)'>
              <span>{stats.monthly_runs} runs</span>
            </Tooltip>
          </div>

          <div className='flex items-center gap-2'>
            <FiClock />
            <Tooltip content='Average duration (last 30 days)'>
              <span>{formatDuration(stats.monthly_avg_duration)}</span>
            </Tooltip>
          </div>

          <div className='flex items-center gap-2'>
            <FiCheckCircle />
            <Tooltip content='Success rate (last 30 days)'>
              <span>{stats.success_rate}% success</span>
            </Tooltip>
          </div>

          <div className='flex items-center gap-2'>
            <TbCalendarClock />
            <Tooltip content='CI minutes consumed (last 30 days)'>
              <span>{stats.monthly_ci_minutes} mins</span>
            </Tooltip>
          </div>
        </>
      )}
    </div>
  );
}
