import type { Pipeline } from '@/services/api';

import { Card, CardBody, CardHeader, Chip, Button, Link } from '@heroui/react';

interface PipelineCardProps {
  pipeline: Pipeline;
  packageName?: string;
  onViewJobs?: () => void;
}

const statusColors = {
  success: 'success',
  failed: 'danger',
  running: 'primary',
  created: 'default',
  skipped: 'warning',
  pending: 'warning',
  canceled: 'default',
  deleted: 'warning',
} as const;

export default function PipelineCard({
  pipeline,
  packageName,
  onViewJobs,
}: PipelineCardProps) {
  return (
    <Card className='w-full p-1.5'>
      <CardHeader className='flex justify-between'>
        <div>
          <h4 className='text-large font-semibold'>
            Pipeline
            {pipeline.pipeline_id && (
              <span className='ml-2 text-small text-default-500'>
                #{pipeline.pipeline_id}
              </span>
            )}
          </h4>
          <p className='text-small text-default-500'>Package: {packageName}</p>
        </div>
        <Chip
          color={
            statusColors[pipeline.status as keyof typeof statusColors] ||
            'default'
          }
          size='sm'
          variant='flat'
        >
          {pipeline.status}
        </Chip>
      </CardHeader>
      <CardBody className='pt-0'>
        <div className='space-y-2'>
          <p className='text-small'>
            <span className='font-medium'>Duration:</span>{' '}
            {pipeline.duration ? `${pipeline.duration}s` : 'N/A'}
          </p>
          <p className='text-small'>
            <span className='font-medium'>Created:</span>{' '}
            {new Date(pipeline.created_at).toLocaleString()}
          </p>
          <p className='text-small'>
            <span className='font-medium'>Ref:</span> {pipeline.ref || 'N/A'}
          </p>
          <p className='text-small'>
            <span className='font-medium'>SHA:</span>{' '}
            {pipeline.sha?.substring(0, 8)}
          </p>
          <div className='flex gap-2 mt-4'>
            <div className='flex-1' />
            {onViewJobs && pipeline.status !== 'deleted' && (
              <Button
                color='primary'
                size='sm'
                variant='flat'
                onPress={onViewJobs}
              >
                View Jobs
              </Button>
            )}
            {pipeline.web_url && (
              <Button
                as={Link}
                color='secondary'
                href={pipeline.web_url}
                size='sm'
                target='_blank'
                variant='flat'
              >
                View on Salsa
              </Button>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
