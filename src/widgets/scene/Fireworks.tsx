import { useEffect, useRef } from "react";
import { engine } from "@/shared/api/audio";
import { pick, useReducedMotion } from "@/shared/lib";

const HUES = [46, 350, 150, 200, 275, 320];
interface Rocket {
  x: number;
  y: number;
  vy: number;
  target: number;
  hue: number;
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  hue: number;
  r: number;
}

export function Fireworks({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active || reduced) return;
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let w = 0,
      h = 0;
    let rockets: Rocket[] = [];
    let parts: Particle[] = [];
    let raf = 0,
      last = performance.now(),
      spawn = 0.3,
      lastPop = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      spawn -= dt;
      if (spawn <= 0 && parts.length < 520) {
        rockets.push({
          x: w * (0.12 + Math.random() * 0.76),
          y: h + 10,
          vy: -(340 + Math.random() * 180),
          target: h * (0.14 + Math.random() * 0.3),
          hue: pick(HUES),
        });
        spawn = 0.55 + Math.random() * 0.6;
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      rockets = rockets.filter((rk) => {
        rk.y += rk.vy * dt;
        ctx.fillStyle = `hsla(${rk.hue},100%,75%,.9)`;
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, 2.2, 0, 7);
        ctx.fill();
        ctx.fillStyle = `hsla(${rk.hue},100%,65%,.28)`;
        ctx.beginPath();
        ctx.arc(rk.x, rk.y + 12, 1.6, 0, 7);
        ctx.fill();
        if (rk.y <= rk.target) {
          const count = 46 + Math.floor(Math.random() * 26);
          for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 60 + Math.random() * 190;
            parts.push({
              x: rk.x,
              y: rk.y,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              age: 0,
              life: 1.1 + Math.random() * 0.7,
              hue: rk.hue + (Math.random() * 24 - 12),
              r: 1.2 + Math.random() * 1.6,
            });
          }
          if (now - lastPop > 220) {
            engine.pop();
            lastPop = now;
          }
          return false;
        }
        return true;
      });

      const damp = Math.exp(-1.5 * dt);
      parts = parts.filter((p) => {
        p.age += dt;
        if (p.age >= p.life) return false;
        p.vx *= damp;
        p.vy = p.vy * damp + 90 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha =
          (1 - p.age / p.life) * (0.72 + 0.28 * Math.sin(p.age * 28));
        ctx.fillStyle = `hsla(${p.hue},100%,${62 + 8 * Math.sin(p.age * 20)}%,${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fill();
        return true;
      });
    };

    resize();
    last = performance.now();
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      rockets = [];
      parts = [];
    };
  }, [active, reduced]);

  return <canvas ref={ref} className="scene-fireworks" aria-hidden />;
}
