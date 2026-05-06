import { ButtonHTMLAttributes, ReactNode } from 'react';
import './IconButton.css';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'primary' | 'danger';
}

export const IconButton = ({
  children,
  size = 'medium',
  variant = 'default',
  className = '',
  ...props
}: IconButtonProps) => {
  const classes = [
    'icon-button',
    `icon-button--${size}`,
    `icon-button--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};

