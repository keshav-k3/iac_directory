import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

const variantClasses = {
  default: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
  primary: 'bg-primary-100 text-primary-800 hover:bg-primary-200',
  secondary: 'bg-purple-100 text-purple-800 hover:bg-purple-200',
  success: 'bg-green-100 text-green-800 hover:bg-green-200',
  warning: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  danger: 'bg-red-100 text-red-800 hover:bg-red-200',
  info: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-0.5 text-sm',
  lg: 'px-3 py-1 text-base',
};

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className,
  style,
  onClick,
}: BadgeProps) {
  const Component = onClick ? 'button' : 'span';

  return (
    <Component
      className={cn(
        'inline-flex items-center font-medium rounded-full transition-colors',
        variantClasses[variant],
        sizeClasses[size],
        onClick && 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500',
        className
      )}
      style={style}
      onClick={onClick}
    >
      {children}
    </Component>
  );
}

// Dot Badge for status indicators
interface DotBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

const dotVariantClasses = {
  default: 'bg-gray-400',
  primary: 'bg-primary-500',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
};

export function DotBadge({ children, variant = 'default', className }: DotBadgeProps) {
  return (
    <span className={cn('inline-flex items-center text-sm text-gray-700', className)}>
      <span
        className={cn(
          'w-2 h-2 rounded-full mr-2',
          dotVariantClasses[variant]
        )}
      />
      {children}
    </span>
  );
}

// Number Badge for counts
interface NumberBadgeProps {
  count: number;
  max?: number;
  variant?: 'default' | 'primary' | 'danger';
  className?: string;
}

const numberVariantClasses = {
  default: 'bg-gray-500',
  primary: 'bg-primary-500',
  danger: 'bg-red-500',
};

export function NumberBadge({ 
  count, 
  max = 99, 
  variant = 'primary', 
  className 
}: NumberBadgeProps) {
  const displayCount = count > max ? `${max}+` : count.toString();

  if (count === 0) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white rounded-full',
        numberVariantClasses[variant],
        className
      )}
    >
      {displayCount}
    </span>
  );
}