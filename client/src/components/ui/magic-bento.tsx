import React, { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";

interface MagicBentoItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  icon?: React.ReactElement;
  className?: string;
  size?: "small" | "medium" | "large";
}

interface MagicBentoProps {
  items: MagicBentoItem[];
  textAutoHide?: boolean;
  enableStars?: boolean;
  enableSpotlight?: boolean;
  enableBorderGlow?: boolean;
  disableAnimations?: boolean;
  spotlightRadius?: number;
  particleCount?: number;
  enableTilt?: boolean;
  glowColor?: string;
  clickEffect?: boolean;
  enableMagnetism?: boolean;
  className?: string;
}

export function MagicBento({
  items,
  textAutoHide = true,
  enableStars = false,
  enableSpotlight = true,
  enableBorderGlow = true,
  disableAnimations = false,
  spotlightRadius = 500,
  particleCount = 0,
  enableTilt = false,
  glowColor = "132, 0, 255",
  clickEffect = true,
  enableMagnetism = true,
  className = "",
}: MagicBentoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (disableAnimations) return;

    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    };

    container.addEventListener("mousemove", handleMouseMove);
    return () => container.removeEventListener("mousemove", handleMouseMove);
  }, [disableAnimations]);

  const getSizeClasses = (size: MagicBentoItem["size"]) => {
    switch (size) {
      case "small": return "col-span-1 row-span-1 h-32";
      case "large": return "col-span-2 row-span-2 h-64";
      case "medium":
      default: return "col-span-1 row-span-1 h-48";
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 relative ${className}`}
    >
      {/* Spotlight effect */}
      {enableSpotlight && !disableAnimations && (
        <div
          className="absolute pointer-events-none z-0 rounded-full transition-opacity duration-900"
          style={{
            left: mousePosition.x - spotlightRadius / 2,
            top: mousePosition.y - spotlightRadius / 2,
            width: spotlightRadius,
            height: spotlightRadius,
            background: `radial-gradient(circle, rgba(${glowColor}, 0.03) 0%, transparent 70%)`,
          }}
        />
      )}

      {items.map((item, index) => (
        <BentoCard
          key={item.id}
          item={item}
          index={index}
          mousePosition={mousePosition}
          textAutoHide={textAutoHide}
          enableStars={enableStars}
          enableBorderGlow={enableBorderGlow}
          disableAnimations={disableAnimations}
          enableTilt={enableTilt}
          glowColor={glowColor}
          clickEffect={clickEffect}
          enableMagnetism={enableMagnetism}
          getSizeClasses={getSizeClasses}
        />
      ))}
    </div>
  );
}

interface BentoCardProps {
  item: MagicBentoItem;
  index: number;
  mousePosition: { x: number; y: number };
  textAutoHide: boolean;
  enableStars: boolean;
  enableBorderGlow: boolean;
  disableAnimations: boolean;
  enableTilt: boolean;
  glowColor: string;
  clickEffect: boolean;
  enableMagnetism: boolean;
  getSizeClasses: (size: MagicBentoItem["size"]) => string;
}

function BentoCard({
  item,
  index,
  mousePosition,
  textAutoHide,
  enableStars,
  enableBorderGlow,
  disableAnimations,
  enableTilt,
  glowColor,
  clickEffect,
  enableMagnetism,
  getSizeClasses,
}: BentoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (disableAnimations) return;

    const card = cardRef.current;
    if (!card) return;

    // Initial animation
    gsap.fromTo(card, 
      { opacity: 0, y: 20, scale: 0.9 },
      { 
        opacity: 1, 
        y: 0, 
        scale: 1, 
        duration: 0.6, 
        delay: index * 0.1,
        ease: "power3.out" 
      }
    );

    // Magnetism effect
    if (enableMagnetism) {
      const handleMouseMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;
        const distance = Math.sqrt(
          Math.pow(e.clientX - cardCenterX, 2) + Math.pow(e.clientY - cardCenterY, 2)
        );

        if (distance < 100) {
          const intensity = Math.max(0, 1 - distance / 100);
          const moveX = (e.clientX - cardCenterX) * intensity * 0.1;
          const moveY = (e.clientY - cardCenterY) * intensity * 0.1;
          
          gsap.to(card, {
            x: moveX,
            y: moveY,
            duration: 0.3,
            ease: "power2.out"
          });
        } else {
          gsap.to(card, {
            x: 0,
            y: 0,
            duration: 0.3,
            ease: "power2.out"
          });
        }
      };

      document.addEventListener("mousemove", handleMouseMove);
      return () => document.removeEventListener("mousemove", handleMouseMove);
    }
  }, [index, disableAnimations, enableMagnetism]);

  const handleClick = () => {
    if (!clickEffect || disableAnimations) return;
    
    gsap.to(cardRef.current, {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: "power2.out"
    });
  };

  return (
    <div
      ref={cardRef}
      className={`
        relative group cursor-pointer rounded-xl overflow-hidden
        bg-gradient-to-br from-gray-900/50 to-gray-800/30
        backdrop-blur-sm border border-white/10
        hover:border-white/20 transition-all duration-300
        ${getSizeClasses(item.size)}
        ${item.className || ""}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* Stars effect */}
      {enableStars && !disableAnimations && (
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full opacity-0 animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${4 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Border glow effect */}
      {enableBorderGlow && !disableAnimations && isHovered && (
        <div 
          className="absolute inset-0 rounded-xl opacity-20 blur-sm"
          style={{
            background: `linear-gradient(45deg, rgba(${glowColor}, 0.2), transparent)`,
          }}
        />
      )}

      {/* Content */}
      <div className="relative h-full p-4 flex flex-col justify-between z-10">
        <div className="space-y-2">
          {item.icon && (
            <div className="text-white/70 mb-2">
              {React.cloneElement(item.icon, { className: "w-5 h-5" })}
            </div>
          )}
          
          {item.subtitle && (
            <p className="text-xs text-white/50 uppercase tracking-wider font-medium">
              {item.subtitle}
            </p>
          )}
          
          <h3 className="text-lg font-bold text-white">
            {item.title}
          </h3>
        </div>

        <p 
          className={`text-sm text-white/70 transition-opacity duration-300 ${
            textAutoHide && isHovered ? "opacity-50" : "opacity-100"
          }`}
        >
          {item.description}
        </p>
      </div>

      {/* Hover gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
}