import IndexPage from '@/pages/index';
import MaintenanceScreen from '@/components/MaintenanceScreen';

function App() {
  const isMaintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === 'true';

  if (isMaintenanceMode) return <MaintenanceScreen />;

  return <IndexPage />;
}

export default App;
