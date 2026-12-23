import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { useBookWorldStore } from '../../stores/useBookWorldStore';

export const BookWorldTransition: React.FC = () => {
  const transition = useBookWorldStore((s) => s.transition);

  return (
    <AnimatePresence>
      {transition && (
        <motion.div
          key={`${transition.osis}-${transition.phase}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#120d09]/92 backdrop-blur-md text-center px-6"
        >
          <div
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border"
            style={{ borderColor: `${transition.accentColor}88` }}
          >
            <Compass
              className="h-5 w-5 animate-spin"
              style={{ color: transition.accentColor, animationDuration: '5s' }}
            />
          </div>
          <div
            className="text-[11px] uppercase tracking-[0.28em]"
            style={{ color: transition.accentColor }}
          >
            {transition.phase === 'entering'
              ? 'Entering Biblical World'
              : 'Returning to Sanctuary Hub'}
          </div>
          <h2 className="mt-2 font-serif-scripture text-4xl sm:text-5xl font-semibold tracking-wide text-[#f6efe2]">
            {transition.name}
          </h2>
          <p className="mt-2 text-sm text-[#cbbba0] max-w-md">
            {transition.worldTitle}
          </p>
          <div className="mt-5 h-px w-28 bg-[#c9a252]/40" />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
