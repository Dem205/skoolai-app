export default function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}) {

    const baseStyles = 'px-5 py-2.5 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 disabled:opacity-50 disabled:pointer-events-none';
  
  // Design variants matching your warm aesthetic
  const variants = {
    primary: 'bg-[#0052CC] text-white w-50 max-w-md py-3.5 rounded-2xl font-medium hover:bg-[#0041a3] transition-colors shadow-sm',
    secondary: 'bg-[#E0E0E0] text-[#424242] w-50 max-w-md py-3.5 rounded-2xl font-medium hover:bg-[#d6d6d6] transition-colors shadow-sm',
  };
  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
    )
}