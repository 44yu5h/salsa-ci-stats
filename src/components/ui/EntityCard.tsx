import React, { useState } from 'react';
import { Button, Chip, Divider, Link } from '@heroui/react';

import GitlabChips from '@/components/ui/GitlabChips';
import { GitlabIcon } from '@/components/icons';
import { CIStatus } from '@/utils/statusUtils';
import { formatDuration } from '@/utils/formatters';

type EntityCardProps = {
  title: string;
  description?: string;
  status?: CIStatus;
  gitlabUrl?: string;

  // Entity specific props
  packageInfo?: {
    name: string;
    isActive?: boolean;
    version?: string;
    maintainer?: string;
    description?: string;
  };
  jobInfo?: {
    id?: number;
    pipeline_id?: number;
    project_id?: number;
    project_namespace?: string;
    duration?: number;
    runner?: string;
    created_at?: string;
    started_at?: string;
    finished_at?: string;
  };
  pipelineInfo?: {
    id: string;
    duration?: number;
    stages?: string[];
    created_at?: string;
    started_at?: string;
    finished_at?: string;
  };
};

const EntityCard: React.FC<EntityCardProps> = ({
  title = 'Dummy Title',
  description,
  status = 'created',
  gitlabUrl,
  packageInfo,
  jobInfo,
  pipelineInfo,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const icon = null;

  return (
    <div
      className='relative w-full max-w-md transition-all ease-linear shadow-sm hover:shadow-none rounded-[24px] hover:z-20'
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ====================== Main Card ====================== */}
      <div className='rounded-[24px] z-10 relative p-4 bg-white h-full'>
        {/* Header with Icon and Title */}
        <div className='flex items-center'>
          {icon && <div className='mr-3'>{icon}</div>}
          <Chip variant='flat' className='text-md font-bold bg-zinc-100'>
            {title}
          </Chip>
        </div>

        {jobInfo && (
          <GitlabChips
            status={status}
            iconOnly={!isHovered}
            className='transition-all ease-soft-spring absolute right-0 top-0 mt-4 mr-4'
          />
        )}

        {/* Description */}
        {description && (
          <p className='text-sm text-gray-600 my-3 first-letter:uppercase'>
            {description}
          </p>
        )}

        {/* Divider */}
        <hr className='my-3' />

        {/* ----------- Job Information ----------- */}
        {jobInfo && (
          <div className='grid grid-cols-2 gap-2 text-sm'>
            {jobInfo.duration && (
              <div className='flex flex-col'>
                <span className='text-gray-500 text-xs'>Duration</span>
                <span className='font-medium'>
                  {formatDuration(jobInfo.duration)}
                </span>
              </div>
            )}

            {jobInfo.runner && (
              <div className='flex flex-col'>
                <span className='text-gray-500 text-xs'>Project</span>
                <span className='font-medium truncate'>
                  {jobInfo.project_namespace}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ----------- Package Information ----------- */}
        {packageInfo && (
          <div className='text-sm'>
            <div className='font-semibold'>Package: {packageInfo.name}</div>
            {packageInfo.version && <div>Version: {packageInfo.version}</div>}
            {packageInfo.description !== undefined && (
              <div>Dependencies: {packageInfo.description}</div>
            )}
          </div>
        )}

        {/* ----------- Pipeline Information ----------- */}
        {pipelineInfo && (
          <div className='text-sm'>
            <div className='font-semibold'>#{pipelineInfo.id}</div>
          </div>
        )}
      </div>

      {/* ====================== Slide-in Actions Panel ====================== */}
      <div
        className={`absolute bottom-0 left-0 w-full bg-[rgba(0,0,0,0.10)] backdrop-blur-lg rounded-[24px] border-1 border-slate-400 border-opacity-30 transition-all duration-150 ${
          !isHovered ? 'translate-y-0' : 'translate-y-16'
        }`}
      >
        <div className='px-4 py-3 mt-10'>
          <div className='flex flex-row gap-2 items-center'>
            {gitlabUrl && (
              <>
                <Button
                  isIconOnly
                  as={Link}
                  radius='full'
                  href={gitlabUrl}
                  target='_blank'
                  className='bg-white p-0'
                >
                  <GitlabIcon size={28} />
                </Button>
              </>
            )}
            <Divider orientation='vertical' className='h-8' />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntityCard;
