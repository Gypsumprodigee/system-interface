import React, { ReactNode } from 'react';

interface SystemButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'danger' | 'ghost';
  className?: string;
}

export const SystemButton = React.memo<SystemButtonProps>(({
  children,
  variant = 'primary',
  className = '',
  disabled = false,
  ...props
}) => {
  const baseStyles = "relative font-bold uppercase tracking-wider py-3 px-6 rounded transition-all duration-200 clip-path-slant disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center";
  
  const variants = {
    primary: "bg-system-blue/10 text-system-blue border border-system-blue hover:bg-system-blue/20 hover:shadow-[0_0_10px_rgba(0,240,255,0.4)]",
    danger: "bg-system-danger/10 text-system-danger border border-system-danger hover:bg-system-danger/20 hover:shadow-[0_0_10px_rgba(255,42,42,0.4)]",
    ghost: "bg-transparent text-gray-400 border border-transparent hover:text-white hover:border-gray-600"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
});