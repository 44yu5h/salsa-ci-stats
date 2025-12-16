import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  addToast,
} from '@heroui/react';

import Logo from '@/assets/salsa-b.svg';

const NavigationBar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const announcementBarEnabled =
    import.meta.env.VITE_ENABLE_FEEDBACK_ANNOUNCEMENT_BAR === 'true';

  const navigationItems = [
    { href: '/', label: 'Home' },
    { href: '/pipelines', label: 'Pipelines' },
    { href: '/job-types', label: 'Job Types' },
    { href: '/projects', label: 'Projects' },
  ];

  const handleNavigation = (href: string) => {
    if (location.pathname === href) return;
    if (href === '/jobs') {
      // Show a toast for upcoming features
      addToast({
        title:
          'Looks like you have discovered an upcoming feature! Stay tuned for updates.',
        timeout: 3000,
        shouldShowTimeoutProgress: true,
        radius: 'full',
      });
      return;
    }
    navigate(href);
  };

  return (
    <>
      {/* Announcement Bar */}
      {announcementBarEnabled && (
        <div className='bg-primary text-white py-2 px-4 text-center text-sm'>
          <span className='bg-zinc-400 text-black px-2 py-0.5 rounded-full font-bold mx-3 text-xs'>
            BETA
          </span>
          We&#39;d love to hear your feedback! Share your thoughts on issue{' '}
          <a
            href='https://salsa.debian.org/salsa-ci-team/pipeline/-/issues/413'
            className='underline'
            target='_blank'
            rel='noopener noreferrer'
          >
            #413
          </a>{' '}
          or{' '}
          <a
            href='https://matrix.to/#/%23salsaci:matrix.debian.social'
            className='underline'
            target='_blank'
            rel='noopener noreferrer'
          >
            #salsaci
          </a>
        </div>
      )}

      <Navbar className='bg-transparent' maxWidth='full'>
        <NavbarBrand>
          <Link to='/' className='flex items-center gap-4 focus:outline-none'>
            <img alt='Logo' className='h-7 w-7 mx-4' src={Logo} />
            <h1 className='text-2xl'>Salsa Status</h1>
          </Link>
        </NavbarBrand>
        <NavbarContent
          justify='end'
          className='flex items-center justify-center'
        >
          <div className='flex bg-[rgba(255,255,255,0.35)] rounded-full p-1 gap-4 my-2'>
            {navigationItems.map((item) => (
              <NavbarItem key={item.label}>
                {item.href ? (
                  <Button
                    radius='full'
                    size='lg'
                    className={`text-lg bg-transparent ${
                      location.pathname === item.href
                        ? 'bg-slate-800 text-white'
                        : 'hover:bg-gray-300'
                    }`}
                    onPress={() => handleNavigation(item.href)}
                  >
                    {item.label}
                  </Button>
                ) : (
                  <span>{item.label}</span>
                )}
              </NavbarItem>
            ))}
          </div>
        </NavbarContent>
      </Navbar>
    </>
  );
};

export default NavigationBar;
