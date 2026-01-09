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
import { fetchPipelineStats } from '@/services/statsService';
import { formatDateByDuration } from '@/utils/formatters';
import { DEFAULT_LINE_CHART_DURATION } from '@/constants/defaults';

export default function PipelinesScreen() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [packageMap, setPackageMap] = useState<
    Record<number, { name: string; url: string }>
  >({});
  const [totalPipelines, setTotalPipelines] = useState(0);

  // Chart related states
  const [selectedDuration, setSelectedDuration] = useState(
    DEFAULT_LINE_CHART_DURATION
  );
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
                url: response.data.web_url,
              }))
              .catch((error) => {
                console.error(
                  `Failed to fetch package for project #${projectId}:`,
                  error
                );

                return { projectId, name: `Project ${projectId}`, url: '#' };
              })
          );

          const packageResults = await Promise.all(packagePromises);
          const map: Record<number, { name: string; url: string }> = {};
          packageResults.forEach((result) => {
            map[result.projectId] = { name: result.name, url: result.url };
          });
          setPackageMap(map);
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
      <div className='min-h-screen bg-grid-light flex items-center justify-center'>
        <Spinner color='primary' size='lg' />
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-grid-light'>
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
              project={`${
                packageMap[pipeline.project_id]?.name ||
                `Project ${pipeline.project_id}`
              }`}
              projectWebUrl={packageMap[pipeline.project_id]?.url || '#'}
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
              projectId={pipeline.project_id}
            />
          )}
          defaultSort={{ field: 'created_at', order: 'DESC' }}
          onFetch={fetchPipelines}
        />
      </div>
    </div>
  );
}
