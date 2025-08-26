import React, { useRef, useEffect } from "react";

interface LightRaysProps {
  raysOrigin?: "top-center" | "top-left" | "top-right" | "right" | "left" | "bottom-center";
  raysColor?: string;
  raysSpeed?: number;
  lightSpread?: number;
  rayLength?: number;
  fadeDistance?: number;
  saturation?: number;
  className?: string;
  children?: React.ReactNode;
}

export function LightRays({
  raysOrigin = "top-center",
  raysColor = "#ffffff",
  raysSpeed = 1,
  lightSpread = 0.5,
  rayLength = 3,
  fadeDistance = 1,
  saturation = 1,
  className = "",
  children,
}: LightRaysProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const getOriginPosition = () => {
      const w = canvas.width;
      const h = canvas.height;
      
      switch (raysOrigin) {
        case "top-left": return { x: 0, y: 0 };
        case "top-right": return { x: w, y: 0 };
        case "right": return { x: w, y: h / 2 };
        case "left": return { x: 0, y: h / 2 };
        case "bottom-center": return { x: w / 2, y: h };
        case "top-center":
        default: return { x: w / 2, y: 0 };
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const origin = getOriginPosition();
      const numRays = Math.max(20, Math.floor(canvas.width / 30));
      
      // Create gradient
      const gradient = ctx.createRadialGradient(
        origin.x, origin.y, 0,
        origin.x, origin.y, Math.max(canvas.width, canvas.height) * rayLength
      );
      
      const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        } : null;
      };
      
      const rgb = hexToRgb(raysColor) || { r: 255, g: 255, b: 255 };
      
      gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.3 * saturation})`);
      gradient.addColorStop(fadeDistance, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.1 * saturation})`);
      gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

      ctx.fillStyle = gradient;

      // Draw rays
      for (let i = 0; i < numRays; i++) {
        const angle = (i / numRays) * Math.PI * 2 * lightSpread;
        const rayOffset = Math.sin(time * raysSpeed + i) * 0.1;
        const finalAngle = angle + rayOffset;
        
        const rayWidth = 2 + Math.sin(time * raysSpeed * 2 + i) * 1;
        const rayDistance = Math.max(canvas.width, canvas.height) * rayLength;
        
        ctx.save();
        ctx.translate(origin.x, origin.y);
        ctx.rotate(finalAngle);
        
        ctx.beginPath();
        ctx.ellipse(0, 0, rayWidth, rayDistance, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      }

      time += 0.01;
      animationId = requestAnimationFrame(animate);
    };

    resize();
    animate();

    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, [raysOrigin, raysColor, raysSpeed, lightSpread, rayLength, fadeDistance, saturation]);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: -1 }}
      />
      {children}
    </div>
  );
}