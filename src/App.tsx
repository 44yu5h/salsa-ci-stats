import { Routes, Route } from 'react-router-dom';

import IndexPage from '@/pages/index';
import MaintenanceScreen from '@/components/MaintenanceScreen';
import DesktopOnlyView from '@/components/DesktopOnlyView';
import HomeScreen from '@/pages/HomeScreen';
import JobTypeDetailsScreen from '@/pages/JobTypeDetailsScreen';
import PipelinesScreen from '@/pages/PipelinesScreen';
import ProjectsScreen from '@/pages/ProjectsScreen';

function App() {
  const isMaintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === 'true';
  const minWidth = import.meta.env.VITE_DESKTOP_ONLY_VIEW_MIN_WIDTH || null;

  // If maintenance mode is enabled, show the maintenance screen
  if (isMaintenanceMode) return <MaintenanceScreen />;

  const appRoutes = (
    <Routes>
      <Route path='/' element={<HomeScreen />} />
      <Route path='/dashboard' element={<IndexPage />} />
      <Route path='/jobs' element={<div>Jobs Page</div>} />
      <Route path='/job-types'>
        <Route index element={<div>Job Types Page</div>} />
        <Route path=':jobTypeName' element={<JobTypeDetailsScreen />} />
      </Route>
      <Route path='/projects' element={<ProjectsScreen />} />
      <Route path='/pipelines' element={<PipelinesScreen />} />
    </Routes>
  );

  // If a minimum width is set, wrap the routes in DesktopOnlyView
  if (minWidth) {
    return (
      <DesktopOnlyView minWidth={parseInt(minWidth)}>
        {appRoutes}
      </DesktopOnlyView>
    );
  }

  return appRoutes;
}

export default App;
