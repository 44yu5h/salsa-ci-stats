import { Link } from 'react-router-dom';
import { Navbar, NavbarBrand, NavbarContent, NavbarItem } from '@heroui/react';

import { ThemeSwitch } from '@/components/theme-switch';
import Logo from '@/assets/salsa-b.svg';

export default function NavigationBar() {
  return (
    <Navbar className='bg-transparent' maxWidth='full'>
      <NavbarBrand>
        <Link to='/' className='flex items-center gap-5 focus:outline-none'>
          <img alt='Logo' className='h-7 w-7 mx-4' src={Logo} />
          <h1 className='text-2xl'>Salsa CI Dashboard</h1>
        </Link>
      </NavbarBrand>
      <NavbarContent justify='end'>
        <NavbarItem>
          <ThemeSwitch />
        </NavbarItem>
      </NavbarContent>
    </Navbar>
  );
}
