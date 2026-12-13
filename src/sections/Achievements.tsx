import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useViewportPresence } from '../lib/useNearViewport';

const DitherVeil = lazy(() => import('../components/DitherVeil'));
import { usePortfolio } from '../context/PortfolioContext';
import {
  KineticCodeIcon,
  KineticMatrixIcon,
  KineticOpticBadge,
  KineticRankBadge,
  KineticSignalIcon,
  KineticTrophyIcon,
  KineticWinnerBadge,
} from '../components/AchievementIcons';

interface CountUpProp {
  end: number;
  suffix?: string;
  duration?: number;
  start?: boolean;
}

const CountUp: React.FC<CountUpProp> = ({ end, suffix = '', duration = 1.4, start = true }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    let rafId = 0;
    const startTime = performance.now();
    const durationMs = duration * 1000;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * end));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [start, end, duration]);

  return (
    <span className="inline-block tabular-nums">
      {count}
      {suffix}
    </span>
  );
};

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  onMouseEnter?: () => void;
  onClick?: () => void;
  delay?: number;
}

const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(255, 255, 255, 0.08)',
  onMouseEnter,
  onClick,
  delay = 0,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const mouseX = useMotionValue(150);
  const mouseY = useMotionValue(150);

  const rotateX = useSpring(rotateXRaw, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 260, damping: 24 });

  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 80%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    const normX = (x / rect.width) * 2 - 1;
    const normY = (y / rect.height) * 2 - 1;
    rotateXRaw.set(-normY * 6);
    rotateYRaw.set(normX * 6);
  };

  const handleMouseLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={onMouseEnter}
      onClick={onClick}
      style={{
        perspective: 1000,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className={`relative group ${className}`}
    >
      {/* Dynamic cursor-tracking metallic spotlight */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBg }}
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
      />
      {children}
    </motion.div>
  );
};

interface MetricItem {
  id: string;
  value: number;
  label: string;
  telemetry: string;
  suffix: string;
  accentHex: string;
  spotlight: string;
  barWidth: string;
  icon: React.ReactNode;
}

interface TrophyItem {
  code: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  secondaryHex: string;
  spotlight: string;
  pillClass: string;
  burnOrigin: [number, number];
  renderBadge: (active: boolean) => React.ReactNode;
}

const BURN_ORIGINS: [number, number][] = [
  [0.36, 0.38],
  [0.5, 0.5],
  [0.64, 0.62],
];

const DEFAULT_DITHER_SRC =
  'https://images.unsplash.com/photo-1737071371043-761e02b1ef95?q=80&w=1400&auto=format&fit=crop';

export const Achievements: React.FC = () => {
  const { achievementMetrics, achievements } = usePortfolio();
  const [activeTrophy, setActiveTrophy] = useState(0);
  const [burnPulse, setBurnPulse] = useState(0);
  const metricsRowRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const metricsInView = useInView(metricsRowRef, { once: true, amount: 0.15 });
  const { isNear: isStageNear } = useViewportPresence(stageRef, '450px 0px');

  const safeActiveIndex = achievements.length > 0 ? Math.min(activeTrophy, achievements.length - 1) : 0;

  const triggerTrophy = (idx: number) => {
    setActiveTrophy(idx);
    setBurnPulse((n) => n + 1);
  };

  const renderMetricIcon = (idx: number, accent: string) => {
    const mod = idx % 4;
    if (mod === 0) return <KineticTrophyIcon accent={accent} />;
    if (mod === 1) return <KineticCodeIcon accent={accent} />;
    if (mod === 2) return <KineticMatrixIcon accent={accent} />;
    return <KineticSignalIcon accent={accent} />;
  };

  const renderTrophyBadge = (idx: number, active: boolean, accent: string) => {
    const mod = idx % 3;
    if (mod === 0) return <KineticWinnerBadge active={active} accent={accent} />;
    if (mod === 1) return <KineticOpticBadge active={active} accent={accent} />;
    return <KineticRankBadge active={active} accent={accent} />;
  };

  const highlightMetrics: MetricItem[] = achievementMetrics.map((m, idx) => ({
    id: m.id,
    value: m.value,
    label: m.label,
    telemetry: m.telemetry,
    suffix: m.suffix,
    accentHex: m.accentHex,
    spotlight: `${m.accentHex}1F`,
    barWidth: m.barWidth,
    icon: renderMetricIcon(idx, m.accentHex),
  }));

  const trophies: TrophyItem[] = achievements.map((a, idx) => ({
    code: a.code || `0${idx + 1}`,
    badge: a.badge,
    title: a.title,
    subtitle: a.subtitle,
    description: a.description,
    accentHex: a.accentHex || '#f59e0b',
    secondaryHex: a.secondaryHex || '#f4f1ea',
    spotlight: `${a.accentHex || '#f59e0b'}1F`,
    pillClass: 'border-white/20 bg-white/[0.06] text-zinc-100',
    burnOrigin: BURN_ORIGINS[idx % BURN_ORIGINS.length],
    renderBadge: (active) => renderTrophyBadge(idx, active, a.accentHex || '#f59e0b'),
  }));

  const currentTrophy = trophies[safeActiveIndex] ?? null;
  const activeAccent = currentTrophy?.accentHex ?? '#f4f1ea';
  const activeOrigin = currentTrophy?.burnOrigin ?? [0.5, 0.5];
  const activeDitherSrc = achievements[safeActiveIndex]?.ditherImage || DEFAULT_DITHER_SRC;

  return (
    <section
      id="achievements"
      className="relative w-full bg-[#070709] text-white px-6 pt-16 pb-20 lg:pt-20 lg:pb-24 overflow-hidden border-t border-white/[0.07]"
    >
      {/* Architectural Grid & Subtle Neutral Studio Vignette */}
      <div className="absolute inset-0 bg-grid-pattern opacity-50 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(255,255,255,0.035) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Editorial Header — Brushed Titanium & Obsidian */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12 flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-zinc-300 font-mono text-[11px] font-medium uppercase tracking-[0.18em]">
              05 / Accolades
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading uppercase tracking-tight bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
            Achievements
          </h2>
          <p className="text-zinc-400 text-sm max-w-xl mx-auto mt-3 leading-relaxed">
            Milestones across competitive AI engineering, algorithmic problem-solving, and published computer vision research.
          </p>
        </motion.div>

        {/* 3D Tilt Metrics Row with Kinetic Icons */}
        <div ref={metricsRowRef} className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5 mb-12">
          {highlightMetrics.map((metric, idx) => (
            <TiltCard
              key={metric.label}
              delay={idx * 0.08}
              spotlightColor={metric.spotlight}
              className="bg-[#0d0e11]/90 backdrop-blur-xl p-5 sm:p-6 rounded-3xl border border-white/[0.08] hover:border-white/20 flex flex-col justify-between overflow-hidden transition-colors duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.4)]"
            >
              {/* Top Row: Kinetic Icon + Mono Index */}
              <div
                style={{ transform: 'translateZ(26px)' }}
                className="relative z-10 flex items-start justify-between w-full mb-5"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.09] flex items-center justify-center group-hover:border-white/25 group-hover:bg-white/[0.06] transition-all duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  {metric.icon}
                </div>
                <span className="font-mono text-[10px] tracking-widest text-zinc-500 group-hover:text-zinc-300 transition-colors">
                  {metric.id}
                </span>
              </div>

              {/* Center Metric Value */}
              <div style={{ transform: 'translateZ(18px)' }} className="relative z-10 text-left">
                <h3 className="text-3xl sm:text-4xl lg:text-[42px] font-bold font-heading text-white tracking-tight leading-none">
                  <CountUp end={metric.value} suffix={metric.suffix} start={metricsInView} />
                </h3>
                <p className="text-xs sm:text-sm text-zinc-300 mt-2 font-medium">
                  {metric.label}
                </p>
              </div>

              {/* Engineered Telemetry Footer */}
              <div className="relative z-10 w-full mt-5 pt-3 border-t border-white/[0.06]">
                <div className="flex items-center justify-between text-[9px] font-mono tracking-wider text-zinc-500 mb-2">
                  <span>{metric.telemetry}</span>
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: metric.accentHex }}
                  />
                </div>
                <div className="w-full h-[2px] bg-white/[0.06] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: metric.barWidth }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 1.1, delay: 0.2 + idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, rgba(255,255,255,0.25), ${metric.accentHex})`,
                    }}
                  />
                </div>
              </div>
            </TiltCard>
          ))}
        </div>

        {/* Interactive DitherVeil Stage + Holographic Accolade Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Optical DitherVeil Stage */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-[#0d0e11]/95 backdrop-blur-xl rounded-3xl border border-white/[0.08] p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden min-h-[400px] lg:min-h-[465px] shadow-[0_16px_50px_rgba(0,0,0,0.45)]"
          >
            {/* Subtle Ambient Stage Glow */}
            <div
              className="absolute inset-0 pointer-events-none transition-all duration-700"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${activeAccent}14 0%, transparent 65%)`,
              }}
            />

            {/* Top HUD Header */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-zinc-300">
                <span
                  className="w-2 h-2 rounded-full animate-pulse transition-colors duration-300"
                  style={{ backgroundColor: activeAccent }}
                />
                <span>
                  OPTICAL VEIL // {trophies.length > 0 ? `0${safeActiveIndex + 1}` : '00'}
                </span>
              </div>

              {/* Tactile Sliding Switcher Pills */}
              {trophies.length > 0 && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/[0.07]">
                  {trophies.map((t, idx) => {
                    const selected = safeActiveIndex === idx;
                    return (
                      <button
                        key={t.code}
                        type="button"
                        onMouseEnter={() => triggerTrophy(idx)}
                        onClick={() => triggerTrophy(idx)}
                        className={`relative px-2.5 py-1 rounded-lg font-mono text-[11px] transition-colors cursor-pointer ${
                          selected ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="stagePillBg"
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className="absolute inset-0 rounded-lg bg-white/[0.12] border border-white/20"
                          />
                        )}
                        <span className="relative z-10">{t.code}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Interactive DitherVeil Accolade Canvas */}
            <div
              ref={stageRef}
              className="relative z-10 flex-1 w-full min-h-[260px] sm:min-h-[300px] my-3 rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0a0b0d]"
            >
              {isStageNear && (
                <Suspense fallback={null}>
                  <DitherVeil
                    src={activeDitherSrc}
                    pattern="floyd"
                    pixelSize={2}
                    inkColor="#0a0b0d"
                    paperColor="#f4f1ea"
                    revealRadius={130}
                    softness={0.55}
                    linger={1}
                    fit="contain"
                    rimColor={activeAccent}
                    palette="duotone"
                    levels={2}
                    contrast={1.15}
                    brightness={0}
                    rim={0}
                    reverse={false}
                    wander={false}
                    clickBurst
                    pulseTrigger={burnPulse}
                    pulseOrigin={activeOrigin}
                  />
                </Suspense>
              )}
            </div>

            {/* Bottom Architectural Caption */}
            <div className="relative z-10 bg-black/55 border border-white/[0.08] rounded-2xl p-4 backdrop-blur-md">
              <AnimatePresence mode="wait">
                {currentTrophy ? (
                  <motion.div
                    key={currentTrophy.code}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-md border ${currentTrophy.pillClass}`}
                        style={{ color: currentTrophy.accentHex, borderColor: `${currentTrophy.accentHex}44` }}
                      >
                        {currentTrophy.badge}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        HOVER / CLICK TO REVEAL
                      </span>
                    </div>
                    <p className="text-sm font-heading font-semibold text-white">
                      {currentTrophy.title}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">{currentTrophy.subtitle}</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="standby"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                        STATUS // STANDBY
                      </span>
                      <p className="text-sm font-heading font-semibold text-zinc-200 mt-0.5">
                        Awaiting Real Accolades
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500">
                      HOVER / CLICK TO REVEAL
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right: 3D Interactive Accolade Cards */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4 sm:gap-5">
            {trophies.length === 0 ? (
              <div className="bg-[#0d0e11]/90 backdrop-blur-xl p-8 rounded-3xl border border-dashed border-white/[0.12] flex flex-col items-center justify-center text-center min-h-[320px] flex-1">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">
                  ACCOLADES // 00
                </span>
                <h4 className="text-lg font-heading font-semibold text-zinc-200">
                  No achievements added yet
                </h4>
                <p className="text-sm text-zinc-500 max-w-md mt-2 leading-relaxed">
                  Metric counters are initialized to zero. Open your private admin console to add real hackathon wins, research honors, and competitive rankings.
                </p>
              </div>
            ) : (
              trophies.map((trophy, idx) => {
                const isActive = safeActiveIndex === idx;
                return (
                  <TiltCard
                    key={trophy.code}
                    delay={idx * 0.1}
                    spotlightColor={trophy.spotlight}
                    onMouseEnter={() => triggerTrophy(idx)}
                    onClick={() => triggerTrophy(idx)}
                    className={`bg-[#0d0e11]/90 backdrop-blur-xl p-6 rounded-3xl border transition-all duration-300 cursor-pointer overflow-hidden ${
                      isActive
                        ? 'border-white/25 bg-[#121318] shadow-[0_14px_45px_rgba(0,0,0,0.5)]'
                        : 'border-white/[0.07] hover:border-white/20'
                    }`}
                  >
                    {/* Animated Active Left Precision Bar */}
                    {isActive && (
                      <motion.div
                        layoutId="activeTrophyBar"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r-full"
                        style={{
                          background: `linear-gradient(180deg, ${trophy.accentHex}, ${trophy.secondaryHex})`,
                        }}
                      />
                    )}

                    {/* Diagonal Brushed Metallic Sheen on Hover */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-full bg-[linear-gradient(115deg,transparent_42%,rgba(255,255,255,0.045)_50%,transparent_58%)] group-hover:translate-x-full transition-transform duration-1000 ease-out"
                    />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-start gap-4">
                      {/* Kinetic Lifted Crest */}
                      <div
                        style={{
                          transform: 'translateZ(24px)',
                          borderColor: isActive ? `${trophy.accentHex}55` : undefined,
                          backgroundColor: isActive ? `${trophy.accentHex}12` : undefined,
                        }}
                        className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.09] flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105"
                      >
                        {trophy.renderBadge(isActive)}
                      </div>

                      <div className="flex-1" style={{ transform: 'translateZ(16px)' }}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${trophy.pillClass}`}
                            style={{ color: trophy.accentHex, borderColor: `${trophy.accentHex}44` }}
                          >
                            {trophy.badge}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-zinc-500">
                              #{trophy.code}
                            </span>
                            <ArrowUpRight
                              size={15}
                              className={`transition-all duration-300 ${
                                isActive
                                  ? 'text-white translate-x-0.5 -translate-y-0.5'
                                  : 'text-zinc-600 group-hover:text-zinc-300'
                              }`}
                            />
                          </div>
                        </div>

                        <h4 className="text-lg sm:text-xl font-bold font-heading text-white mt-2.5 tracking-tight">
                          {trophy.title}
                        </h4>
                        <span className="text-[11px] font-mono text-zinc-400 block mt-0.5 uppercase tracking-widest">
                          {trophy.subtitle}
                        </span>
                        <p className="text-sm text-zinc-400 mt-2.5 leading-relaxed">
                          {trophy.description}
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Achievements;
