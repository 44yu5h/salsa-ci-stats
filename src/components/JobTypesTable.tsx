import type { JobType } from '@/services/api';

import { useState, useMemo } from 'react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Spinner,
} from '@heroui/react';

interface JobTypesTableProps {
  jobTypes: JobType[];
  loading?: boolean;
  onJobTypeClick?: (jobTypeName: string) => void;
  filterValue: string;
  originFilter: 'all' | 'salsaci' | 'external';
}

const originColors = {
  salsaci: 'primary',
  external: 'default',
} as const;

export default function JobTypesTable({
  jobTypes,
  loading = false,
  onJobTypeClick,
  filterValue,
  originFilter,
}: JobTypesTableProps) {
  const filteredItems = useMemo(() => {
    let filtered = [...jobTypes];

    // Filter by search text
    if (filterValue) {
      filtered = filtered.filter(
        (jobType) =>
          jobType.name.toLowerCase().includes(filterValue.toLowerCase()) ||
          (jobType.description &&
            jobType.description
              .toLowerCase()
              .includes(filterValue.toLowerCase())) ||
          (jobType.stage &&
            jobType.stage.toLowerCase().includes(filterValue.toLowerCase()))
      );
    }

    // Filter by origin
    if (originFilter !== 'all') {
      filtered = filtered.filter((jobType) => jobType.origin === originFilter);
    }

    return filtered;
  }, [jobTypes, filterValue, originFilter]);

  return (
    <div className='p-5 text-medium'>
      <Table
        removeWrapper
        aria-label='Job types table'
        selectionMode='single'
        onRowAction={(key) => {
          const jobType = filteredItems.find((item) => item.id === Number(key));

          if (jobType && onJobTypeClick) {
            onJobTypeClick(jobType.name);
          }
        }}
      >
        <TableHeader>
          <TableColumn key='name' allowsSorting>
            NAME
          </TableColumn>
          <TableColumn key='origin' allowsSorting>
            ORIGIN
          </TableColumn>
          <TableColumn key='stage'>STAGE</TableColumn>
          <TableColumn key='description'>DESCRIPTION</TableColumn>
          <TableColumn key='is_critical'>CRITICAL</TableColumn>
        </TableHeader>
        <TableBody
          items={filteredItems}
          loadingContent={<Spinner />}
          isLoading={loading}
          emptyContent={loading ? ' ' : 'No job types found'}
        >
          {(item) => (
            <TableRow key={item.id}>
              <TableCell>
                <div className='flex flex-col'>
                  <p className='text-bold text-medium capitalize'>
                    {item.name}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <Chip
                  className='text-small'
                  color={originColors[item.origin]}
                  size='sm'
                  variant='flat'
                >
                  {item.origin === 'salsaci' ? 'Salsa CI' : 'External'}
                </Chip>
              </TableCell>
              <TableCell>
                <p className='text-medium'>{item.stage || 'N/A'}</p>
              </TableCell>
              <TableCell>
                <p className='text-medium text-default-400 max-w-xs truncate'>
                  {item.description || 'No description'}
                </p>
              </TableCell>
              <TableCell>
                <Chip
                  className='text-small'
                  color={item.is_critical ? 'danger' : 'default'}
                  size='sm'
                  variant='flat'
                >
                  {item.is_critical ? 'Yes' : 'No'}
                </Chip>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
