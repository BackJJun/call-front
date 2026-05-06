import { ReactNode } from 'react';
import './Badge.css';

interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'error' | 'warning';
  size?: 'small' | 'medium';
}

export const Badge = ({ children, variant = 'primary', size = 'medium' }: BadgeProps) => {
  const classes = ['badge', `badge--${variant}`, `badge--${size}`].join(' ');

  return <span className={classes}>{children}</span>;
};

