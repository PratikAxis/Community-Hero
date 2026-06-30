import { forwardRef } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const Button = forwardRef(({ className, variant = "primary", size = "default", ...props }, ref) => {
  const variants = {
    primary: "bg-accent text-white hover:bg-blue-700",
    secondary: "bg-surface border border-border text-textPrimary hover:bg-gray-50",
    outline: "border border-accent text-accent hover:bg-accent hover:text-white",
    ghost: "bg-transparent text-textSecondary hover:text-textPrimary hover:bg-gray-100",
    danger: "bg-danger text-white hover:bg-red-700",
  };
  
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-8 px-3 text-sm",
    lg: "h-12 px-8 text-lg",
    icon: "h-10 w-10 flex items-center justify-center p-0",
  };

  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
});

Button.displayName = "Button";

export { Button, cn };
