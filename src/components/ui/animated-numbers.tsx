"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useMotionValueEvent } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  duration?: number;
  decimals?: number;
}

export function AnimatedNumber({ 
  value, 
  suffix = "", 
  duration = 2,
  decimals = 0 
}: AnimatedNumberProps) {
  const [mounted, setMounted] = useState(false);
  const [display, setDisplay] = useState("0");
  const spring = useSpring(0, { duration: duration * 1000 });

  useMotionValueEvent(spring, "change", (latest) => {
    setDisplay(latest.toFixed(decimals));
  });

  useEffect(() => {
    setMounted(true);
    spring.set(value);
  }, [value, spring]);

  if (!mounted) {
    return <span>{value.toFixed(decimals)}{suffix}</span>;
  }

  return (
    <motion.span>
      {display}
      {suffix}
    </motion.span>
  );
}

interface AnimatedCounterProps {
  end: number;
  suffix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}

export function AnimatedCounter({ 
  end, 
  suffix = "", 
  duration = 2,
  decimals = 0,
  className = ""
}: AnimatedCounterProps) {
  const [mounted, setMounted] = useState(false);
  const [display, setDisplay] = useState("0");
  const spring = useSpring(0, { duration: duration * 1000 });

  useMotionValueEvent(spring, "change", (latest) => {
    setDisplay(latest.toFixed(decimals));
  });

  useEffect(() => {
    setMounted(true);
    spring.set(end);
  }, [end, spring]);

  if (!mounted) {
    return <span className={className}>{end.toFixed(decimals)}{suffix}</span>;
  }

  return (
    <motion.span className={className}>
      {display}
      {suffix}
    </motion.span>
  );
}

