import React from 'react';
import { motion } from 'framer-motion';

// Soft, premium Apple-like easing curve
export const softEase = [0.22, 1, 0.36, 1];

/**
 * ScrollReveal: For general cards, sections, and containers.
 * Smoothly blinks/fades in when scrolled into view, and fades out when scrolled away.
 */
export const ScrollReveal = ({
  children,
  delay = 0,
  duration = 0.7,
  y = 28,
  x = 0,
  scale = 0.98,
  amount = 0.15,
  once = false,
  className = '',
  style = {},
  ...props
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: y,
        x: x,
        scale: scale,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
      }}
      viewport={{ once, amount, margin: '0px 0px -40px 0px' }}
      transition={{
        duration,
        delay,
        ease: softEase,
      }}
      className={className}
      style={{
        willChange: 'opacity, transform',
        ...style,
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * ScrollText: Specifically for typography (headings, titles, subtitles, paragraphs).
 * Soft, dreamy blur-dissolve & glide that smoothly blinks in and blinks out on scroll.
 */
export const ScrollText = ({
  children,
  delay = 0,
  duration = 0.75,
  y = 20,
  blur = 4,
  amount = 0.2,
  once = false,
  className = '',
  style = {},
  as = 'div',
  ...props
}) => {
  const Component = motion[as] || motion.div;

  return (
    <Component
      initial={{
        opacity: 0,
        y: y,
        filter: blur ? `blur(${blur}px)` : 'none',
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
      }}
      viewport={{ once, amount, margin: '0px 0px -30px 0px' }}
      transition={{
        duration,
        delay,
        ease: softEase,
      }}
      className={className}
      style={{
        willChange: 'opacity, transform, filter',
        ...style,
      }}
      {...props}
    >
      {children}
    </Component>
  );
};

/**
 * SoftBlinkBadge: Subtle badge tag with soft entrance and gentle ambient glow
 */
export const SoftBlinkBadge = ({
  children,
  className = '',
  style = {},
  delay = 0,
  ...props
}) => {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.92, y: 12, filter: 'blur(3px)' }}
      whileInView={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.65, delay, ease: softEase }}
      className={className}
      style={{
        display: 'inline-block',
        ...style,
      }}
      {...props}
    >
      {children}
    </motion.span>
  );
};

export default ScrollReveal;
