import { Routes, Route } from 'react-router-dom';

import MaintenanceScreen from '@/components/MaintenanceScreen';
import DesktopOnlyView from '@/components/DesktopOnlyView';
import HomeScreen from '@/pages/HomeScreen';
import JobTypeDetailsScreen from '@/pages/JobTypeDetailsScreen';
import JobTypesScreen from '@/pages/JobTypesScreen';
import PipelinesScreen from '@/pages/PipelinesScreen';
import ProjectsScreen from '@/pages/ProjectsScreen';
import CIConfigScreen from '@/pages/CIConfigScreen';
import ChatScreen from '@/pages/ChatScreen';

function App() {
  const isMaintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === 'true';
  const minWidth = import.meta.env.VITE_DESKTOP_ONLY_VIEW_MIN_WIDTH || null;

  // If maintenance mode is enabled, show the maintenance screen
  if (isMaintenanceMode) return <MaintenanceScreen />;

  const appRoutes = (
    <Routes>
      <Route path='/' element={<HomeScreen />} />
      <Route path='/job-types'>
        <Route index element={<JobTypesScreen />} />
        <Route path=':jobTypeName' element={<JobTypeDetailsScreen />} />
      </Route>
      <Route path='/projects'>
        <Route index element={<ProjectsScreen />} />
        <Route path=':projectId/ci-config' element={<CIConfigScreen />} />
      </Route>
      <Route path='/pipelines' element={<PipelinesScreen />} />
      <Route path='/chat' element={<ChatScreen />} />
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
