import React, { useState } from 'react';
import { Button, Chip, Divider, Link, Tooltip } from '@heroui/react';
import { LuPackage2 } from 'react-icons/lu';
import { CgTag } from 'react-icons/cg';
import { IoMail } from 'react-icons/io5';
import { BsFileEarmarkTextFill } from 'react-icons/bs';

import GitlabChips from '@/components/ui/GitlabChips';
import { GitlabIcon } from '@/components/icons';
import { CIStatus } from '@/utils/statusUtils';
import { formatDuration } from '@/utils/formatters';

interface PackageInfo {
  id: number;
  name: string;
  isActive?: boolean;
  version?: string;
  maintainer?: string;
  description?: string;
}

interface JobInfo {
  id?: number;
  pipeline_id?: number;
  project_id?: number;
  runner?: string;
}

interface PipelineInfo {
  id: number;
  ref?: string;
  sha?: string;
}

interface TimeInfo {
  created_at?: string;
  started_at?: string;
  finished_at?: string;
  duration?: number;
  updated_at?: string;
  last_activity_at?: string;
}

interface EntityCardProps {
  title?: string;
  description?: string;
  project?: string;
  status?: CIStatus;
  projectWebUrl?: string;
  timeInfo?: TimeInfo;
  packageInfo?: PackageInfo;
  jobInfo?: JobInfo;
  pipelineInfo?: PipelineInfo;
  additionalCardBody?: React.ReactNode;
  projectId?: number;
}

const EntityCard: React.FC<EntityCardProps> = ({
  title = 'Dummy Title',
  project,
  status = 'created',
  projectWebUrl,
  timeInfo,
  packageInfo,
  jobInfo,
  pipelineInfo,
  additionalCardBody,
  projectId,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const icon = null;

  // Build final deep link
  const jobUrl =
    projectWebUrl && jobInfo?.id
      ? `${projectWebUrl}/-/jobs/${jobInfo.id}`
      : null;
  const pipelineUrl =
    projectWebUrl && pipelineInfo?.id
      ? `${projectWebUrl}/-/pipelines/${pipelineInfo.id}`
      : null;
  const entityUrl = jobUrl ?? pipelineUrl ?? projectWebUrl ?? null;

  // Build yaml route if we know the project id
  const yamlProjectId = packageInfo?.id;
  const yamlUrl = yamlProjectId
    ? `/projects/${yamlProjectId}/ci-config`
    : undefined;

  return (
    <div
      className='relative w-full max-w-md transition-all ease-linear shadow-sm
        rounded-[24px] hover:shadow-none hover:z-40 duration-100'
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ====================== Main Card ====================== */}
      <div className='rounded-[24px] z-10 relative p-4 bg-white h-full'>
        {/* Header with Icon and Title */}
        <div className='flex items-center gap-2'>
          {icon && <div className='mr-3'>{icon}</div>}
          <Chip
            variant='flat'
            className='min-w-0 overflow-clip text-md font-bold bg-zinc-100 flex-1'
          >
            {title}
          </Chip>

          {/* Version chip for packages */}
          {packageInfo?.version && (
            <Chip
              variant='flat'
              size='sm'
              color='default'
              startContent={<CgTag size={12} />}
              className='text-s pl-2 gap-1'
            >
              {packageInfo.version}
            </Chip>
          )}
        </div>

        {!packageInfo && (
          <GitlabChips
            status={status}
            iconOnly={!isHovered}
            className='transition-all ease-soft-spring absolute right-0 top-0 mt-4 mr-4'
          />
        )}

        {/* Project */}
        {project && (
          <div className='flex items-center gap-2 mt-3'>
            <LuPackage2 className='text-zinc-400' />
            <Link
              href={projectWebUrl}
              target='_blank'
              className={`text-sm font-medium text-zinc-500 first-letter:uppercase ${
                isHovered ? 'underline' : ''
              }`}
            >
              {project}
            </Link>
          </div>
        )}

        {/* Divider */}
        <hr className='my-3' />

        {/* ----------- Job Information ----------- */}
        {jobInfo && (
          <div className='grid grid-cols-5 gap-2 text-sm'>
            {project && (
              <div className='flex flex-col col-span-2'>
                <span className='text-gray-500 text-xs'>Duration</span>
                <span className='font-medium'>
                  {formatDuration(timeInfo?.duration ?? 0)}
                </span>
              </div>
            )}

            {(timeInfo?.created_at || timeInfo?.finished_at) && (
              <div className='flex flex-col col-span-3'>
                <span className='text-gray-500 text-xs'>Created at</span>
                <span className='font-medium truncate'>
                  {new Date(
                    // Use the first available date
                    timeInfo.created_at || timeInfo.finished_at || '--'
                  ).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        )}

        {/* ----------- Package Information ----------- */}
        {packageInfo && (
          <div className='text-sm space-y-3'>
            {/* Status & Last Activity At */}
            <div className='grid grid-cols-5 gap-2'>
              {packageInfo.isActive !== undefined && (
                <div className='flex flex-col col-span-2'>
                  <span className='text-gray-500 text-xs mb-1'>Status</span>
                  <Chip
                    variant='flat'
                    size='sm'
                    color={packageInfo.isActive ? 'success' : 'default'}
                  >
                    {packageInfo.isActive ? 'Active' : 'Inactive'}
                  </Chip>
                </div>
              )}

              {timeInfo?.last_activity_at && (
                <div className='flex flex-col col-span-3'>
                  <span className='text-gray-500 text-xs'>
                    Last Activity At
                  </span>
                  <span className='font-medium'>
                    {new Date(timeInfo.last_activity_at).toLocaleString() ||
                      '--'}
                  </span>
                </div>
              )}
            </div>
            {/* Maintainer info for packages */}
            {packageInfo?.maintainer && (
              <div className='flex flex-col'>
                <span className='text-gray-500 text-xs'>Maintainer</span>
                <div className='flex items-center gap-1'>
                  <span
                    className='font-medium max-w-full truncate'
                    title={packageInfo.maintainer}
                  >
                    {packageInfo.maintainer.split(' <')[0]}
                  </span>
                  {/* Email button if maintainer has an email */}
                  {packageInfo.maintainer.includes('@') && isHovered && (
                    <Button
                      isIconOnly
                      size='sm'
                      variant='light'
                      className='min-w-4 w-4 h-4 p-0'
                      title={packageInfo.maintainer?.match(/<(.+)>/)?.[1]}
                      onPress={() => {
                        window.open(
                          `mailto:${packageInfo.maintainer?.match(/<(.+)>/)?.[1]}`,
                          '_blank'
                        );
                      }}
                    >
                      <IoMail size={12} className='text-gray-400' />
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ----------- Pipeline Information ----------- */}
        {pipelineInfo && (
          <div className='text-sm space-y-3'>
            <div className='grid grid-cols-5 gap-2'>
              {pipelineInfo.ref && (
                <div
                  className='flex flex-col col-span-3'
                  title={pipelineInfo.ref}
                >
                  <span className='text-gray-500 text-xs'>Ref</span>
                  <span className='font-medium truncate'>
                    {pipelineInfo.ref}
                  </span>
                </div>
              )}
              {pipelineInfo.sha && (
                <div className='flex flex-col col-span-2'>
                  <span className='text-gray-500 text-xs'>Sha</span>
                  <span className='font-mono text-xs bg-gray-200 px-2 rounded-md w-fit'>
                    {pipelineInfo.sha}
                  </span>
                </div>
              )}
            </div>

            <div className='grid grid-cols-5 gap-2'>
              {timeInfo?.created_at && (
                <div className='flex flex-col col-span-3'>
                  <span className='text-gray-500 text-xs'>Created at</span>
                  <span className='font-medium truncate'>
                    {new Date(timeInfo.created_at).toLocaleString()}
                  </span>
                </div>
              )}
              {timeInfo?.duration && (
                <div className='flex flex-col col-span-2'>
                  <span className='text-gray-500 text-xs'>Duration</span>
                  <span className='font-medium'>
                    {formatDuration(timeInfo.duration)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Additional Card Body */}
        {additionalCardBody && <div className='mt-3'>{additionalCardBody}</div>}
      </div>

      {/* ====================== Slide-in Actions Panel ====================== */}
      <div
        className={`absolute bottom-0 left-0 w-full bg-slate-500 bg-opacity-20 backdrop-blur-md rounded-[24px] transition-all duration-200 ${
          !isHovered ? 'translate-y-0' : 'translate-y-2/3'
        }`}
      >
        <div className='px-5 py-4 mt-10 items-center'>
          <div className='flex flex-row gap-2 items-center'>
            {/* Action buttons */}
            {entityUrl && (
              <>
                <Button
                  isIconOnly
                  as={Link}
                  radius='full'
                  href={entityUrl}
                  target='_blank'
                  className='bg-white bg-opacity-40'
                >
                  <GitlabIcon size={28} />
                </Button>
              </>
            )}
            {yamlUrl && (
              <Button
                isIconOnly
                as={Link}
                radius='full'
                href={yamlUrl}
                className='bg-white bg-opacity-40 text-slate-500'
                title='View CI Merged YAML'
                startContent={<BsFileEarmarkTextFill size={20} />}
              />
            )}

            {/* <Divider orientation='vertical' className='h-8' /> */}

            {/* Created and started time  */}
            {timeInfo && (
              <div className='flex flex-col ml-auto text-right'>
                <span className='text-gray-900 text-xs font-semibold'>
                  {packageInfo
                    ? 'Created & updated at'
                    : 'Started & finished at'}
                </span>
                <span className='text-xs font-medium text-left truncate'>
                  {timeInfo.created_at || timeInfo.started_at
                    ? new Date(
                        (timeInfo.created_at || timeInfo.started_at) as string
                      ).toLocaleString()
                    : '--'}
                </span>
                <span className='text-xs font-medium text-left truncate'>
                  {timeInfo.finished_at || timeInfo.updated_at
                    ? new Date(
                        (timeInfo.finished_at || timeInfo.updated_at) as string
                      ).toLocaleString()
                    : '--'}
                </span>
              </div>
            )}
          </div>
          {/* Description */}
          {packageInfo?.description && (
            <div className='flex flex-col mt-1'>
              <span className='text-gray-900 text-xs font-semibold'>
                Description
              </span>
              <Tooltip
                delay={500}
                closeDelay={0}
                showArrow={true}
                placement='right'
                content={packageInfo.description}
                className='max-w-xs whitespace-pre-wrap break-words'
              >
                <p className='text-sm line-clamp-1'>
                  {packageInfo.description || 'No description available'}
                </p>
              </Tooltip>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EntityCard;
