import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardBody,
  Spinner,
  Button,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  ButtonGroup,
  Chip,
} from '@heroui/react';

import '@/styles/background.css';

import {
  jobsAPI,
  pipelinesAPI,
  packagesAPI,
  jobTypesAPI,
  type Job,
  type Pipeline,
  type Package,
  type JobType,
} from '@/services/api';
import JobCard from '@/components/JobCard';
import PackageCard from '@/components/PackageCard';
import PipelineCard from '@/components/PipelineCard';
import { ThemeSwitch } from '@/components/theme-switch';
import Logo from '@/assets/salsa-b.svg';

export default function IndexPage() {
  const [activeTab, setActiveTab] = useState('unique-jobs');
  const [uniqueJobs, setUniqueJobs] = useState<
    { name: string; count: number }[]
  >([]);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedJobPackages, setSelectedJobPackages] = useState<Package[]>([]);
  const [selectedProjectPipelines, setSelectedProjectPipelines] = useState<
    Pipeline[]
  >([]);
  const [selectedPipelineJobs, setSelectedPipelineJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<
    'main' | 'job-packages' | 'project-pipelines' | 'pipeline-jobs'
  >('main');
  const [selectedJobName, setSelectedJobName] = useState<string>('');
  const [selectedProjectId, setSelectedProjectId] = useState<number>(0);
  const [selectedPipelineId, setSelectedPipelineId] = useState<number>(0);
  const packageMap = useMemo(
    () =>
      packages.reduce(
        (acc, pkg) => {
          acc[pkg.project_id] = pkg.name;

          return acc;
        },
        {} as Record<number, string>
      ),
    [packages]
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobTypesRes, allJobsRes, pipelinesRes, packagesRes] =
        await Promise.all([
          jobTypesAPI.getAll(),
          jobsAPI.getAllJobs(),
          pipelinesAPI.getList(),
          packagesAPI.getList(),
        ]);

      // Process unique jobs to include count info
      const jobCounts: Record<string, number> = {};

      allJobsRes.data.forEach((job: Job) => {
        const jobName = job.job_name || job.name;

        jobCounts[jobName] = (jobCounts[jobName] || 0) + 1;
      });

      const uniqueJobsWithCounts = jobTypesRes.data.map((jobType: JobType) => ({
        name: jobType.name,
        count: jobCounts[jobType.name] || 0,
      }));

      setUniqueJobs(uniqueJobsWithCounts);
      setAllJobs(allJobsRes.data);
      setPipelines(pipelinesRes.data);
      setPackages(packagesRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
    setLoading(false);
  };

  // SECTION - Event Handlers

  const handleJobClick = async (jobName: string) => {
    try {
      const response = await jobsAPI.getPackagesByJobName(jobName);

      setSelectedJobPackages(response.data);
      setSelectedJobName(jobName);
      setCurrentView('job-packages');
    } catch (error) {
      console.error('Failed to load packages for job:', error);
    }
  };

  const handlePackageClick = async (projectId: number) => {
    try {
      const response = await pipelinesAPI.getByProject(projectId);

      setSelectedProjectPipelines(response.data);
      setSelectedProjectId(projectId);
      setCurrentView('project-pipelines');
    } catch (error) {
      console.error('Failed to load pipelines for project:', error);
    }
  };

  const handlePipelineClick = async (pipelineId: number) => {
    try {
      const response = await jobsAPI.getJobsByPipeline(pipelineId);

      setSelectedPipelineJobs(response.data);
      setSelectedPipelineId(pipelineId);
      setCurrentView('pipeline-jobs');
    } catch (error) {
      console.error('Failed to load jobs for pipeline:', error);
    }
  };

  // SECTION - Render Functions

  const renderTabNavigation = () => (
    <div className='flex justify-center mb-8'>
      <div className='flex pr-5'>
        <Button
          className='px-6'
          color={activeTab === 'unique-jobs' ? 'primary' : 'default'}
          variant={activeTab === 'unique-jobs' ? 'solid' : 'flat'}
          onPress={() => setActiveTab('unique-jobs')}
        >
          List of All Jobs ({uniqueJobs.length})
        </Button>
      </div>
      <ButtonGroup variant='flat'>
        <Button
          className='px-6'
          color={activeTab === 'packages' ? 'primary' : 'default'}
          variant={activeTab === 'packages' ? 'solid' : 'flat'}
          onPress={() => setActiveTab('packages')}
        >
          Packages ({packages.length})
        </Button>
        <Button
          className='px-6'
          color={activeTab === 'pipelines' ? 'primary' : 'default'}
          variant={activeTab === 'pipelines' ? 'solid' : 'flat'}
          onPress={() => setActiveTab('pipelines')}
        >
          Pipelines ({pipelines.length})
        </Button>
        <Button
          className='px-6'
          color={activeTab === 'all-jobs' ? 'primary' : 'default'}
          variant={activeTab === 'all-jobs' ? 'solid' : 'flat'}
          onPress={() => setActiveTab('all-jobs')}
        >
          Jobs ({allJobs.length})
        </Button>
      </ButtonGroup>
    </div>
  );

  const renderBackButton = () => (
    <div className='flex justify-left mb-6'>
      <Button
        className='px-8'
        color='primary'
        variant='flat'
        onPress={() => setCurrentView('main')}
      >
        ← Back to Dashboard
      </Button>
    </div>
  );

  const renderUniqueJobsTab = () => {
    if (currentView === 'job-packages') {
      return (
        <div className='max-w-7xl mx-auto'>
          {renderBackButton()}
          <div className='text-center mb-8'>
            <h2 className='text-3xl font-bold mb-2'>
              Packages with job &quot;{selectedJobName}&quot;
            </h2>
          </div>
          <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {selectedJobPackages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                package={pkg}
                onViewPipelines={() => handlePackageClick(pkg.project_id)}
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className='max-w-7xl mx-auto'>
        <div className='text-center mb-8 py-4'>
          <h2 className='text-3xl font-bold mb-2'>List of All Jobs</h2>
          <p className='text-default-500 text-lg'>
            Total: {uniqueJobs.length} types of jobs
          </p>
        </div>
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {uniqueJobs.map((job, index) => (
            <Card
              key={index}
              isPressable
              className='hover:scale-105 transition-transform border-2 border-transparent hover:border-primary/20'
              onPress={() => handleJobClick(job.name)}
            >
              <CardBody className='flex flex-row text-center justify-center align-middle p-8 gap-4'>
                <h3 className='text-xl font-semibold'>{job.name}</h3>
                <Chip
                  className='absolute top-2 right-2'
                  color='default'
                  size='sm'
                  variant='flat'
                >
                  {job.count}
                </Chip>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  const renderAllJobsTab = () => {
    return (
      <div className='max-w-7xl mx-auto'>
        <div className='text-center mb-8 py-4'>
          <h2 className='text-3xl font-bold mb-2'>All Jobs</h2>
          <p className='text-default-500 text-lg'>
            Total: {allJobs.length} jobs
          </p>
        </div>
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {allJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              packageName={packageMap[job.project_id]}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderPipelinesTab = () => {
    if (currentView === 'project-pipelines') {
      return (
        <div className='max-w-7xl mx-auto'>
          {renderBackButton()}
          <div className='text-center mb-8'>
            <h2 className='text-3xl font-bold mb-2'>
              Pipelines for Project #{selectedProjectId}
            </h2>
          </div>
          <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {selectedProjectPipelines.map((pipeline) => (
              <PipelineCard
                key={pipeline.id}
                packageName={packageMap[pipeline.project_id]}
                pipeline={pipeline}
                onViewJobs={() => handlePipelineClick(pipeline.pipeline_id)}
              />
            ))}
          </div>
        </div>
      );
    }

    if (currentView === 'pipeline-jobs') {
      return (
        <div className='max-w-7xl mx-auto'>
          {renderBackButton()}
          <div className='text-center mb-8'>
            <h2 className='text-3xl font-bold mb-2'>
              Jobs for Pipeline #{selectedPipelineId}
            </h2>
          </div>
          <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {selectedPipelineJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                packageName={packageMap[job.project_id]}
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className='max-w-7xl mx-auto'>
        <div className='text-center mb-8 py-4'>
          <h2 className='text-3xl font-bold mb-2'>All Pipelines</h2>
          <p className='text-default-500 text-lg'>
            Total: {pipelines.length} pipelines
          </p>
        </div>
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {pipelines.map((pipeline) => (
            <PipelineCard
              key={pipeline.id}
              packageName={packageMap[pipeline.project_id]}
              pipeline={pipeline}
              onViewJobs={() => handlePipelineClick(pipeline.pipeline_id)}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderPackagesTab = () => (
    <div className='max-w-7xl mx-auto'>
      <div className='text-center mb-8 py-4'>
        <h2 className='text-3xl font-bold mb-2'>All Packages</h2>
        <p className='text-default-500 text-lg'>
          Total: {packages.length} packages
        </p>
      </div>
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        {packages.map((pkg) => (
          <PackageCard
            key={pkg.id}
            package={pkg}
            onViewPipelines={() => handlePackageClick(pkg.project_id)}
          />
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className='flex justify-center items-center min-h-screen'>
        <Spinner color='primary' size='lg' />
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-periwinkle-light'>
      <Navbar className='bg-transparent' maxWidth='full'>
        <NavbarBrand>
          <button
            className='flex items-center gap-3 focus:outline-none'
            type='button'
            onClick={() => window.location.reload()}
          >
            <img alt='Logo' className='h-8 w-8' src={Logo} />
            <h1 className='text-2xl font-bold'>Salsa CI Dashboard</h1>
          </button>
        </NavbarBrand>
        <NavbarContent justify='end'>
          <NavbarItem>
            <ThemeSwitch />
          </NavbarItem>
        </NavbarContent>
      </Navbar>

      <div className='container mx-auto px-6 py-12'>
        {currentView === 'main' && renderTabNavigation()}

        <div className='w-full'>
          {currentView === 'main' ? (
            <>
              {activeTab === 'unique-jobs' && renderUniqueJobsTab()}
              {activeTab === 'all-jobs' && renderAllJobsTab()}
              {activeTab === 'pipelines' && renderPipelinesTab()}
              {activeTab === 'packages' && renderPackagesTab()}
            </>
          ) : (
            <>
              {currentView === 'job-packages' && renderUniqueJobsTab()}
              {currentView === 'project-pipelines' && renderPipelinesTab()}
              {currentView === 'pipeline-jobs' && renderPipelinesTab()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
