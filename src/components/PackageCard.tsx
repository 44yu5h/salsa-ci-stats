import type { Package } from '@/services/api';

import { Card, CardBody, CardHeader, Chip, Button, Link } from '@heroui/react';

interface PackageCardProps {
  package: Package;
  onViewPipelines?: () => void;
}

const statusColors = {
  active: 'success',
  deprecated: 'warning',
  pending: 'default',
} as const;

export default function PackageCard({
  package: pkg,
  onViewPipelines,
}: PackageCardProps) {
  return (
    <Card className='w-full p-1.5'>
      <CardHeader className='flex justify-between'>
        <div>
          <h4 className='text-large font-semibold'>{pkg.name}</h4>
          <p className='text-small text-default-400'>
            {pkg.name_with_namespace}
          </p>
        </div>
        <Chip
          color={
            statusColors[pkg.status as keyof typeof statusColors] || 'default'
          }
          size='sm'
          variant='flat'
        >
          {pkg.status}
        </Chip>
      </CardHeader>
      <CardBody className='pt-0'>
        <div className='flex flex-col h-full'>
          <div>
            <p className='text-small'>
              {pkg.description || 'No description available'}
            </p>
            <p className='text-small'>
              <span className='font-medium'>Version:</span> {pkg.version}
            </p>
            <p className='text-small pb-2'>
              <span className='font-medium'>Last Activity:</span>{' '}
              {pkg.last_activity_at
                ? new Date(pkg.last_activity_at).toLocaleDateString()
                : 'N/A'}
            </p>
          </div>
          <div className='flex gap-2 mt-auto pt-2'>
            <div className='flex-1' />
            {onViewPipelines && (
              <Button
                color='primary'
                size='sm'
                variant='flat'
                onPress={onViewPipelines}
              >
                View Pipelines
              </Button>
            )}
            {pkg.web_url && (
              <Button
                as={Link}
                color='secondary'
                href={pkg.web_url}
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
