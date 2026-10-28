const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-3',
  lg: 'w-12 h-12 border-4',
  xl: 'w-16 h-16 border-4',
};

export const Spinner = ({
  size = 'md',
  color = 'text-amber-500',
  className = '',
}) => {
  return (
    <div
      className={`
        inline-block animate-spin rounded-full 
        border-solid border-current border-r-transparent 
        align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]
        ${sizeClasses[size] || sizeClasses.md}
        ${color}
        ${className}
      `}
      role="status"
      aria-label="loading"
    >
    </div>
  );
};