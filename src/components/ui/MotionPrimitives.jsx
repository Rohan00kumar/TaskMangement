import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.8
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 280,
  damping: 28
};

/**
 * Animated tab/view stage transition inspired by 21st.dev motion patterns.
 */
export function MotionViewStage({ viewKey, children }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={viewKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Interactive 21st.dev-style elevated bento card with spring hover & tap micro-interactions.
 */
export function MotionCard({
  children,
  className = '',
  delay = 0,
  interactive = false,
  ...props
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...SPRING_GENTLE, delay }}
      whileHover={interactive ? { y: -3, transition: SPRING_SNAPPY } : undefined}
      whileTap={interactive ? { scale: 0.985 } : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/**
 * Spring modal overlay & bottom-sheet/dialog shell with AnimatePresence exit support.
 */
export function MotionModal({
  isOpen,
  onClose,
  children,
  shellClassName = 'modal-content-card modal-sheet-shell',
  maxWidth = '720px',
  labelledBy
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className={shellClassName}
            style={{ maxWidth }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={SPRING_SNAPPY}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
