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
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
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
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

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

  const hasActiveFilters =
    appliedStatusFilter.length > 0 ||
    appliedDurationRange[0] > 0 ||
    appliedDurationRange[1] < 3600 ||
    appliedDateRange !== null;

  return (
    <>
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
                  {sortOptions.find((opt) => opt.key === sortBy)?.label ||
                    sortBy}{' '}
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
            <Button onPress={onOpen}>
              {hasActiveFilters ? 'Filters Applied' : 'Filters'}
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

      {/* Filter Modal */}
      <Modal isOpen={isOpen} size='2xl' onOpenChange={onOpenChange}>
        <ModalContent>
          {() => (
            <>
              <ModalHeader className='flex flex-col gap-1'>
                <h3 className='text-lg font-semibold'>Filter Items</h3>
                <p className='text-sm text-default-500'>
                  The options below allow you to filter the items in the grid.
                </p>
              </ModalHeader>
              <ModalBody className='py-6'>
                <div className='space-y-8'>
                  {/* Status filter */}
                  {statusOptions.length > 0 && (
                    <div>
                      <h4 className='text-md font-medium mb-4'>Status</h4>
                      <CheckboxGroup
                        value={statusFilter}
                        className='gap-3'
                        onChange={setStatusFilter as (values: string[]) => void}
                      >
                        <div
                          className={`grid gap-3`}
                          style={{
                            gridTemplateColumns: `repeat(${Math.min(
                              statusOptions.length,
                              4
                            )}, minmax(0, 1fr))`,
                          }}
                        >
                          {statusOptions.map((status) => (
                            <Checkbox key={status.value} value={status.value}>
                              {status.label}
                            </Checkbox>
                          ))}
                        </div>
                      </CheckboxGroup>
                    </div>
                  )}

                  {/* Duration range filter */}
                  {showDurationFilter && (
                    <div>
                      <h4 className='text-md font-medium mb-4'>Duration</h4>
                      <Slider
                        label='Duration Range (seconds)'
                        step={10}
                        maxValue={3600}
                        minValue={0}
                        value={durationRange}
                        className='max-w-full'
                        onChange={(value) => {
                          let newRange: [number, number];
                          if (Array.isArray(value)) {
                            newRange = value as [number, number];
                            setDurationRange(newRange);
                          }
                        }}
                      />
                      <div className='text-sm text-default-500 mt-3'>
                        {formatDuration(durationRange[0])} -{' '}
                        {formatDuration(durationRange[1])}
                      </div>
                    </div>
                  )}

                  {/* Date range picker */}
                  {showDateFilter && (
                    <div>
                      <h4 className='text-md font-medium mb-4'>Date Range</h4>
                      <DateRangePicker
                        showMonthAndYearPickers
                        label='Select date range'
                        aria-label='Date range picker for filtering'
                        value={dateRange}
                        className='max-w-full'
                        onChange={setDateRange}
                      />
                    </div>
                  )}
                </div>
              </ModalBody>
              <ModalFooter>
                <Button
                  variant='flat'
                  onPress={() => {
                    handleResetFilters();
                    onOpenChange();
                  }}
                >
                  Reset All
                </Button>
                <Button
                  color='primary'
                  onPress={() => {
                    handleApplyFilters();
                    onOpenChange();
                  }}
                >
                  Apply Filters
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
