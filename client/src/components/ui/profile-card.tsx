import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Badge {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface ProfileCardProps {
  avatarUrl: string;
  name: string;
  title: string;
  handle: string;
  status: "Online" | "Offline" | "Away";
  badges: Badge[];
  className?: string;
  enableTilt?: boolean;
}

export function ProfileCard({
  avatarUrl,
  name,
  title, 
  handle,
  status,
  badges,
  className = "",
  enableTilt = true,
}: ProfileCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableTilt || !cardRef.current) return;
    
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const mouseX = e.clientX - centerX;
    const mouseY = e.clientY - centerY;

    const rotateXValue = (mouseY / (rect.height / 2)) * -10;
    const rotateYValue = (mouseX / (rect.width / 2)) * 10;

    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const statusColor = {
    Online: "bg-green-500",
    Away: "bg-yellow-500", 
    Offline: "bg-gray-500"
  }[status];

  return (
    <motion.div
      ref={cardRef}
      className={`relative w-80 h-96 rounded-2xl overflow-hidden cursor-pointer ${className}`}
      style={{
        perspective: "1000px",
        transformStyle: "preserve-3d"
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX,
        rotateY,
      }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30,
      }}
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-blue-600/20 to-cyan-400/20" />
      
      {/* Glass effect */}
      <div className="absolute inset-0 bg-white/10 backdrop-blur-md border border-white/20" />
      
      {/* Grain texture overlay */}
      <div className="absolute inset-0 opacity-30">
        <svg width="100%" height="100%">
          <filter id="noise">
            <feTurbulence baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/>
            <feColorMatrix type="saturate" values="0"/>
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" opacity="0.1"/>
        </svg>
      </div>

      {/* Content */}
      <div className="relative h-full p-6 flex flex-col">
        {/* Avatar section */}
        <div className="flex-1 flex items-center justify-center">
          <div className="relative">
            <img
              src={avatarUrl}
              alt={name}
              className="w-24 h-24 rounded-full border-4 border-white/30 shadow-xl"
            />
            <div className={`absolute -bottom-1 -right-1 w-6 h-6 ${statusColor} rounded-full border-2 border-white`} />
          </div>
        </div>

        {/* User info */}
        <div className="text-center space-y-1 mb-4">
          <h3 className="text-xl font-bold text-white">{name}</h3>
          <p className="text-white/70 text-sm">{title}</p>
          <p className="text-white/50 text-xs">@{handle}</p>
        </div>

        {/* Badges */}
        <div className="space-y-3">
          <h4 className="text-white/80 text-sm font-medium">Conquistas</h4>
          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => (
              <motion.div
                key={badge.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <span className="text-sm">{badge.icon}</span>
                <span className="text-xs text-white/80">{badge.name}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Contact button */}
        <motion.button
          className="mt-4 w-full py-2 px-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-lg text-white font-medium transition-all duration-200"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Contato
        </motion.button>
      </div>
    </motion.div>
  );
}