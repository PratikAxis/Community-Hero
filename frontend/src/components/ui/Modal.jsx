import { X } from "lucide-react";
import { useEffect } from "react";
import { cn } from "./Button";

export function Modal({ isOpen, onClose, title, children, className }) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div 
        className="absolute inset-0" 
        onClick={onClose}
      />
      <div className={cn("relative w-full max-w-[560px] bg-surface rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]", className)}>
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-bold text-textPrimary">{title}</h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-textSecondary hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
