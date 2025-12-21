import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PiMatrixLogo } from 'react-icons/pi';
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
    { href: '/chat', label: 'CI Assistant' },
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
        <div className='bg-primary text-white py-2 px-4 text-center text-sm flex items-center justify-center gap-1.5'>
          Contributions welcome at
          <img
            src={Logo}
            alt='Salsa logo'
            className='h-2.5 w-2.5 brightness-0 invert'
          />
          <a
            href='https://salsa.debian.org/salsa-ci-team/stats'
            className='underline'
            target='_blank'
            rel='noopener noreferrer'
          >
            salsa-ci-team/stats
          </a>
          and queries at
          <PiMatrixLogo />
          <a
            href='https://matrix.to/#/#salsaci:matrix.debian.social'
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
            <h1 className='text-2xl'>Salsa CI Stats</h1>
          </Link>
        </NavbarBrand>
        <NavbarContent
          justify='end'
          className='flex items-center justify-center'
        >
          <div className='flex bg-[rgba(255,255,255,0.35)] rounded-full p-1 gap-2 my-2'>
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
