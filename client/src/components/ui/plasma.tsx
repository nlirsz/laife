
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [1, 0.5, 0.2];
  return [
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255,
  ];
};

const vertex = `#version 300 es
precision highp float;
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform vec3 uCustomColor;
uniform float uUseCustomColor;
uniform float uSpeed;
uniform float uDirection;
uniform float uScale;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uMouseInteractive;
out vec4 fragColor;

void mainImage(out vec4 o, vec2 C) {
  vec2 center = iResolution.xy * 0.5;
  C = (C - center) / uScale + center;
  
  vec2 mouseOffset = (uMouse - center) * 0.0002;
  C += mouseOffset * length(C - center) * step(0.5, uMouseInteractive);
  
  float i, d, z, T = iTime * uSpeed * uDirection;
  vec3 O, p, S;

  for (vec2 r = iResolution.xy, Q; ++i < 60.; O += o.w/d*o.xyz) {
    p = z*normalize(vec3(C-.5*r,r.y)); 
    p.z -= 4.; 
    S = p;
    d = p.y-T;
    
    p.x += .4*(1.+p.y)*sin(d + p.x*0.1)*cos(.34*d + p.x*0.05); 
    Q = p.xz *= mat2(cos(p.y+vec4(0,11,33,0)-T)); 
    z+= d = abs(sqrt(length(Q*Q)) - .25*(5.+S.y))/3.+8e-4; 
    o = 1.+sin(S.y+p.z*.5+S.z-length(S-p)+vec4(2,1,0,8));
  }
  
  o.xyz = tanh(O/1e4);
}

bool finite1(float x){ return !(isnan(x) || isinf(x)); }
vec3 sanitize(vec3 c){
  return vec3(
    finite1(c.r) ? c.r : 0.0,
    finite1(c.g) ? c.g : 0.0,
    finite1(c.b) ? c.b : 0.0
  );
}

void main() {
  vec4 o = vec4(0.0);
  mainImage(o, gl_FragCoord.xy);
  vec3 rgb = sanitize(o.rgb);
  
  float intensity = (rgb.r + rgb.g + rgb.b) / 3.0;
  vec3 customColor = intensity * uCustomColor;
  vec3 finalColor = mix(rgb, customColor, step(0.5, uUseCustomColor));
  
  float alpha = length(rgb) * uOpacity;
  fragColor = vec4(finalColor, alpha);
}`;

interface PlasmaProps {
  color?: string;
  speed?: number;
  direction?: "forward" | "backward";
  scale?: number;
  opacity?: number;
  mouseInteractive?: boolean;
}

export const Plasma: React.FC<PlasmaProps> = ({
  color = "#ff6b35",
  speed = 0.6,
  direction = "forward",
  scale = 1.1,
  opacity = 0.8,
  mouseInteractive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const programRef = useRef<Program | null>(null);
  const meshRef = useRef<Mesh | null>(null);
  const startTimeRef = useRef(Date.now());
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      const renderer = new Renderer({
        canvas: canvasRef.current,
        width: canvasRef.current.offsetWidth,
        height: canvasRef.current.offsetHeight,
        alpha: true,
      });

      rendererRef.current = renderer;
      const gl = renderer.gl;

      const geometry = new Triangle(gl);
      const program = new Program(gl, {
        vertex,
        fragment,
        uniforms: {
          iTime: { value: 0 },
          iResolution: { value: [gl.canvas.width, gl.canvas.height] },
          uCustomColor: { value: hexToRgb(color) },
          uUseCustomColor: { value: 1.0 },
          uSpeed: { value: speed },
          uDirection: { value: direction === "forward" ? 1.0 : -1.0 },
          uScale: { value: scale },
          uOpacity: { value: opacity },
          uMouse: { value: [0, 0] },
          uMouseInteractive: { value: mouseInteractive ? 1.0 : 0.0 },
        },
      });

      programRef.current = program;
      const mesh = new Mesh(gl, { geometry, program });
      meshRef.current = mesh;

      const handleResize = () => {
        if (!canvasRef.current || !renderer) return;
        const { offsetWidth, offsetHeight } = canvasRef.current;
        renderer.setSize(offsetWidth, offsetHeight);
        program.uniforms.iResolution.value = [offsetWidth, offsetHeight];
      };

      const handleMouseMove = (e: MouseEvent) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        mouseRef.current = {
          x: e.clientX - rect.left,
          y: rect.height - (e.clientY - rect.top),
        };
      };

      window.addEventListener("resize", handleResize);
      if (mouseInteractive) {
        canvasRef.current.addEventListener("mousemove", handleMouseMove);
      }

      const animate = () => {
        const currentTime = (Date.now() - startTimeRef.current) / 1000;
        program.uniforms.iTime.value = currentTime;
        program.uniforms.uMouse.value = [mouseRef.current.x, mouseRef.current.y];

        renderer.render({ scene: mesh });
        requestAnimationFrame(animate);
      };

      animate();

      return () => {
        window.removeEventListener("resize", handleResize);
        if (canvasRef.current) {
          canvasRef.current.removeEventListener("mousemove", handleMouseMove);
        }
      };
    } catch (error) {
      console.error("Error initializing Plasma:", error);
    }
  }, [color, speed, direction, scale, opacity, mouseInteractive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ width: "100%", height: "100%" }}
    />
  );
};

export default Plasma;
