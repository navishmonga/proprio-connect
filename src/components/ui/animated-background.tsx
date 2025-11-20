"use client";

import { useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

export function AnimatedOrbs({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {Array.from({ length: 3 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl opacity-20"
          style={{
            width: `${200 + i * 100}px`,
            height: `${200 + i * 100}px`,
            background: `radial-gradient(circle, hsl(var(--primary)/0.3), transparent 70%)`,
          }}
          animate={{
            x: [
              `${20 + i * 30}%`,
              `${60 + i * 20}%`,
              `${20 + i * 30}%`,
            ],
            y: [
              `${30 + i * 20}%`,
              `${70 + i * 10}%`,
              `${30 + i * 20}%`,
            ],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20 + i * 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 2,
          }}
        />
      ))}
    </div>
  );
}

export function FloatingParticles({ className }: { className?: string }) {
  const particles = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5,
    endX: Math.random() * 100,
    endY: Math.random() * 100,
  }));

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute h-1 w-1 rounded-full bg-primary/20"
          initial={{
            x: `${particle.initialX}%`,
            y: `${particle.initialY}%`,
            opacity: 0,
          }}
          animate={{
            y: `${particle.endY}%`,
            x: `${particle.endX}%`,
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

export function AnimatedGradient({ className }: { className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      x.set(e.clientX / window.innerWidth);
      y.set(e.clientY / window.innerHeight);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [x, y]);

  const background = useMotionTemplate`radial-gradient(circle at ${x}px ${y}px, hsl(var(--primary)/0.15), transparent 50%)`;

  return (
    <motion.div
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{ background }}
    />
  );
}

export function GridPattern({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)}>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, hsl(var(--primary)/0.03) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--primary)/0.03) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />
    </div>
  );
}

export function AnimatedBeams({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-px w-full"
          style={{
            background: `linear-gradient(90deg, transparent, hsl(var(--primary)/0.3), transparent)`,
            top: `${20 + i * 20}%`,
            left: "-100%",
          }}
          animate={{
            left: ["-100%", "100%"],
          }}
          transition={{
            duration: 8 + i * 2,
            repeat: Infinity,
            ease: "linear",
            delay: i * 1.5,
          }}
        />
      ))}
    </div>
  );
}

export function ShimmerEffect({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <motion.div
        className="absolute inset-0 -translate-x-full"
        style={{
          background: `linear-gradient(
            90deg,
            transparent,
            hsl(var(--primary)/0.1),
            transparent
          )`,
          width: "50%",
        }}
        animate={{
          x: ["0%", "300%"],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
}

