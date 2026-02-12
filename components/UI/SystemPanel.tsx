import React, { ReactNode } from 'react';

interface SystemPanelProps {
  children: ReactNode;
  title?: string;
  className?: string;
  variant?: 'default' | 'danger' | 'success';
  onClick?: () => void;
  transparent?: boolean;
}

export const SystemPanel = React.memo<SystemPanelProps>(({ 
  children, 
  title, 
  className = '', 
  variant = 'default',
  onClick,
  transparent = false
}) => {
  const getBorderColor = () => {
    switch (variant) {
      case 'danger': return 'border-system-danger/60 shadow-[0_0_15px_rgba(255,42,42,0.2)]';
      case 'success': return 'border-system-success/60 shadow-[0_0_15px_rgba(42,255,95,0.2)]';
      default: return 'border-system-blue/40 shadow-[0_0_15px_rgba(0,240,255,0.1)]';
    }
  };

  const getHeaderColor = () => {
    switch (variant) {
      case 'danger': return 'text-system-danger border-system-danger/30';
      case 'success': return 'text-system-success border-system-success/30';
      default: return 'text-system-blue border-system-blue/30';
    }
  };

  return (
    <div 
      className={`relative rounded-lg transition-all duration-300 flex flex-col ${className}
        ${transparent ? '' : `bg-system-panel backdrop-blur-md border ${getBorderColor()} p-1`}
      `}
      onClick={onClick}
    >
      {/* Corner accents */}
      {!transparent && (
        <>
          <div className={`absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 ${variant === 'danger' ? 'border-system-danger' : 'border-system-blue'}`} />
          <div className={`absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 ${variant === 'danger' ? 'border-system-danger' : 'border-system-blue'}`} />
          <div className={`absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 ${variant === 'danger' ? 'border-system-danger' : 'border-system-blue'}`} />
          <div className={`absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 ${variant === 'danger' ? 'border-system-danger' : 'border-system-blue'}`} />
        </>
      )}

      {/* Content Wrapper */}
      <div className={`w-full rounded flex flex-col flex-grow ${transparent ? '' : 'bg-black/40'}`}>
        {title && !transparent && (
          <div className={`px-3 py-1.5 border-b ${getHeaderColor()} font-bold tracking-widest uppercase text-sm flex items-center justify-between`}>
            <span>{title}</span>
            <div className="flex gap-1">
              <div className={`w-1 h-1 rounded-full ${variant === 'danger' ? 'bg-system-danger' : 'bg-system-blue'} animate-pulse`} />
              <div className={`w-1 h-1 rounded-full ${variant === 'danger' ? 'bg-system-danger' : 'bg-system-blue'} opacity-50`} />
              <div className={`w-1 h-1 rounded-full ${variant === 'danger' ? 'bg-system-danger' : 'bg-system-blue'} opacity-25`} />
            </div>
          </div>
        )}
        <div className={`flex-grow ${transparent ? 'p-0' : 'p-3'}`}>
          {children}
        </div>
      </div>
    </div>
  );
});