import '@/styles/background.css';
import NavigationBar from '@/components/NavigationBar';

export default function HomeScreen() {
  return (
    <div className='min-h-screen bg-periwinkle-light'>
      <NavigationBar />
      <div>Salsa CI Dashboard</div>
    </div>
  );
}
