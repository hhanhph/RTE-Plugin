import React from 'react';

interface IconProps {
  children?: any;
  className?: string;
}

export const Icon = ({ children, className }: IconProps) => {
  return <span className={`text-sm font-semibold leading-none select-none inline-block ${className || ''}`}>{children}</span>;
};
