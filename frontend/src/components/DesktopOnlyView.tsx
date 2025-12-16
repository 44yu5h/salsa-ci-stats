import { useState, useEffect, ReactNode } from 'react';

import { DesktopIcon } from './icons';

interface DesktopOnlyViewProps {
  children: ReactNode;
  minWidth?: number;
}

export default function DesktopOnlyView({
  children,
  minWidth = 1024,
}: DesktopOnlyViewProps) {
  const [windowWidth, setWindowWidth] = useState<number>(window.innerWidth);

  useEffect(() => {
    setWindowWidth(window.innerWidth);

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (windowWidth < minWidth) {
    return (
      <div className='fixed inset-0 bg-background z-50 flex flex-col items-center justify-center p-6 text-center'>
        <DesktopIcon className='w-20 h-20 text-slate-400 mb-4' />
        <h1 className='text-2xl font-bold mb-4'>Desktop View Required</h1>
        <p className='mb-6 max-w-md'>
          This application is not yet optimized for small screens. Please access
          it from a device with a screen width of at least {minWidth}px or try
          enabling desktop-mode.
        </p>
        <div className='text-primary mt-4'>
          <p>Recommended: Desktop or Tablet in landscape mode</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
