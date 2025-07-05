import { Routes, Route } from 'react-router-dom';

import IndexPage from '@/pages/index';
import MaintenanceScreen from '@/components/MaintenanceScreen';
import HomeScreen from '@/pages/HomeScreen';
import JobTypeDetailsScreen from '@/pages/JobTypeDetailsScreen';

function App() {
  const isMaintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === 'true';

  if (isMaintenanceMode) return <MaintenanceScreen />;

  return (
    <Routes>
      <Route path='/' element={<HomeScreen />} />
      <Route path='/dashboard' element={<IndexPage />} />
      <Route path='/jobs' element={<div>Jobs Page</div>} />
      <Route path='/job-types'>
        <Route index element={<div>Job Types Page</div>} />
        <Route path=':jobTypeName' element={<JobTypeDetailsScreen />} />
      </Route>
      <Route path='/packages' element={<div>Packages Page</div>} />
      <Route path='/pipelines' element={<div>Pipelines Page</div>} />
    </Routes>
  );
}

export default App;
