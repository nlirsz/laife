import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface MasonryItem {
  id: string;
  img: string;
  url?: string;
  height: number;
}

interface MasonryProps {
  items: MasonryItem[];
  ease?: string;
  duration?: number;
  stagger?: number;
  animateFrom?: "top" | "bottom" | "left" | "right" | "center" | "random";
  scaleOnHover?: boolean;
  hoverScale?: number;
  blurToFocus?: boolean;
  colorShiftOnHover?: boolean;
  className?: string;
}

export function Masonry({
  items,
  ease = "power3.out",
  duration = 0.6,
  stagger = 0.05,
  animateFrom = "bottom",
  scaleOnHover = true,
  hoverScale = 0.95,
  blurToFocus = true,
  colorShiftOnHover = false,
  className = "",
}: MasonryProps) {
  const masonryRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!masonryRef.current || items.length === 0) return;

    const elements = itemsRef.current.filter(Boolean);
    
    // Set initial state
    gsap.set(elements, {
      opacity: 0,
      filter: blurToFocus ? "blur(10px)" : "blur(0px)",
      scale: 0.8,
      ...(animateFrom === "top" && { y: -50 }),
      ...(animateFrom === "bottom" && { y: 50 }),
      ...(animateFrom === "left" && { x: -50 }),
      ...(animateFrom === "right" && { x: 50 }),
      ...(animateFrom === "center" && { scale: 0 }),
    });

    // Animate in
    gsap.to(elements, {
      opacity: 1,
      filter: "blur(0px)",
      scale: 1,
      x: 0,
      y: 0,
      duration,
      ease,
      stagger: animateFrom === "random" ? { amount: stagger * elements.length, from: "random" } : stagger,
    });

    // Add hover effects
    elements.forEach((element) => {
      if (!element) return;

      const handleMouseEnter = () => {
        gsap.to(element, {
          scale: scaleOnHover ? hoverScale : 1,
          duration: 0.3,
          ease: "power2.out",
        });

        if (colorShiftOnHover) {
          gsap.to(element.querySelector(".color-overlay"), {
            opacity: 0.3,
            duration: 0.3,
          });
        }
      };

      const handleMouseLeave = () => {
        gsap.to(element, {
          scale: 1,
          duration: 0.3,
          ease: "power2.out",
        });

        if (colorShiftOnHover) {
          gsap.to(element.querySelector(".color-overlay"), {
            opacity: 0,
            duration: 0.3,
          });
        }
      };

      element.addEventListener("mouseenter", handleMouseEnter);
      element.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        element.removeEventListener("mouseenter", handleMouseEnter);
        element.removeEventListener("mouseleave", handleMouseLeave);
      };
    });
  }, [items, ease, duration, stagger, animateFrom, scaleOnHover, hoverScale, blurToFocus, colorShiftOnHover]);

  return (
    <div 
      ref={masonryRef}
      className={`columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4 ${className}`}
    >
      {items.map((item, index) => (
        <div
          key={item.id}
          ref={(el) => (itemsRef.current[index] = el)}
          className="relative break-inside-avoid mb-4 rounded-lg overflow-hidden cursor-pointer group"
          style={{ height: `${item.height}px` }}
          onClick={() => item.url && window.open(item.url, "_blank")}
        >
          <img
            src={item.img}
            alt=""
            className="w-full h-full object-cover transition-transform duration-300"
            loading="lazy"
          />
          
          {/* Color overlay for hover effect */}
          {colorShiftOnHover && (
            <div className="color-overlay absolute inset-0 bg-gradient-to-br from-purple-500/20 to-blue-500/20 opacity-0 transition-opacity duration-300" />
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
        </div>
      ))}
    </div>
  );
}