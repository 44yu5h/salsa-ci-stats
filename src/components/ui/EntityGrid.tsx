import type { RangeValue, DateValue } from '@heroui/react';
import type { JobFilterParams } from '@/services/api';

import React, { useState, useCallback } from 'react';
import {
  Button,
  Select,
  SelectItem,
  Spacer,
  Pagination,
  Slider,
  CheckboxGroup,
  Checkbox,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Spinner,
} from '@heroui/react';
import { DateRangePicker } from '@heroui/date-picker';
import { getLocalTimeZone } from '@internationalized/date';

import CustomCard from '@/components/ui/CustomCard';
import { formatDuration } from '@/utils/formatters';

export interface FilterOption {
  value: string;
  label: string;
}

export interface SortOption {
  key: string;
  label: string;
}

// Default status options for filter - ones that are actually reported by gitlab API
const DEFAULT_STATUS_OPTIONS: FilterOption[] = [
  { value: 'success', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
  { value: 'running', label: 'Running' },
  { value: 'pending', label: 'Pending' },
  { value: 'canceled', label: 'Canceled' },
  { value: 'manual', label: 'Manual' },
  { value: 'created', label: 'Created' },
];

// Default sort options for the grid
const DEFAULT_SORT_OPTIONS: SortOption[] = [
  { key: 'started_at', label: 'Start Time' },
  { key: 'finished_at', label: 'Finish Time' },
  { key: 'duration', label: 'Duration' },
  { key: 'status', label: 'Status' },
];

export interface EntityGridProps<T> {
  entities: T[];
  renderEntity: (entity: T) => React.ReactNode;
  loading: boolean;
  totalItems: number;
  onFetch: (params: JobFilterParams) => Promise<void>;
  sortOptions?: SortOption[];
  statusOptions?: FilterOption[];
  defaultSort?: {
    field: string;
    order: 'ASC' | 'DESC';
  };
  defaultPageSize?: number;
  showDurationFilter?: boolean;
  showDateFilter?: boolean;
  gridClassName?: string;
  emptyMessage?: string;
  title?: string;
  description?: string;
}

export default function EntityGrid<T>({
  entities,
  title = 'Items',
  description = 'Showing all items',
  renderEntity,
  loading,
  totalItems,
  onFetch,
  sortOptions = DEFAULT_SORT_OPTIONS,
  statusOptions = DEFAULT_STATUS_OPTIONS,
  defaultSort = { field: 'started_at', order: 'DESC' },
  defaultPageSize = 36,
  showDurationFilter = true,
  showDateFilter = true,
  emptyMessage = 'No items found with the current filters',
}: EntityGridProps<T>) {
  // Sorting, filtering and pagination states
  const [sortBy, setSortBy] = useState(defaultSort.field);
  const [sortOrder, setSortOrder] = useState(defaultSort.order);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [durationRange, setDurationRange] = useState<[number, number]>([
    0, 3600,
  ]);
  const [dateRange, setDateRange] = useState<RangeValue<DateValue> | null>(
    null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  // Track current applied filters
  const [appliedStatusFilter, setAppliedStatusFilter] = useState<string[]>([]);
  const [appliedDurationRange, setAppliedDurationRange] = useState<
    [number, number]
  >([0, 3600]);
  const [appliedDateRange, setAppliedDateRange] =
    useState<RangeValue<DateValue> | null>(null);

  // Main function to apply filters and fetching data
  const applyFiltersAndFetch = useCallback(
    (
      updates: Partial<{
        sortBy: string;
        sortOrder: string;
        page: number;
        limit: number;
        applyFilters: boolean;
      }> = {}
    ) => {
      // Update state first if needed
      if (updates.sortBy !== undefined) setSortBy(updates.sortBy);
      if (updates.sortOrder !== undefined)
        setSortOrder(updates.sortOrder as 'ASC' | 'DESC');
      if (updates.page !== undefined) setCurrentPage(updates.page);
      if (updates.limit !== undefined) setPageSize(updates.limit);

      // For filtering, update the applied filter states
      if (updates.applyFilters) {
        setAppliedStatusFilter(statusFilter);
        setAppliedDurationRange(durationRange);
        setAppliedDateRange(dateRange);
        setIsFilterVisible(false);
      }

      // Build params with all currently applied filters
      const params: JobFilterParams = {
        sortBy: updates.sortBy !== undefined ? updates.sortBy : sortBy,
        sortOrder:
          updates.sortOrder !== undefined ? updates.sortOrder : sortOrder,
        page: updates.page !== undefined ? updates.page : currentPage,
        limit: updates.limit !== undefined ? updates.limit : pageSize,
      };

      // Add filter parameters
      const filterStatus = updates.applyFilters
        ? statusFilter
        : appliedStatusFilter;
      if (filterStatus.length > 0) {
        params.status = filterStatus.join(',');
      }

      const filterDuration = updates.applyFilters
        ? durationRange
        : appliedDurationRange;
      if (filterDuration[0] > 0 || filterDuration[1] < 3600) {
        params.minDuration = filterDuration[0];
        params.maxDuration = filterDuration[1];
      }

      const filterDateRange = updates.applyFilters
        ? dateRange
        : appliedDateRange;
      if (filterDateRange) {
        params.startDate = filterDateRange.start
          .toDate(getLocalTimeZone())
          .toISOString();
        params.endDate = filterDateRange.end
          .toDate(getLocalTimeZone())
          .toISOString();
      }

      // Fetch with constructed params
      onFetch(params);
    },
    [
      sortBy,
      sortOrder,
      currentPage,
      pageSize,
      statusFilter,
      durationRange,
      dateRange,
      appliedStatusFilter,
      appliedDurationRange,
      appliedDateRange,
      onFetch,
    ]
  );

  const handleSortChange = useCallback(
    (field: string) => {
      const newSortOrder =
        sortBy === field ? (sortOrder === 'ASC' ? 'DESC' : 'ASC') : 'DESC';
      applyFiltersAndFetch({ sortBy: field, sortOrder: newSortOrder });
    },
    [sortBy, sortOrder, applyFiltersAndFetch]
  );

  const handleResetFilters = useCallback(() => {
    // Reset filter states
    setStatusFilter([]);
    setDurationRange([0, 3600]);
    setDateRange(null);

    // Reset applied filter states
    setAppliedStatusFilter([]);
    setAppliedDurationRange([0, 3600]);
    setAppliedDateRange(null);

    // Fetch now with default params
    applyFiltersAndFetch({
      sortBy: defaultSort.field,
      sortOrder: defaultSort.order,
      page: 1,
    });
  }, [applyFiltersAndFetch, defaultSort]);

  const handleApplyFilters = useCallback(() => {
    applyFiltersAndFetch({ page: 1, applyFilters: true });
  }, [applyFiltersAndFetch]);

  const handlePageChange = useCallback(
    (page: number) => {
      applyFiltersAndFetch({ page });
    },
    [applyFiltersAndFetch]
  );

  return (
    <CustomCard
      title={title}
      description={description}
      isBodyCardTransparent={true}
      headerContent={
        <div className='flex flex-wrap gap-2 items-center'>
          {/* Sort dropdown */}
          <Dropdown>
            <DropdownTrigger>
              <Button>
                Sort:{' '}
                {sortOptions.find((opt) => opt.key === sortBy)?.label || sortBy}{' '}
                {sortOrder}
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              aria-label='Sort options'
              onAction={(key) => handleSortChange(key as string)}
            >
              {sortOptions.map((option) => (
                <DropdownItem key={option.key} textValue={option.label}>
                  {option.label} {sortBy === option.key ? sortOrder : ''}
                </DropdownItem>
              ))}
            </DropdownMenu>
          </Dropdown>

          {/* Filter button */}
          <Button onPress={() => setIsFilterVisible(!isFilterVisible)}>
            {appliedStatusFilter.length > 0 ||
            appliedDurationRange[0] > 0 ||
            appliedDurationRange[1] < 3600 ||
            appliedDateRange !== null
              ? 'Filters Applied'
              : 'Filters'}
          </Button>

          {/* Items per page selector */}
          <Select
            label='Show'
            value={pageSize.toString()}
            selectedKeys={[pageSize.toString()]}
            className='w-24'
            onChange={(e) => {
              const newPageSize = Number(e.target.value);
              applyFiltersAndFetch({ limit: newPageSize, page: 1 });
            }}
          >
            {[24, 36, 48, 60, 120].map((size) => (
              <SelectItem key={size} textValue={size.toString()}>
                {size}
              </SelectItem>
            ))}
          </Select>
        </div>
      }
    >
      {/* Filter panel */}
      {isFilterVisible && (
        <div className='mb-6 p-4 bg-white rounded-lg'>
          <h3 className='text-md mb-3'>Filter Items</h3>

          <div>
            {/* Status filter */}
            {statusOptions.length > 0 && (
              <div>
                <h4 className='text-sm mb-2'>Status</h4>
                <CheckboxGroup
                  value={statusFilter}
                  onChange={setStatusFilter as (values: string[]) => void}
                >
                  {statusOptions.map((status) => (
                    <Checkbox key={status.value} value={status.value}>
                      {status.label}
                    </Checkbox>
                  ))}
                </CheckboxGroup>
              </div>
            )}

            {statusOptions.length > 0 && showDurationFilter && (
              <Spacer y={10} />
            )}

            {/* Duration range filter */}
            {showDurationFilter && (
              <div>
                <h4 className='text-sm mb-2'>Duration (seconds)</h4>
                <Slider
                  label='Duration'
                  step={10}
                  maxValue={3600}
                  minValue={0}
                  value={durationRange}
                  className='max-w-md'
                  onChange={(value) => {
                    let newRange: [number, number];
                    if (Array.isArray(value)) {
                      newRange = value as [number, number];
                      setDurationRange(newRange);
                    }
                  }}
                />
                <div className='text-sm mt-2'>
                  {formatDuration(durationRange[0])} -{' '}
                  {formatDuration(durationRange[1])}
                </div>
              </div>
            )}

            {showDurationFilter && showDateFilter && <Spacer y={10} />}

            {/* Date range picker */}
            {showDateFilter && (
              <div className='max-w-md'>
                <h4 className='text-sm mb-2'>Date Range</h4>
                <DateRangePicker
                  label='Date range'
                  aria-label='Date range picker for filtering'
                  value={dateRange}
                  onChange={setDateRange}
                />
              </div>
            )}
          </div>

          <div className='flex justify-end mt-4 gap-2'>
            <Button variant='flat' onPress={handleResetFilters}>
              Reset
            </Button>
            <Button color='primary' onPress={handleApplyFilters}>
              Apply Filters
            </Button>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className='text-center py-8'>
          <Spinner />
        </div>
      )}

      {/* Grid content */}
      {!loading && (
        <>
          <div className={'grid gap-4 lg:grid-cols-2 xl:grid-cols-4'}>
            {entities.map((entity, index) => (
              <React.Fragment key={index}>
                {renderEntity(entity)}
              </React.Fragment>
            ))}
            {entities.length === 0 && (
              <div className='col-span-full text-center py-12'>
                <p className='text-default-500'>{emptyMessage}</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          <div className='flex justify-center mt-10'>
            <Pagination
              total={Math.ceil(totalItems / pageSize)}
              initialPage={1}
              page={currentPage}
              onChange={handlePageChange}
            />
          </div>
          <div className='text-center text-sm text-gray-500 mt-2'>
            Showing {entities.length} of {totalItems} items
          </div>
        </>
      )}
    </CustomCard>
  );
}
