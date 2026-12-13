import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';

// Import the background-removed GenAI portrait centerpiece
import aryanGenAI from '../assets/Aryan_GenAI_nobg.webp';

interface BinaryColumnProps {
  left?: string;
  right?: string;
  delay: number;
  active: boolean;
}

const BINARY_CHARS = "101101001011001011010101001101".split("");

const BinaryColumn: React.FC<BinaryColumnProps> = React.memo(({ left, right, delay, active }) => {
  return (
    <div
      className="absolute top-[5%] bottom-[10%] flex flex-col justify-between font-mono text-[9px] text-purple-accent/15 select-none pointer-events-none z-0"
      style={{ left, right }}
    >
      {BINARY_CHARS.map((char, index) => (
        <span
          key={index}
          className="animate-binary-twinkle inline-block"
          style={{
            animationDelay: `${delay + index * 0.15}s`,
            animationPlayState: active ? 'running' : 'paused',
          }}
        >
          {char}
        </span>
      ))}
    </div>
  );
});

export interface InteractiveFaceProps {
  isActive?: boolean;
}

export const InteractiveFace: React.FC<InteractiveFaceProps> = React.memo(({ isActive = true }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isFaceInViewRaw = useInView(containerRef, { amount: 0.05 });
  const isFaceInView = isActive && isFaceInViewRaw;
  const rectRef = useRef<DOMRect | null>(null);

  // Normalized mouse coordinates (0 to 1) for smooth translation parallax
  const mousePctX = useMotionValue(0.5);
  const mousePctY = useMotionValue(0.5);

  // Springs for smooth, responsive movement
  const springConfig = { damping: 25, stiffness: 120, mass: 0.8 };
  const smoothPctX = useSpring(mousePctX, springConfig);
  const smoothPctY = useSpring(mousePctY, springConfig);

  // Opposite parallax shift for background glowing elements to create physical depth
  const bgParallaxX = useTransform(smoothPctX, [0, 1], [15, -15]);
  const bgParallaxY = useTransform(smoothPctY, [0, 1], [15, -15]);

  // Detect mobile viewports to adjust interactions
  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Handle cursor coordinates and reveal logic
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile) return;

    let rect = rectRef.current;
    if (!rect) {
      if (!containerRef.current) return;
      rect = containerRef.current.getBoundingClientRect();
      rectRef.current = rect;
    }

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Set normalized coordinates (0 to 1) for parallax
    mousePctX.set(x / rect.width);
    mousePctY.set(y / rect.height);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rectRef.current = null;
    if (!isMobile) {
      // Smoothly reset normalized coordinates to center
      mousePctX.set(0.5);
      mousePctY.set(0.5);
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (containerRef.current) {
      rectRef.current = containerRef.current.getBoundingClientRect();
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full aspect-[3/4] max-w-[380px] md:max-w-[480px] lg:max-w-[580px] xl:max-w-[680px] flex items-center justify-center cursor-pointer select-none overflow-visible group"
      style={{ perspective: 1200 }}
    >
      {/* Symmetrical Scrolling Binary Backdrop Columns */}
      <BinaryColumn left="6%" delay={0} active={isFaceInView} />
      <BinaryColumn right="6%" delay={2} active={isFaceInView} />

      {/* Cinematic Glowing Background Aura — pure radial gradient to avoid expensive 90px filter passes */}
      <motion.div
        className="absolute top-[12%] left-[-15%] right-[-15%] bottom-[12%] rounded-full pointer-events-none z-0"
        style={{
          x: bgParallaxX,
          y: bgParallaxY,
          willChange: 'transform, opacity',
          background:
            'radial-gradient(circle at center, rgba(168,85,247,0.16) 0%, rgba(6,182,212,0.06) 42%, transparent 72%)',
        }}
        animate={{
          scale: isHovered ? 1.15 : 1,
          opacity: isHovered ? 0.95 : 0.7,
        }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />

      {/* GPU-composited portrait float layer — keeps large raster cutout and code overlays out of SVG foreignObject/mask repainting */}
      <div
        className="absolute inset-0 pointer-events-none z-10 overflow-visible animate-portrait-float"
        style={{
          containerType: 'inline-size',
          animationPlayState: isFaceInView ? 'running' : 'paused',
        }}
      >
        <img
          src={aryanGenAI}
          alt="Aryan GenAI Portrait"
          width={810}
          height={1080}
          decoding="async"
          className="w-full h-full object-contain select-none filter brightness-[0.9] contrast-[1.05] transition-[filter] duration-300 group-hover:brightness-[0.96]"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, white 0%, white 80%, transparent 96%)',
            maskImage: 'linear-gradient(to bottom, white 0%, white 80%, transparent 96%)',
            transform: 'translateZ(0)',
          }}
        />

        {/* Code Snippet 1 (model.fit) - locked relative to portrait */}
        <div
          className="font-mono text-purple-accent/35 text-left pointer-events-none select-none"
          style={{
            position: 'absolute',
            left: '-3.33%',
            top: '8%',
            width: '33.33%',
            fontSize: '1.83cqw',
            lineHeight: 1.625,
          }}
        >
          <span className="text-purple-300/50 font-semibold block">model.fit(</span>
          <span className="pl-2 block">train_data,</span>
          <span className="pl-2 block text-cyan-300/40">epochs=100,</span>
          <span className="pl-2 block">batch_size=32</span>
          <span className="text-purple-300/50 font-semibold">)</span>
        </div>

        {/* Code Snippet 2 (build_model) - positioned cleanly to the right of shoulder */}
        <div
          className="font-mono text-cyan-400/25 text-left pointer-events-none select-none"
          style={{
            position: 'absolute',
            left: '71.67%',
            top: '35%',
            width: '36.67%',
            fontSize: '1.67cqw',
            lineHeight: 1.5,
          }}
        >
          <span className="text-cyan-300/40 font-semibold">def</span> <span className="text-white/40">build_model():</span>
          <span className="pl-2 block text-purple-300/35">model = Sequential([</span>
          <span className="pl-4 block">Dense(128, activation='relu'),</span>
          <span className="pl-4 block">Dropout(0.3),</span>
          <span className="pl-4 block">Dense(64, activation='relu'),</span>
          <span className="pl-4 block">Dense(1, activation='sigmoid')</span>
          <span className="pl-2 block text-purple-300/35">])</span>
          <span className="pl-2 block"><span className="text-cyan-300/40">return</span> model</span>
        </div>

        {/* Lightweight vector-only SVG for HUD connector lines and pulsing anchor dots */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          viewBox="0 0 300 400"
        >
          <defs>
            <linearGradient id="purple-cyan-glow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--color-purple-accent)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="var(--color-blue-accent)" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Connector Line 1: Top Right Tag (246, 52) -> (210, 52) -> (175, 92) */}
          <motion.path
            d="M 246 52 L 210 52 L 175 92"
            stroke="url(#purple-cyan-glow)"
            strokeWidth="0.8"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.2 }}
          />
          <motion.circle
            cx="175"
            cy="92"
            r={2.2}
            fill="var(--color-purple-accent)"
            animate={isFaceInView ? { scale: [1, 1.7, 1] } : { scale: 1 }}
            transition={isFaceInView ? { duration: 2, repeat: Infinity } : { duration: 0.2 }}
            style={{ transformOrigin: '175px 92px' }}
          />

          {/* Connector Line 2: Middle Left Tag (63, 200) -> (95, 200) -> (115, 236) */}
          <motion.path
            d="M 63 200 L 95 200 L 115 236"
            stroke="url(#purple-cyan-glow)"
            strokeWidth="0.8"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.4 }}
          />
          <motion.circle
            cx="115"
            cy="236"
            r={2.2}
            fill="var(--color-blue-accent)"
            animate={isFaceInView ? { scale: [1, 1.7, 1] } : { scale: 1 }}
            transition={isFaceInView ? { duration: 2, repeat: Infinity, delay: 0.5 } : { duration: 0.2 }}
            style={{ transformOrigin: '115px 236px' }}
          />
        </svg>
      </div>

      {/* Holographic Text Labels - positioned outside the SVG */}
      {/* Tag 1: AI / ML ENGINEER */}
      <div className="absolute top-[12%] right-[2%] lg:right-[6%] flex flex-col pointer-events-none select-none z-30 scale-[0.85] sm:scale-100 origin-right">
        <div className="bg-[#111114]/90 px-3 py-1.5 rounded-lg border border-purple-accent/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] text-left flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-purple-accent animate-pulse" />
          <div className="font-mono text-[9px] font-bold text-white tracking-widest leading-tight">
            <div>AI / ML</div>
            <div className="text-purple-accent">ENGINEER</div>
          </div>
        </div>
      </div>

      {/* Tag 2: FULL STACK DEVELOPER */}
      <div className="absolute top-[50%] left-[2%] lg:left-[6%] flex flex-col pointer-events-none select-none z-30 scale-[0.85] sm:scale-100 origin-left">
        <div className="bg-[#111114]/90 px-3 py-1.5 rounded-lg border border-blue-accent/20 shadow-[0_0_15px_rgba(6,182,212,0.1)] text-right flex items-center gap-2 flex-row-reverse">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-accent animate-pulse" />
          <div className="font-mono text-[9px] font-bold text-white tracking-widest leading-tight">
            <div className="text-blue-accent font-medium text-[8px] mb-0.5">&lt;/&gt;</div>
            <div>FULL STACK</div>
            <div>DEVELOPER</div>
          </div>
        </div>
      </div>
    </div>
  );
});
