import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, Spinner } from '@heroui/react';
import { FiCopy, FiCheck } from 'react-icons/fi';

import NavigationBar from '@/components/NavigationBar';
import { packagesAPI } from '@/services/api';
import CustomCard from '@/components/ui/CustomCard';

export default function ProjectCIMergedYamlScreen() {
  const { projectId } = useParams<{ projectId: string }>();
  const [yamlText, setYamlText] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copyLabel, setCopyLabel] = useState('Copy');

  useEffect(() => {
    const loadYaml = async () => {
      if (!projectId) return;
      setLoading(true);
      try {
        const res = await packagesAPI.getCIMergedYaml(Number(projectId));
        setYamlText(res.data.merged_yaml || '');
        if (res?.status === 404) {
          setYamlText('No CI configuration found for this project.');
        }
      } catch (err) {
        console.error('Failed to load merged YAML:', err);
      } finally {
        setLoading(false);
      }
    };
    loadYaml();
  }, [projectId]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(yamlText);
      setCopyLabel('Copied');
      setTimeout(() => setCopyLabel('Copy'), 1500);
    } catch {
      setCopyLabel('Failed');
      setTimeout(() => setCopyLabel('Copy'), 1500);
    }
  };

  return (
    <div className='min-h-screen bg-periwinkle-light'>
      <NavigationBar />
      <div className='container mx-auto px-16 pt-20 pb-16'>
        {/* card wrapping the YAML output */}
        <CustomCard
          title={`CI YAML Config for project #${projectId}`}
          description='This is the merged CI config (final config after all includes and overrides)'
          headerContent={
            <Button
              radius='full'
              variant='flat'
              size='lg'
              isDisabled={!yamlText}
              startContent={copyLabel === 'Copy' ? <FiCopy /> : <FiCheck />}
              onPress={onCopy}
            >
              {copyLabel}
            </Button>
          }
        >
          {/* card body: loading spinner or yaml txt */}
          {loading ? (
            <div className='flex justify-center items-center py-20'>
              <Spinner color='primary' size='lg' />
            </div>
          ) : (
            <div>
              <pre className='rounded-2xl bg-white p-6 overflow-auto text-sm'>
                {yamlText}
              </pre>
            </div>
          )}
        </CustomCard>
      </div>
    </div>
  );
}
