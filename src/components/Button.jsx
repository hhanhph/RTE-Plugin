import React from 'react';

export const Button = ({ active, onPointerDown, onClick, children, className = '', ...props }) => {
  const baseClasses = "inline-flex items-center justify-center p-2 mx-0.5 rounded cursor-pointer min-w-[32px] min-h-[32px]";
  const activeClasses = active ? 'bg-gray-200' : 'bg-white hover:bg-gray-100';
  const combinedClassName = `${baseClasses} ${activeClasses} active:bg-gray-200 ${className}`.trim();
  
  return (
    <button
      className={combinedClassName}
      onPointerDown={onPointerDown}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

