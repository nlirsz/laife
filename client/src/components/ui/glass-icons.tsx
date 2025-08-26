import React from "react";
import { motion } from "framer-motion";

interface GlassIconsItem {
  icon: React.ReactElement;
  color: string;
  label: string;
  customClass?: string;
  onClick?: () => void;
}

interface GlassIconsProps {
  items: GlassIconsItem[];
  className?: string;
}

export function GlassIcons({ items, className = "" }: GlassIconsProps) {
  return (
    <div className={`flex flex-wrap gap-4 ${className}`}>
      {items.map((item, index) => (
        <motion.div
          key={index}
          className={`relative group cursor-pointer ${item.customClass || ""}`}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          onClick={item.onClick}
        >
          {/* Glass container */}
          <div className="relative w-16 h-16 rounded-2xl overflow-hidden">
            {/* Background with color */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{ backgroundColor: item.color }}
            />
            
            {/* Glass effect */}
            <div className="absolute inset-0 bg-white/10 backdrop-blur-md border border-white/20" />
            
            {/* Gradient overlay */}
            <div 
              className="absolute inset-0 opacity-30"
              style={{ 
                background: `linear-gradient(135deg, ${item.color}40, ${item.color}10)`
              }}
            />
            
            {/* Icon */}
            <div className="absolute inset-0 flex items-center justify-center text-white text-xl">
              {React.cloneElement(item.icon, { 
                className: "w-6 h-6 drop-shadow-sm" 
              })}
            </div>

            {/* Shine effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>

          {/* Label */}
          <div className="mt-2 text-center">
            <span className="text-xs text-white/80 font-medium">{item.label}</span>
          </div>

          {/* Hover glow */}
          <div 
            className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-300 blur-md -z-10"
            style={{ 
              backgroundColor: item.color,
              transform: "scale(1.1)"
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}