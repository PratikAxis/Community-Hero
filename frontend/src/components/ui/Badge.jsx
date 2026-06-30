import { cn } from "./Button";

export function Badge({ children, variant = "default", className, ...props }) {
  const variants = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-orange-100 text-orange-800",
    danger: "bg-red-100 text-red-800",
    primary: "bg-blue-100 text-blue-800",
    
    // Status mappings
    "Open": "bg-gray-100 text-gray-800",
    "Acknowledged": "bg-blue-100 text-blue-800",
    "In Progress": "bg-orange-100 text-orange-800",
    "Resolved": "bg-green-100 text-green-800",
    
    // Severity mappings
    "low": "bg-green-100 text-green-800",
    "medium": "bg-orange-100 text-orange-800",
    "high": "bg-red-100 text-red-800",
    "critical": "bg-red-600 text-white",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide",
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
