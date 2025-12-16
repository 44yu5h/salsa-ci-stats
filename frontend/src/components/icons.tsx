import * as React from 'react';

import { IconSvgProps } from '@/types';

export const GitlabIcon: React.FC<IconSvgProps> = ({
  size = 24,
  width,
  height,
  ...props
}) => {
  return (
    <svg
      height={size || height}
      viewBox='0 0 32 32'
      width={size || width}
      {...props}
    >
      <polygon
        points='16 28.896 16 28.896 21.156 13.029 10.844 13.029 16 28.896'
        fill='#e24329'
      />
      <polygon
        points='16 28.896 10.844 13.029 3.619 13.029 16 28.896'
        fill='#fc6d26'
      />
      <path
        d='M3.619,13.029h0L2.052,17.851a1.067,1.067,0,0,0,.388,1.193L16,28.9,3.619,13.029Z'
        fill='#fca326'
      />
      <path
        d='M3.619,13.029h7.225L7.739,3.473a.534.534,0,0,0-1.015,0L3.619,13.029Z'
        fill='#e24329'
      />
      <polygon
        points='16 28.896 21.156 13.029 28.381 13.029 16 28.896'
        fill='#fc6d26'
      />
      <path
        d='M28.381,13.029h0l1.567,4.822a1.067,1.067,0,0,1-.388,1.193L16,28.9,28.381,13.029Z'
        fill='#fca326'
      />
      <path
        d='M28.381,13.029H21.156l3.105-9.557a.534.534,0,0,1,1.015,0l3.105,9.557Z'
        fill='#e24329'
      />
    </svg>
  );
};

export const MoonFilledIcon = ({
  size = 24,
  width,
  height,
  ...props
}: IconSvgProps) => (
  <svg
    aria-hidden='true'
    focusable='false'
    height={size || height}
    role='presentation'
    viewBox='0 0 24 24'
    width={size || width}
    {...props}
  >
    <path
      d='M21.53 15.93c-.16-.27-.61-.69-1.73-.49a8.46 8.46 0 01-1.88.13 8.409 8.409 0 01-5.91-2.82 8.068 8.068 0 01-1.44-8.66c.44-1.01.13-1.54-.09-1.76s-.77-.55-1.83-.11a10.318 10.318 0 00-6.32 10.21 10.475 10.475 0 007.04 8.99 10 10 0 002.89.55c.16.01.32.02.48.02a10.5 10.5 0 008.47-4.27c.67-.93.49-1.519.32-1.79z'
      fill='currentColor'
    />
  </svg>
);

export const SunFilledIcon = ({
  size = 24,
  width,
  height,
  ...props
}: IconSvgProps) => (
  <svg
    aria-hidden='true'
    focusable='false'
    height={size || height}
    role='presentation'
    viewBox='0 0 24 24'
    width={size || width}
    {...props}
  >
    <g fill='currentColor'>
      <path d='M19 12a7 7 0 11-7-7 7 7 0 017 7z' />
      <path d='M12 22.96a.969.969 0 01-1-.96v-.08a1 1 0 012 0 1.038 1.038 0 01-1 1.04zm7.14-2.82a1.024 1.024 0 01-.71-.29l-.13-.13a1 1 0 011.41-1.41l.13.13a1 1 0 010 1.41.984.984 0 01-.7.29zm-14.28 0a1.024 1.024 0 01-.71-.29 1 1 0 010-1.41l.13-.13a1 1 0 011.41 1.41l-.13.13a1 1 0 01-.7.29zM22 13h-.08a1 1 0 010-2 1.038 1.038 0 011.04 1 .969.969 0 01-.96 1zM2.08 13H2a1 1 0 010-2 1.038 1.038 0 011.04 1 .969.969 0 01-.96 1zm16.93-7.01a1.024 1.024 0 01-.71-.29 1 1 0 010-1.41l.13-.13a1 1 0 011.41 1.41l-.13.13a.984.984 0 01-.7.29zm-14.02 0a1.024 1.024 0 01-.71-.29l-.13-.14a1 1 0 011.41-1.41l.13.13a1 1 0 010 1.41.97.97 0 01-.7.3zM12 3.04a.969.969 0 01-1-.96V2a1 1 0 012 0 1.038 1.038 0 01-1 1.04z' />
    </g>
  </svg>
);

export const SearchIcon = (props: IconSvgProps) => (
  <svg
    aria-hidden='true'
    fill='none'
    focusable='false'
    height='1em'
    role='presentation'
    viewBox='0 0 24 24'
    width='1em'
    {...props}
  >
    <path
      d='M11.5 21C16.7467 21 21 16.7467 21 11.5C21 6.25329 16.7467 2 11.5 2C6.25329 2 2 6.25329 2 11.5C2 16.7467 6.25329 21 11.5 21Z'
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth='2'
    />
    <path
      d='M22 22L20 20'
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth='2'
    />
  </svg>
);

export const UnderMaintenanceIcon = ({
  size = 24,
  width,
  height,
  className,
  ...props
}: IconSvgProps) => (
  <svg
    height={size || height}
    width={size || width}
    viewBox='0 0 512 512'
    xmlns='http://www.w3.org/2000/svg'
    className={className}
    {...props}
  >
    <path
      fill='#FBC390'
      d='M308 306c4 4 7 9 9 14 0 6 1 10-2 16-3 3-6 6-11 7l-15 6-3 1-8 3 17 10 2 2c5 2 8 4 14 3l10-6 2-2a474 474 0 0 0 30-24 760 760 0 0 0 9-7l3-2c6-4 12-5 19-4 4 1 8 3 11 6h7c9 0 15 1 22 7 4 5 6 10 6 17-1 5-3 8-7 11l-12 5-11 3-2 1-31 13-3 1c-9 5-17 10-25 18l-16 12-3 2a57 57 0 0 1-45 9 555 555 0 0 1-31-5c-26-7-26-7-51-1l-2 1c-16 11-27 34-34 52-2 5-5 8-10 11-5 2-9 2-15 0l-17-13-2-2c-12-9-20-22-26-35l-1-2c-2-5-5-11-4-17v-2c2-7 7-11 12-15l16-13a602 602 0 0 1 31-26l12-12c10-13 22-24 38-27 7-1 15 0 22 1 8 1 13-1 21-5 55-23 55-23 74-12Z'
    />
    <path
      fill='#81C6D5'
      d='M274 25h3c6 0 10 0 15 4 5 7 4 15 4 23 0 6 0 6 3 11 8 4 8 4 17 4l10-9 2-2 2-2c4-4 8-5 13-4 7 1 13 8 18 13 3 5 4 9 3 15-3 7-8 11-13 15l-3 6 4 10 1 3 5 5 8 1c14 0 14 0 19 4 4 6 4 10 4 17v3c0 5 0 8-3 13-6 5-10 5-17 5-4 1-8 1-11 4a58 58 0 0 0-4 10c-2 5-2 8-1 13l4 5c4 3 7 6 7 11v5c-1 5-5 10-9 14l-3 3c-4 3-7 4-11 4-6-1-10-3-14-7-3-3-3-3-8-4l-12 5-7 2-2 1-1 9c-1 7-2 11-7 15s-9 3-15 3h-3c-7 0-10 0-15-4-3-5-3-9-4-15 0-4-1-5-3-8l-9-4-2-1c-5-2-8-4-13-2l-4 4c-4 4-7 6-13 6-8-1-13-6-19-12-3-4-5-8-5-13 1-5 4-8 7-12s6-6 6-11a65 65 0 0 0-3-11c-2-3-2-6-5-8l-11-1c-6-1-10-2-15-6-4-4-3-10-3-16v-3c0-6 0-9 4-14 4-3 8-4 13-4h7c5 0 5 0 9-3a49 49 0 0 0 6-10V95l-6-6c-5-4-9-8-9-15s4-11 9-16c6-5 9-8 17-8 6 1 10 5 15 10l3 3 2 2c1 1 2 2 5 2 5 0 10-2 15-5 2-3 2-5 2-9v-9c1-5 1-9 4-14 6-5 10-5 17-5Zm-32 92c-7 10-11 21-9 34 2 11 8 21 17 28 11 7 22 10 35 7 10-3 20-9 25-18 6-11 9-21 6-34-4-12-11-22-22-27-18-9-38-5-52 10Z'
    />
    <path
      fill='#FBA16F'
      d='M418 332c5 3 10 7 12 14 0 4 0 9-2 13-4 6-10 7-17 10l-11 3-2 1-20 8-3 1a326 326 0 0 0-20 10l-2-1 22-18 2-2a557 557 0 0 1 11-9l2-1c6-4 9-8 11-15-1-6-2-9-5-14v-2c7-2 15-1 22 2Z'
    />
    <path
      fill='#FBA270'
      d='M274 353c4 0 7 2 11 4l3 2 3 2 3 1 8 5v2c-9 3-18 6-27 7h-2c-13 2-26 1-38 0h-3c-5-1-9-1-13-3v-1h3c16-3 40-7 52-19Z'
    />
  </svg>
);

export function DesktopIcon(props: { className?: string }) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={props.className}
    >
      <rect x='2' y='3' width='20' height='14' rx='2' />
      <line x1='8' y1='21' x2='16' y2='21' />
      <line x1='12' y1='17' x2='12' y2='21' />
    </svg>
  );
}
