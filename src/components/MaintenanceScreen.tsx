import { UnderMaintenanceIcon } from './icons';

export default function MaintenanceScreen() {
  const message =
    import.meta.env.VITE_MAINTENANCE_MESSAGE ||
    'We are currently performing scheduled maintenance. Please check back later.';

  return (
    <div className='min-h-screen bg-background flex flex-col items-center justify-center'>
      <UnderMaintenanceIcon size={175} />
      <h2 className='text-2xl font-bold text-center pt-10'>
        Site Under Maintenance
      </h2>
      <p className='mb-10 mt-4'>{message}</p>

      {/* Attribution footer */}
      <div className='absolute bottom-4 left-4 text-xs text-gray-300'>
        <a
          href='https://www.flaticon.com/free-icons/maintainance'
          title='maintainance icons'
          className='hover:underline'
          target='_blank'
          rel='noopener noreferrer'
        >
          Maintainance icons created by agus raharjo - Flaticon
        </a>
      </div>
    </div>
  );
}
