import type { Job } from '@/services/api';

import { Card, CardBody, CardHeader, Chip, Button, Link } from '@heroui/react';

interface JobCardProps {
  job: Job;
  packageName?: string; // Add optional package name prop
  onViewPackages?: () => void;
}

const statusColors = {
  success: 'success',
  failed: 'danger',
  running: 'primary',
  created: 'default',
  manual: 'default',
  pending: 'warning',
  skipped: 'default',
} as const;

export default function JobCard({
  job,
  packageName,
  onViewPackages,
}: JobCardProps) {
  return (
    <Card className='w-full p-1.5'>
      <CardHeader className='flex justify-between'>
        <div>
          <h4 className='text-large font-semibold'>
            {job.job_name}
            {job.job_id && (
              <span className='ml-2 text-small text-default-500'>
                #{job.job_id}
              </span>
            )}
          </h4>
          <p className='text-small text-default-500'>
            Package: {packageName || 'Unknown'}
          </p>
        </div>
        <Chip
          color={
            statusColors[job.status as keyof typeof statusColors] || 'default'
          }
          size='sm'
          variant='flat'
        >
          {job.status}
        </Chip>
      </CardHeader>
      <CardBody className='pt-0'>
        <div className='space-y-2'>
          <p className='text-small'>
            <span className='font-medium'>Pipeline:</span>
            {' #'}
            {job.pipeline_id ? job.pipeline_id : 'N/A'}
          </p>
          <p className='text-small'>
            <span className='font-medium'>Duration:</span>{' '}
            {job.duration ? `${job.duration}s` : 'N/A'}
          </p>
          <p className='text-small'>
            <span className='font-medium'>Started:</span>{' '}
            {job.started_at ? new Date(job.started_at).toLocaleString() : 'N/A'}
          </p>
          <div className='flex gap-2 mt-4'>
            <div className='flex-1' />
            {job.web_url && (
              <Button
                as={Link}
                color='secondary'
                href={job.web_url}
                size='sm'
                target='_blank'
                variant='flat'
              >
                View on Salsa
              </Button>
            )}
            {onViewPackages && (
              <Button
                color='primary'
                size='sm'
                variant='flat'
                onPress={onViewPackages}
              >
                View Packages
              </Button>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
