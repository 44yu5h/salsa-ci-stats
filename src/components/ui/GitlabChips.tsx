import React from 'react';
import {
  FaCircleCheck,
  FaCircleXmark,
  FaGear,
  FaCircle,
} from 'react-icons/fa6';
import {
  FaPauseCircle,
  FaExclamationCircle,
  FaAngleDoubleRight,
} from 'react-icons/fa';
import { RiProgress5Fill } from 'react-icons/ri';
import { MdRemove } from 'react-icons/md';

export type GitlabChipStatus =
  | 'failed'
  | 'passed'
  | 'canceled'
  | 'manual'
  | 'created'
  | 'pending'
  | 'running'
  | 'skipped'
  | 'warning';
export type GitlabChipSize = 'sm' | 'md';

interface GitlabChipsProps {
  status: GitlabChipStatus;
  size?: GitlabChipSize;
  iconOnly?: boolean;
  className?: string;
}

const statusConfig = {
  failed: {
    icon: FaCircleXmark,
    label: 'Failed',
    bgColor: 'bg-red-100',
    textColor: 'text-red-700',
    iconColor: 'text-red-600',
  },
  passed: {
    icon: FaCircleCheck,
    label: 'Passed',
    bgColor: 'bg-[#C3E6CD]',
    textColor: 'text-green-700',
    iconColor: 'text-[#108548]',
  },
  canceled: {
    icon: MdRemove,
    label: 'Canceled',
    bgColor: 'bg-gray-200',
    textColor: 'text-gray-700',
    iconColor: 'text-gray-600 rotate-45 bg-white rounded-full',
  },
  manual: {
    icon: FaGear,
    label: 'Manual',
    bgColor: 'bg-gray-200',
    textColor: 'text-gray-700',
    iconColor: 'text-[#737278] p-1 bg-white rounded-full',
  },
  created: {
    icon: FaCircle,
    label: 'Created',
    bgColor: 'bg-gray-200',
    textColor: 'text-gray-700',
    iconColor: 'text-[#737278] p-1 bg-white rounded-full',
  },
  pending: {
    icon: FaPauseCircle,
    label: 'Pending',
    bgColor: 'bg-[#F5D9A8]', //#F5D9A8
    textColor: 'text-[#B37A3B]',
    iconColor: 'text-[#AB6100]', //#AB6100
  },
  running: {
    icon: RiProgress5Fill,
    label: 'Running',
    bgColor: 'bg-[#CBE2F9]',
    textColor: 'text-[#0B5CAD]',
    iconColor: 'text-white rounded-full bg-blue-500',
  },
  skipped: {
    icon: FaAngleDoubleRight,
    label: 'Skipped',
    bgColor: 'bg-gray-200',
    textColor: 'text-gray-700',
    iconColor: 'text-gray-600 p-1 bg-white rounded-full',
  },
  warning: {
    icon: FaExclamationCircle,
    label: 'Warning',
    bgColor: 'bg-orange-100',
    textColor: 'text-yellow-700',
    iconColor: 'text-yellow-600',
  },
};

const sizeConfig = {
  sm: {
    chip: 'pl-1 pr-2 py-1 text-xs',
    icon: 'text-xs size-4',
    gap: 'gap-1',
  },
  md: {
    chip: 'pl-1 pr-2 py-1 text-sm',
    icon: 'text-sm size-5',
    gap: 'gap-1.5',
  },
};

export const GitlabChips: React.FC<GitlabChipsProps> = ({
  status,
  size = 'md',
  iconOnly = false,
  className = '',
}) => {
  const config = statusConfig[status];
  const sizes = sizeConfig[size];
  const IconComponent = config.icon;

  return (
    <span
      className={`
      inline-flex items-center rounded-full font-medium
      ${config.bgColor} ${config.textColor}
      ${iconOnly ? sizes.chip.replace(/p[xylr]-\d+/g, 'p-1') : sizes.chip}
      ${iconOnly ? '' : sizes.gap}
      ${className}
      `}
    >
      <IconComponent className={`${config.iconColor} ${sizes.icon}`} />
      {!iconOnly && <span>{config.label}</span>}
    </span>
  );
};

export default GitlabChips;
