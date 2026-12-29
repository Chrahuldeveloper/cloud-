"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface GoldSparklesProps {
  className?: string;
  density?: number;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  alpha: number;
  phase: number;
  color: string;
}

const SPARKLE_COLORS = ["#FFD875", "#F5C542", "#FF9E44", "#FF6A1A"];

/**
 * Lightweight, GPU-friendly canvas particle layer emitting subtle
 * floating gold & ember sparkles. Respects `prefers-reduced-motion`.
 */
export function GoldSparkles({ className, density = 38 }: GoldSparklesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let particles: Particle[] = [];

    const createParticle = (initialY?: number): Particle => ({
      x: Math.random() * width,
      y: initialY ?? height + Math.random() * 40,
      radius: 0.7 + Math.random() * 1.9,
      speedY: 0.18 + Math.random() * 0.42,
      speedX: (Math.random() - 0.5) * 0.22,
      alpha: 0.2 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      color:
        SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)] ??
        "#F5C542",
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(
        14,
        Math.min(density, Math.round((width * height) / 19000))
      );
      particles = Array.from({ length: count }, () =>
        createParticle(Math.random() * height)
      );
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.7;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    let time = 0;
    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y -= p.speedY;
        p.x += p.speedX + Math.sin(time + p.phase) * 0.09;

        if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        const twinkle = 0.45 + 0.55 * Math.sin(time * 2.1 + p.phase);
        const alpha = p.alpha * twinkle;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.radius > 1.6 ? 10 : 5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        if (p.radius > 1.8 && twinkle > 0.78) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.6;
          ctx.globalAlpha = alpha * 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x - p.radius * 2.8, p.y);
          ctx.lineTo(p.x + p.radius * 2.8, p.y);
          ctx.moveTo(p.x, p.y - p.radius * 2.8);
          ctx.lineTo(p.x, p.y + p.radius * 2.8);
          ctx.stroke();
        }
        ctx.restore();
      }

      animationFrame = window.requestAnimationFrame(render);
    };

    resize();
    if (motionQuery.matches) {
      drawStatic();
    } else {
      render();
    }

    const observer = new ResizeObserver(() => {
      resize();
      if (motionQuery.matches) {
        drawStatic();
      }
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full",
        className
      )}
    />
  );
}
