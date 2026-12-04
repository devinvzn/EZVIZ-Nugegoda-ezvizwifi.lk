import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const EASE_CINEMATIC: [number, number, number, number] = [
  0.16, 1, 0.3, 1,
];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_GENTLE = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

export const VIEWPORT_REVEAL = {
  once: true,
  amount: 'some' as const,
};

/**
 * Continuous top scroll-progress hairline driven by page scroll position.
 */
export function ScrollProgressBar({
  darkSurface = false,
}: {
  darkSurface?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-testid="scroll-progress-bar"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] ${
        darkSurface
          ? 'bg-gradient-to-r from-[#38BDF8] via-[#60A5FA] to-[#93C5FD]'
          : 'bg-gradient-to-r from-[#0F52BA] via-[#2563EB] to-[#38BDF8]'
      }`}
    />
  );
}

/**
 * Smooth scroll-triggered reveal wrapper using GPU transform + opacity only.
 */
interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  delay?: number;
  duration?: number;
  scale?: number;
}

export function ScrollReveal({
  children,
  className = '',
  direction = 'up',
  distance = 22,
  delay = 0,
  duration = 0.58,
  scale = 1,
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (inView) {
      setRevealed(true);
      return;
    }
    const checkPosition = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80 && rect.bottom > -80) {
        setRevealed(true);
      }
    };
    checkPosition();
    window.addEventListener('scroll', checkPosition, { passive: true });
    return () => window.removeEventListener('scroll', checkPosition);
  }, [inView]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = {
    up: { x: 0, y: distance },
    down: { x: 0, y: -distance },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 },
    none: { x: 0, y: 0 },
  }[direction];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: offset.x, y: offset.y, scale }}
      animate={
        revealed
          ? { opacity: 1, x: 0, y: 0, scale: 1 }
          : { opacity: 0, x: offset.x, y: offset.y, scale }
      }
      transition={{ duration, delay, ease: EASE_CINEMATIC }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Orchestrated stagger parent container for grids and lists.
 */
interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
  testId?: string;
}

export function StaggerGroup({
  children,
  className = '',
  stagger = 0.075,
  delayChildren = 0.04,
  testId,
}: StaggerGroupProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div data-testid={testId} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-testid={testId}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_REVEAL}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Child item inside a StaggerGroup with smooth upward settle.
 */
interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  distance?: number;
}

export function StaggerItem({
  children,
  className = '',
  distance = 22,
}: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: distance, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.56, ease: EASE_CINEMATIC },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked parallax frame for showcase photography and storytelling visuals.
 */
interface ParallaxImageFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  intensity?: number;
  children?: ReactNode;
}

export function ParallaxImageFrame({
  src,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  intensity = 22,
  children,
}: ParallaxImageFrameProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-intensity, intensity]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.03, 1.08]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        style={prefersReducedMotion ? undefined : { y, scale }}
        className={imgClassName}
      />
      {children}
    </div>
  );
}

/**
 * Subtle pointer-tracking specular glow surface for glass cards.
 * Only tracks pointer sheen (compositor opacity + radial gradient) without disrupting layout.
 */
interface SpecularGlassCardProps {
  children: ReactNode;
  className?: string;
  liftY?: number;
  as?: 'div' | 'article';
}

export function SpecularGlassCard({
  children,
  className = '',
  liftY = -4,
  as = 'div',
}: SpecularGlassCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const glowOpacity = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const smoothY = useSpring(mouseY, { stiffness: 300, damping: 30 });
  const smoothOpacity = useSpring(glowOpacity, { stiffness: 260, damping: 28 });

  const sheenBackground = useMotionTemplate`radial-gradient(280px circle at ${smoothX}% ${smoothY}%, rgba(56, 189, 248, 0.14), rgba(15, 82, 186, 0.05) 45%, transparent 72%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
    glowOpacity.set(1);
  };

  const handlePointerLeave = () => {
    glowOpacity.set(0);
  };

  const MotionTag = as === 'article' ? motion.article : motion.div;

  return (
    <MotionTag
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={prefersReducedMotion ? undefined : { y: liftY }}
      transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
      className={`relative ${className}`}
    >
      {!prefersReducedMotion ? (
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBackground, opacity: smoothOpacity }}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
        />
      ) : null}
      {children}
    </MotionTag>
  );
}
