export function Card({ className = '', children, ...props }) {
  return (
    <div className={`neu-convex ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className = '', children }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}
