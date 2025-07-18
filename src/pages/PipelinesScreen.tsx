import type { ChartDataSeries } from '@/components/ui/LineChart';

import { useState, useEffect, useCallback } from 'react';
import { Spinner } from '@heroui/react';

import NavigationBar from '@/components/NavigationBar';
import EntityCard from '@/components/ui/EntityCard';
import EntityGrid from '@/components/ui/EntityGrid';
import LineChart from '@/components/ui/LineChart';
import { mapCIStatus } from '@/utils/statusUtils';
import {
  pipelinesAPI,
  packagesAPI,
  type Pipeline,
  type JobFilterParams,
} from '@/services/api';
import {
  fetchPipelineStats,
  formatDateByDuration,
} from '@/services/statsService';

export default function PipelinesScreen() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [packageNames, setPackageNames] = useState<Record<number, string>>({});
  const [totalPipelines, setTotalPipelines] = useState(0);

  // Chart related states
  const [selectedDuration, setSelectedDuration] = useState('7d');
  const [chartLoading, setChartLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataSeries[]>([]);
  const [chartError, setChartError] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    fetchPipelines({});
  }, []);

  // Fetch chart data when duration changes
  useEffect(() => {
    loadPipelineStats();
  }, [selectedDuration]);

  const loadPipelineStats = async () => {
    setChartLoading(true);
    setChartError(null);

    const { chartData: data, error } =
      await fetchPipelineStats(selectedDuration);
    setChartData(data);
    setChartError(error);
    setChartLoading(false);
  };

  // Fetch filtered pipelines
  const fetchPipelines = useCallback(async (params: JobFilterParams) => {
    setLoading(true);

    try {
      const pipelinesResponse = await pipelinesAPI.getAll(params);

      setPipelines(pipelinesResponse.data.pipelines);
      setTotalPipelines(pipelinesResponse.data.total);

      // Fetch package names
      const projectIds = [
        ...new Set(
          pipelinesResponse.data.pipelines.map(
            (pipeline) => pipeline.project_id
          )
        ),
      ];

      if (projectIds.length > 0) {
        try {
          const packagePromises = projectIds.map((projectId) =>
            packagesAPI
              .getById(projectId)
              .then((response) => ({
                projectId,
                name: response.data.name_with_namespace,
              }))
              .catch((error) => {
                console.error(
                  `Failed to fetch package for project #${projectId}:`,
                  error
                );

                return { projectId, name: `Project ${projectId}` };
              })
          );

          const packageResults = await Promise.all(packagePromises);
          const packageMap: Record<number, string> = {};

          packageResults.forEach((result) => {
            packageMap[result.projectId] = result.name;
          });

          setPackageNames(packageMap);
        } catch (error) {
          console.error('Error fetching packages:', error);
        }
      }
    } catch (error) {
      console.error('Error fetching pipelines:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const formatChartDate = (date: Date) =>
    formatDateByDuration(date, selectedDuration);

  const handleRetry = async () => {
    const { chartData: data, error } =
      await fetchPipelineStats(selectedDuration);
    setChartData(data);
    setChartError(error);
  };

  if (loading && !pipelines.length) {
    return (
      <div className='min-h-screen bg-periwinkle-light flex items-center justify-center'>
        <Spinner color='primary' size='lg' />
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-periwinkle-light'>
      <NavigationBar />

      <div className='container mx-auto px-6 pt-20 pb-16'>
        {/* Header */}
        <div className='mb-4 px-8'>
          <h1 className='text-4xl font-bold mb-2'>Pipelines</h1>
          <p className='text-default-500 text-base'>
            Browse all pipelines across projects!
          </p>
        </div>

        {/* Pipeline Stats Graph */}
        <LineChart
          title='Pipeline Activity'
          description='Pipeline execution stats over time'
          data={chartData}
          loading={chartLoading}
          error={chartError}
          selectedDuration={selectedDuration}
          formatDate={formatChartDate}
          onRetry={handleRetry}
          onDurationChange={setSelectedDuration}
        />

        {/* Pipelines Grid */}
        <EntityGrid
          entities={pipelines}
          loading={loading}
          totalItems={totalPipelines}
          title='Browse all Pipelines'
          description={`Showing ${totalPipelines} pipelines`}
          emptyMessage='No pipelines found with the current filters'
          entityType='pipeline'
          renderEntity={(pipeline) => (
            <EntityCard
              title={`#${pipeline.pipeline_id}`}
              project={`${packageNames[pipeline.project_id] || `Project ${pipeline.project_id}`}`}
              gitlabUrl={pipeline.web_url || '#'}
              status={mapCIStatus(pipeline.status)}
              timeInfo={{
                duration: pipeline.duration,
                created_at: pipeline.created_at,
                started_at: pipeline.started_at,
                finished_at: pipeline.finished_at,
              }}
              pipelineInfo={{
                id: pipeline.pipeline_id,
                ref: pipeline.ref,
                sha: pipeline.sha?.substring(0, 8),
              }}
            />
          )}
          defaultSort={{ field: 'created_at', order: 'DESC' }}
          sortOptions={[
            { key: 'created_at', label: 'Created Time' },
            { key: 'started_at', label: 'Start Time' },
            { key: 'finished_at', label: 'Finish Time' },
            { key: 'duration', label: 'Duration' },
            { key: 'status', label: 'Status' },
          ]}
          onFetch={fetchPipelines}
        />
      </div>
    </div>
  );
}
