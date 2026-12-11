"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSiteTheme } from '../../lib/site-theme';

type ConstellationGridProps = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  density?: number;
  global?: boolean;
};

type Point = { x: number; y: number; phase: number };

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/** Pointer-responsive constellation mesh for the HOF hero background. */
export default function ConstellationGrid({
  children,
  className = "",
  style,
  density = 64,
  global = false,
}: ConstellationGridProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useSiteTheme();

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!host || !canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -1000, y: -1000 };
    let points: Point[] = [];
    let columns = 0;
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let active = false;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = Math.max(density, width < 600 ? 76 : density);
      columns = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      points = [];
      for (let x = 0; x < columns; x += 1) {
        for (let y = 0; y < rows; y += 1) {
          points.push({
            x: x * spacing,
            y: y * spacing,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
      if (reducedMotion.matches) draw(0, true);
    };

    const draw = (dt: number, staticFrame = false) => {
      context.clearRect(0, 0, width, height);
      const spacing = Math.max(density, width < 600 ? 76 : density);
      const radius = width < 600 ? 130 : 190;
      const positions = points.map((point) => {
        point.phase += dt * 1.8;
        const dx = point.x - pointer.x;
        const dy = point.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const push = distance < radius && distance > 0
          ? (1 - distance / radius) * 20
          : 0;
        const angle = Math.atan2(dy, dx);
        const float = staticFrame ? 0 : Math.sin(point.phase) * 1.2;
        return {
          x: point.x + Math.cos(angle) * push,
          y: point.y + Math.sin(angle) * push + float,
          near: distance < radius,
          pulse: 0.2 + (Math.sin(point.phase) + 1) * 0.12,
        };
      });

      context.lineWidth = 0.8;
      for (let i = 0; i < positions.length; i += 1) {
        const p = positions[i];
        const col = i % columns;
        const neighbors = [col < columns - 1 ? i + 1 : -1, i + columns];
        if (col < columns - 1) neighbors.push(i + columns + 1);
        for (const nextIndex of neighbors) {
          const q = positions[nextIndex];
          if (!q) continue;
          const distance = Math.hypot(p.x - q.x, p.y - q.y);
          if (distance < spacing * 1.5) {
            const alpha = (1 - distance / (spacing * 1.5)) * 0.17;
            context.strokeStyle = `rgba(0, 128, 128, ${alpha})`;
            context.beginPath();
            context.moveTo(p.x, p.y);
            context.lineTo(q.x, q.y);
            context.stroke();
          }
        }
      }

      for (const p of positions) {
        context.fillStyle = p.near
          ? `rgba(0, 128, 128, ${Math.min(0.8, p.pulse + 0.2)})`
          : `rgba(${theme === 'dark' ? '255, 255, 255' : '19, 21, 22'}, ${p.pulse})`;
        context.beginPath();
        context.arc(p.x, p.y, p.near ? 2.2 : 1.2, 0, Math.PI * 2);
        context.fill();
      }
    };

    const tick = (now: number) => {
      if (!visible || document.hidden) {
        active = false;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      draw(dt);
      frame = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (active || !visible || document.hidden || reducedMotion.matches) return;
      active = true;
      last = performance.now();
      frame = window.requestAnimationFrame(tick);
    };
    const handlePointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (reducedMotion.matches) draw(0, true);
    };
    const leave = () => {
      pointer.x = -1000;
      pointer.y = -1000;
      if (global && reducedMotion.matches) draw(0, true);
      else wake();
    };
    const motionPreferenceChanged = () => {
      if (reducedMotion.matches) {
        active = false;
        window.cancelAnimationFrame(frame);
        draw(0, true);
      } else {
        wake();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        active = false;
        window.cancelAnimationFrame(frame);
      }
    });
    const resizeObserver = new ResizeObserver(resize);

    observer.observe(host);
    resizeObserver.observe(host);
    if (global) {
      window.addEventListener("pointermove", handlePointer, { passive: true });
      window.addEventListener("blur", leave);
      reducedMotion.addEventListener("change", motionPreferenceChanged);
    } else {
      host.addEventListener("pointermove", handlePointer, { passive: true });
      host.addEventListener("pointerleave", leave, { passive: true });
    }
    document.addEventListener("visibilitychange", wake);
    resize();

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointer);
      window.removeEventListener("blur", leave);
      reducedMotion.removeEventListener("change", motionPreferenceChanged);
      host.removeEventListener("pointermove", handlePointer);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [density, global, theme]);

  const canvasLayer = (
    <div ref={hostRef} className={`constellation-grid ${className}`} style={style}>
      <canvas ref={canvasRef} className="constellation-canvas" aria-hidden="true" />
      {children ? <div className="constellation-content">{children}</div> : null}
    </div>
  );
  return global ? createPortal(canvasLayer, document.body) : canvasLayer;
}
