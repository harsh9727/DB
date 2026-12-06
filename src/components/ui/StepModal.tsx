'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface StepModalProps {
  isOpen: boolean;
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  onClose: () => void;
}

/**
 * Reusable romantic glass celebration dialog for single-step completion fallbacks.
 */
export function StepModal({
  isOpen,
  icon,
  title,
  description,
  actionLabel,
  onClose,
}: StepModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            className="glass-romantic-card relative max-w-md w-full rounded-3xl p-6 sm:p-8 text-center shadow-2xl border border-rose-400/40"
          >
            {icon}

            <h2 className="text-xl sm:text-2xl font-serif font-bold text-cream-50 mb-2">
              {title}
            </h2>

            <p className="text-sm text-rose-100/80 leading-relaxed mb-6 font-light">
              {description}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="btn-romantic w-full min-h-[44px] rounded-2xl py-3 text-sm font-semibold text-white shadow-lg cursor-pointer"
            >
              {actionLabel}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
