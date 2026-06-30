import { cn } from "./Button";

export function Card({ className, children, ...props }) {
  return (
    <div className={cn("bg-surface rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-border p-6", className)} {...props}>
      {children}
    </div>
  );
}
