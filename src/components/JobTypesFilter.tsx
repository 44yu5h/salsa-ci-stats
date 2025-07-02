import { Input, ButtonGroup, Button } from '@heroui/react';
import { SearchIcon } from './icons';
import type { JobType } from '@/services/api';

interface JobTypesFilterProps {
  filterValue: string;
  onFilterChange: (value: string) => void;
  originFilter: 'all' | 'salsaci' | 'external';
  onOriginFilterChange: (origin: 'all' | 'salsaci' | 'external') => void;
  jobTypes: JobType[];
}

export default function JobTypesFilter({
  filterValue,
  onFilterChange,
  originFilter,
  onOriginFilterChange,
  jobTypes,
}: JobTypesFilterProps) {
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex justify-between gap-3 items-end'>
        <Input
          isClearable
          className='w-full sm:max-w-[44%]'
          radius='full'
          placeholder='Search by name, description, or stage'
          startContent={<SearchIcon />}
          value={filterValue}
          onClear={() => onFilterChange('')}
          onValueChange={onFilterChange}
        />
        <div className='flex gap-3'>
          <ButtonGroup radius='full'>
            <Button
              color={originFilter === 'all' ? 'primary' : 'default'}
              variant={originFilter === 'all' ? 'solid' : 'flat'}
              onPress={() => onOriginFilterChange('all')}
            >
              All ({jobTypes.length})
            </Button>
            <Button
              color={originFilter === 'salsaci' ? 'primary' : 'default'}
              variant={originFilter === 'salsaci' ? 'solid' : 'flat'}
              onPress={() => onOriginFilterChange('salsaci')}
            >
              Salsa CI (
              {jobTypes.filter((jt) => jt.origin === 'salsaci').length})
            </Button>
            <Button
              color={originFilter === 'external' ? 'primary' : 'default'}
              variant={originFilter === 'external' ? 'solid' : 'flat'}
              onPress={() => onOriginFilterChange('external')}
            >
              External (
              {jobTypes.filter((jt) => jt.origin === 'external').length})
            </Button>
          </ButtonGroup>
        </div>
      </div>
    </div>
  );
}
