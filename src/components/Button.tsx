import React from 'react';

interface ButtonProps {
  active?: boolean;
  onPointerDown?: (event: any) => void;
  onClick?: (event: any) => void;
  children?: any;
  className?: string;
  [key: string]: any;
}

export const Button = ({ active = false, onPointerDown, onClick, children, className = '', ...props }: ButtonProps) => {
  const baseClasses = "inline-flex items-center justify-center p-2 mx-0.5 rounded cursor-pointer min-w-[32px] min-h-[32px]";
  const activeClasses = active 
    ? 'bg-blue-100 hover:bg-blue-200 [&>svg]:!text-blue-600 [&>svg]:!fill-blue-600' 
    : '[&>svg]:!text-gray-700 [&>svg]:!fill-gray-700';
  const combinedClassName = `${baseClasses} ${activeClasses} ${className}`.trim();
  
  return (
    <button
      className={combinedClassName}
      onPointerDown={onPointerDown}
      onClick={onClick}
      {...props}
      style={{
        WebkitAppearance: 'none',
        backgroundColor: 'transparent',
        border: 'none',
      }}
    >
      {children}
    </button>
  );
};
