import React, { useRef, useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

interface DockItemData {
  icon: React.ReactElement;
  label: string;
  onClick: () => void;
  className?: string;
  active?: boolean;
}

interface DockProps {
  items: DockItemData[];
  className?: string;
  distance?: number;
  panelHeight?: number;
  baseItemSize?: number;
  dockHeight?: number;
  magnification?: number;
}

export function Dock({
  items,
  className = "",
  distance = 200,
  panelHeight = 68,
  baseItemSize = 50,
  dockHeight = 256,
  magnification = 70,
}: DockProps) {
  const [mousePosition, setMousePosition] = useState<number | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dockRef.current) return;
    
    const rect = dockRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setMousePosition(x);
  };

  const handleMouseLeave = () => {
    setMousePosition(null);
  };

  return (
    <div className={`relative ${className}`} style={{ height: dockHeight }}>
      <div
        ref={dockRef}
        className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex items-end gap-3 px-4 py-3 rounded-2xl bg-black/30 backdrop-blur-md border border-white/20"
        style={{ height: panelHeight }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {items.map((item, index) => (
          <DockItem
            key={index}
            item={item}
            index={index}
            mousePosition={mousePosition}
            baseItemSize={baseItemSize}
            magnification={magnification}
            distance={distance}
            itemsLength={items.length}
          />
        ))}
      </div>
    </div>
  );
}

interface DockItemProps {
  item: DockItemData;
  index: number;
  mousePosition: number | null;
  baseItemSize: number;
  magnification: number;
  distance: number;
  itemsLength: number;
}

function DockItem({
  item,
  index,
  mousePosition,
  baseItemSize,
  magnification,
  distance,
  itemsLength,
}: DockItemProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  
  // Calculate item position
  const itemPosition = (index + 0.5) * (baseItemSize + 8); // 8px gap
  
  // Calculate distance from mouse to item
  const distanceFromMouse = mousePosition !== null 
    ? Math.abs(mousePosition - itemPosition)
    : distance;

  // Calculate scale based on distance
  const scale = distanceFromMouse < distance
    ? 1 + ((distance - distanceFromMouse) / distance) * ((magnification - baseItemSize) / baseItemSize)
    : 1;

  return (
    <motion.div
      ref={itemRef}
      className={`relative group cursor-pointer ${item.className || ""}`}
      onClick={item.onClick}
      animate={{
        scale,
      }}
      transition={{
        type: "spring",
        mass: 0.1,
        stiffness: 150,
        damping: 12,
      }}
      whileTap={{ scale: scale * 0.9 }}
    >
      {/* Item container */}
      <div
        className={`
          flex items-center justify-center rounded-xl
          transition-all duration-200
          ${item.active 
            ? "bg-white/20 border border-white/30" 
            : "bg-white/10 border border-white/20 hover:bg-white/20"
          }
        `}
        style={{
          width: baseItemSize,
          height: baseItemSize,
        }}
      >
        {React.cloneElement(item.icon, {
          className: "w-6 h-6 text-white",
        })}
      </div>

      {/* Active indicator */}
      {item.active && (
        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-white rounded-full" />
      )}

      {/* Tooltip */}
      <motion.div
        className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 px-3 py-2 bg-black/90 backdrop-blur-sm text-white text-sm font-medium rounded-lg opacity-0 pointer-events-none whitespace-nowrap border border-white/10"
        animate={{
          opacity: scale > 1.1 ? 1 : 0,
          y: scale > 1.1 ? 0 : 8,
        }}
        transition={{ duration: 0.15 }}
      >
        {item.label}
      </motion.div>

      {/* Reflection effect */}
      <div 
        className="absolute top-full left-0 right-0 opacity-30 transform scale-y-[-1]"
        style={{
          height: baseItemSize / 2,
          background: `linear-gradient(to bottom, rgba(255,255,255,0.1), transparent)`,
          maskImage: `linear-gradient(to bottom, black, transparent)`,
          WebkitMaskImage: `linear-gradient(to bottom, black, transparent)`,
        }}
      />
    </motion.div>
  );
}