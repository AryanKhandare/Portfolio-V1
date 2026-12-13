import React from 'react';
import { motion } from 'framer-motion';

interface KineticIconProps {
  active?: boolean;
  accent?: string;
}

/**
 * 1. Kinetic Trophy Crest: Rotating orbital calibration arc + glowing core diamond.
 */
export const KineticTrophyIcon: React.FC<KineticIconProps> = ({ accent = '#f59e0b' }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="overflow-visible">
    {/* Outer rotating orbital arc */}
    <motion.circle
      cx="14"
      cy="14"
      r="12.5"
      stroke={accent}
      strokeOpacity="0.35"
      strokeWidth="1"
      strokeDasharray="4 4"
      animate={{ rotate: 360 }}
      transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      style={{ originX: '14px', originY: '14px' }}
    />
    {/* Cup silhouette */}
    <motion.path
      d="M9 7.5H19V12.5C19 15.2614 16.7614 17.5 14 17.5C11.2386 17.5 9 15.2614 9 12.5V7.5Z"
      stroke="#f4f4f5"
      strokeWidth="1.5"
      strokeLinejoin="round"
      whileHover={{ scale: 1.06 }}
    />
    {/* Handles */}
    <path
      d="M9 9H7C6.44772 9 6 9.44772 6 10V11.2C6 12.5 7 13.5 8.5 13.5H9M19 9H21C21.5523 9 22 9.44772 22 10V11.2C22 12.5 21 13.5 19.5 13.5H19"
      stroke="#a1a1aa"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    {/* Stem & Base */}
    <path d="M14 17.5V21M10.5 21H17.5" stroke="#f4f4f5" strokeWidth="1.5" strokeLinecap="round" />
    {/* Pulsing center spark */}
    <motion.circle
      cx="14"
      cy="11.5"
      r="1.7"
      fill={accent}
      animate={{ scale: [1, 1.45, 1], opacity: [0.7, 1, 0.7] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '14px', originY: '11.5px' }}
    />
  </svg>
);

/**
 * 2. Kinetic Algorithm Brackets: Breathing brackets + live scanning slash.
 */
export const KineticCodeIcon: React.FC<KineticIconProps> = ({ accent = '#e2e8f0' }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="overflow-visible">
    <motion.path
      d="M10 9L5.5 14L10 19"
      stroke="#f4f4f5"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      animate={{ x: [0, -1.4, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.path
      d="M18 9L22.5 14L18 19"
      stroke="#f4f4f5"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      animate={{ x: [0, 1.4, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.path
      d="M15.5 7.5L12.5 20.5"
      stroke={accent}
      strokeWidth="1.6"
      strokeLinecap="round"
      animate={{ opacity: [0.45, 1, 0.45] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
    />
  </svg>
);

/**
 * 3. Kinetic Commit Matrix: Animated 3x3 contribution heatmap grid.
 */
export const KineticMatrixIcon: React.FC<KineticIconProps> = ({ accent = '#34d399' }) => {
  const cells = [
    { x: 5.5, y: 5.5, delay: 0.0, active: false },
    { x: 11.5, y: 5.5, delay: 0.2, active: true },
    { x: 17.5, y: 5.5, delay: 0.4, active: false },
    { x: 5.5, y: 11.5, delay: 0.3, active: true },
    { x: 11.5, y: 11.5, delay: 0.1, active: true },
    { x: 17.5, y: 11.5, delay: 0.5, active: true },
    { x: 5.5, y: 17.5, delay: 0.6, active: false },
    { x: 11.5, y: 17.5, delay: 0.35, active: true },
    { x: 17.5, y: 17.5, delay: 0.7, active: true },
  ];

  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      {cells.map((c, idx) => (
        <motion.rect
          key={idx}
          x={c.x}
          y={c.y}
          width="4.5"
          height="4.5"
          rx="1.1"
          fill={c.active ? accent : '#52525b'}
          animate={{
            opacity: c.active ? [0.35, 1, 0.35] : [0.2, 0.45, 0.2],
            scale: c.active ? [0.92, 1.06, 0.92] : 1,
          }}
          transition={{
            duration: 2.2,
            delay: c.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ originX: `${c.x + 2.25}px`, originY: `${c.y + 2.25}px` }}
        />
      ))}
    </svg>
  );
};

/**
 * 4. Kinetic Neural Signal: Continuous oscillating waveform + pulsing node.
 */
export const KineticSignalIcon: React.FC<KineticIconProps> = ({ accent = '#f4f1ea' }) => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <motion.path
      d="M4 14H8L10.5 8.5L14 19.5L17.5 11L20 14H24"
      stroke="#f4f4f5"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0.25, pathOffset: 0 }}
      animate={{ pathLength: [0.35, 1, 0.35] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.circle
      cx="14"
      cy="19.5"
      r="1.8"
      fill={accent}
      animate={{ opacity: [0.4, 1, 0.4], scale: [0.85, 1.25, 0.85] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '14px', originY: '19.5px' }}
    />
    <circle cx="10.5" cy="8.5" r="1.4" fill="#a1a1aa" />
  </svg>
);

/**
 * Trophy 01 Badge: Precision Hexagonal Winner Crest with counter-rotating rings.
 */
export const KineticWinnerBadge: React.FC<KineticIconProps> = ({ active = false, accent = '#f59e0b' }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="overflow-visible">
    <motion.circle
      cx="13"
      cy="13"
      r="11"
      stroke={active ? accent : '#52525b'}
      strokeWidth="1"
      strokeDasharray="3 3"
      animate={{ rotate: active ? 360 : 0 }}
      transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
      style={{ originX: '13px', originY: '13px' }}
    />
    <path
      d="M13 5L19.5 8.75V16.25L13 20L6.5 16.25V8.75L13 5Z"
      stroke={active ? accent : '#e4e4e7'}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <motion.path
      d="M13 8.5L14.3 11.4L17.4 11.8L15.1 13.9L15.7 17L13 15.4L10.3 17L10.9 13.9L8.6 11.8L11.7 11.4L13 8.5Z"
      fill={active ? accent : '#a1a1aa'}
      animate={active ? { scale: [1, 1.14, 1] } : { scale: 1 }}
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '13px', originY: '13px' }}
    />
  </svg>
);

/**
 * Trophy 02 Badge: Computer Vision Optic Reticle with scanning aperture.
 */
export const KineticOpticBadge: React.FC<KineticIconProps> = ({ active = false, accent = '#e2e8f0' }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="overflow-visible">
    {/* Corner brackets */}
    <path
      d="M5.5 9V6.5C5.5 5.94772 5.94772 5.5 6.5 5.5H9M17 5.5H19.5C20.0523 5.5 20.5 5.94772 20.5 6.5V9M20.5 17V19.5C20.5 20.0523 20.0523 20.5 19.5 20.5H17M9 20.5H6.5C5.94772 20.5 5.5 20.0523 5.5 19.5V17"
      stroke={active ? accent : '#a1a1aa'}
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <motion.circle
      cx="13"
      cy="13"
      r="4.5"
      stroke={active ? accent : '#e4e4e7'}
      strokeWidth="1.4"
      strokeDasharray="6 3"
      animate={{ rotate: active ? -360 : 0 }}
      transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      style={{ originX: '13px', originY: '13px' }}
    />
    <motion.circle
      cx="13"
      cy="13"
      r="1.6"
      fill={active ? accent : '#a1a1aa'}
      animate={active ? { scale: [1, 1.4, 1] } : { scale: 1 }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '13px', originY: '13px' }}
    />
  </svg>
);

/**
 * Trophy 03 Badge: Live Ascending Equalizer / Percentile Telemetry Bars.
 */
export const KineticRankBadge: React.FC<KineticIconProps> = ({ active = false, accent = '#34d399' }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <motion.rect
      x="5.5"
      y="14"
      width="3"
      height="6.5"
      rx="1"
      fill={active ? accent : '#71717a'}
      animate={active ? { height: [6.5, 9.5, 6.5], y: [14, 11, 14] } : {}}
      transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.rect
      x="11.5"
      y="10"
      width="3"
      height="10.5"
      rx="1"
      fill={active ? accent : '#a1a1aa'}
      animate={active ? { height: [10.5, 14, 10.5], y: [10, 6.5, 10] } : {}}
      transition={{ duration: 1.1, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
    />
    <motion.rect
      x="17.5"
      y="6"
      width="3"
      height="14.5"
      rx="1"
      fill={active ? accent : '#e4e4e7'}
      animate={active ? { height: [14.5, 16.5, 14.5], y: [6, 4, 6] } : {}}
      transition={{ duration: 1.1, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
    />
  </svg>
);
