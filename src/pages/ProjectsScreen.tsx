import { useEffect, useState, useCallback } from 'react';
import { Spinner } from '@heroui/react';

import EntityGrid from '@/components/ui/EntityGrid';
import EntityCard from '@/components/ui/EntityCard';
import NavigationBar from '@/components/NavigationBar';
import { Package, packagesAPI, type JobFilterParams } from '@/services/api';
import {
  PROJECT_SORT_OPTIONS,
  PROJECT_STATUS_OPTIONS,
} from '@/constants/defaults';

export default function ProjectsScreen() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);

  const fetchPackages = useCallback(async (params: JobFilterParams = {}) => {
    setLoading(true);
    try {
      if (!params.limit) params.limit = 24;

      const response = await packagesAPI.getAll(params);
      setPackages(response.data.packages);
      setTotalItems(response.data.total);
    } catch (error) {
      console.error('Error fetching packages:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPackages({ limit: 24, page: 1 });
  }, [fetchPackages]);

  const renderProjectCard = (packageData: Package) => (
    <EntityCard
      title={packageData.name}
      project={packageData.name_with_namespace}
      projectWebUrl={packageData.web_url}
      timeInfo={{
        created_at: packageData.created_at,
        updated_at: packageData.updated_at,
        last_activity_at: packageData.last_activity_at,
      }}
      packageInfo={{
        name: packageData.name,
        isActive: packageData.status === 'active',
        version: packageData.version,
        maintainer: packageData.maintainer,
        description: packageData.description,
      }}
    />
  );

  if (loading && packages.length === 0) {
    return (
      <div className='min-h-screen bg-periwinkle-light'>
        <NavigationBar />
        <div className='min-h-screen bg-periwinkle-light flex items-center justify-center'>
          <Spinner color='primary' size='lg' />
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-periwinkle-light'>
      <NavigationBar />
      <div className='container mx-auto px-4 py-8'>
        <EntityGrid
          title='Projects'
          description='Browse all project repositories'
          entities={packages}
          renderEntity={renderProjectCard}
          loading={loading}
          totalItems={totalItems}
          sortOptions={PROJECT_SORT_OPTIONS}
          statusOptions={PROJECT_STATUS_OPTIONS}
          defaultSort={{ field: 'last_activity_at', order: 'DESC' }}
          defaultPageSize={24}
          showFilters={false}
          entityType='project'
          emptyMessage='No projects found'
          onFetch={fetchPackages}
        />
      </div>
    </div>
  );
}
