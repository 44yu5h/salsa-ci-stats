import type { JobType } from '@/services/api';

import { useMemo, useState } from 'react';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Spinner,
  Input,
  Select,
  SelectItem,
} from '@heroui/react';

import { SearchIcon } from '@/components/icons';
import CustomCard from '@/components/ui/CustomCard';
import SuccessRateSparkline from '@/components/Sparklines';

interface JobTypesTableProps {
  jobTypes: JobType[];
  loading?: boolean;
  onJobTypeClick?: (jobTypeName: string) => void;
}

export default function JobTypesTable({
  jobTypes,
  loading = false,
  onJobTypeClick,
}: JobTypesTableProps) {
  const [filterValue, setFilterValue] = useState('');
  const [originFilter, setOriginFilter] = useState<
    'all' | 'salsaci' | 'external'
  >('salsaci');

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

  // While loading
  if (loading) {
    return (
      <CustomCard title='Job Types' description='Loading job types..'>
        <div className='flex justify-center p-6'>
          <Spinner color='primary' />
        </div>
      </CustomCard>
    );
  }

  return (
    <CustomCard
      title='Job Types'
      description={`Showing ${filteredItems.length} of ${jobTypes.length} job types`}
      headerContent={
        <div className='flex gap-4 items-end text-medium'>
          <Input
            isClearable
            radius='full'
            className='w-full max-w-sm'
            size='lg'
            placeholder='Search'
            startContent={<SearchIcon className='text-slate-500' />}
            value={filterValue}
            onValueChange={setFilterValue}
          />
          <div>
            <Select
              label='Origin'
              selectedKeys={[originFilter]}
              size='sm'
              radius='full'
              className='w-40'
              style={{ padding: '0 25px' }}
              onChange={(e) =>
                setOriginFilter(
                  e.target.value as 'all' | 'salsaci' | 'external'
                )
              }
            >
              <SelectItem key='all'>All</SelectItem>
              <SelectItem key='salsaci'>Salsa CI</SelectItem>
              <SelectItem key='external'>External</SelectItem>
            </Select>
          </div>
        </div>
      }
    >
      <Table removeWrapper aria-label='Job Types Table'>
        <TableHeader>
          <TableColumn>NAME</TableColumn>
          <TableColumn>ORIGIN</TableColumn>
          <TableColumn>STAGE</TableColumn>
          <TableColumn>DESCRIPTION</TableColumn>
          <TableColumn>CRITICAL</TableColumn>
          <TableColumn align='center'>SUCCESS RATE (30D)</TableColumn>
        </TableHeader>
        <TableBody emptyContent='No job types found'>
          {filteredItems.map((jobType) => (
            <TableRow
              key={jobType.id}
              className={`hover:bg-slate-100 transition-colors ${onJobTypeClick ? 'cursor-pointer' : ''}`}
              onClick={() => onJobTypeClick?.(jobType.name)}
            >
              <TableCell>
                <p className='text-bold text-medium capitalize'>
                  {jobType.name}
                </p>
              </TableCell>
              <TableCell>
                <Chip
                  className={`text-small ${jobType.origin === 'salsaci' ? 'bg-tint-light' : 'bg-slate-200'}`}
                  color='default'
                  size='sm'
                  variant='flat'
                >
                  {jobType.origin === 'salsaci' ? 'Salsa CI' : 'External'}
                </Chip>
              </TableCell>
              <TableCell className='text-medium'>
                {jobType.stage || '-'}
              </TableCell>
              <TableCell className='text-medium'>
                {jobType.description || 'No description'}
              </TableCell>
              <TableCell>
                <Chip
                  className='text-small'
                  color={jobType.is_critical ? 'danger' : 'default'}
                  size='sm'
                  variant='flat'
                >
                  {jobType.is_critical ? 'Yes' : 'No'}
                </Chip>
              </TableCell>
              <TableCell align='center'>
                <SuccessRateSparkline
                  jobTypeId={jobType.id}
                  dangerThreshold={85}
                  width={130}
                  height={35}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CustomCard>
  );
}
