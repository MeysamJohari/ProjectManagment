const VARIANTS = {
  primary: 'btn btn-primary',
  secondary: 'btn btn-outline',
  ghost: 'btn btn-ghost',
  danger: 'btn btn-danger',
  dashed: 'btn btn-dashed',
};

const SIZES = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const base = 'focus-ring disabled:cursor-not-allowed select-none';
  return (
    <button
      type="button"
      className={`${base} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
