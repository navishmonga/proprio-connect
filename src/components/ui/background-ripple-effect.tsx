"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Box {
  id: number;
  x: number;
  y: number;
  size: number;
  intensity?: number;
}

export function BackgroundRippleEffect({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const createBoxes = () => {
      const containerWidth = container.offsetWidth || window.innerWidth;
      const containerHeight = container.offsetHeight || window.innerHeight;
      const boxSize = 100;
      const cols = Math.ceil(containerWidth / boxSize) + 1;
      const rows = Math.ceil(containerHeight / boxSize) + 1;
      const newBoxes: Box[] = [];

      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          newBoxes.push({
            id: i * cols + j,
            x: j * boxSize,
            y: i * boxSize,
            size: boxSize,
            intensity: 0,
          });
        }
      }

      setBoxes(newBoxes);
    };

    createBoxes();
    const handleResize = () => createBoxes();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setBoxes((prevBoxes) =>
      prevBoxes.map((box) => {
        const boxCenterX = box.x + box.size / 2;
        const boxCenterY = box.y + box.size / 2;
        const distance = Math.sqrt(
          Math.pow(boxCenterX - x, 2) + Math.pow(boxCenterY - y, 2)
        );
        const maxDistance = 200;
        const intensity = Math.max(0, Math.min(1, 1 - distance / maxDistance));

        return {
          ...box,
          intensity,
        };
      })
    );
  }, []);

  const handleMouseLeave = useCallback(() => {
    setBoxes((prevBoxes) =>
      prevBoxes.map((box) => ({
        ...box,
        intensity: 0,
      }))
    );
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn("absolute inset-0 overflow-hidden z-0", className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ pointerEvents: "auto" }}
    >
      {boxes.map((box) => (
        <motion.div
          key={box.id}
          className="absolute border-2"
          style={{
            left: box.x,
            top: box.y,
            width: box.size,
            height: box.size,
            zIndex: box.intensity ? 1 : 0,
          }}
          animate={{
            scale: box.intensity ? 1 + box.intensity * 0.2 : 1,
            borderColor: box.intensity
              ? `hsl(var(--primary) / ${0.2 + box.intensity * 0.6})`
              : "hsl(var(--primary) / 0.08)",
            backgroundColor: box.intensity
              ? `hsl(var(--primary) / ${box.intensity * 0.1})`
              : "transparent",
            boxShadow: box.intensity
              ? `0 0 ${box.intensity * 20}px hsl(var(--primary) / ${box.intensity * 0.3})`
              : "none",
          }}
          transition={{
            duration: 0.3,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

