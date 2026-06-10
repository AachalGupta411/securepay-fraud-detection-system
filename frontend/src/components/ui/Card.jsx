import clsx from 'clsx';
import { motion } from 'framer-motion';

export default function Card({ title, subtitle, action, children, className, animate = true, glow = false }) {
  const Wrapper = animate ? motion.div : 'div';
  const motionProps = animate
    ? {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4 },
      }
    : {};

  return (
    <Wrapper
      className={clsx(
        'card p-5',
        glow && 'hover:border-blue-500/20 hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.25)]',
        className
      )}
      {...motionProps}
    >
      {(title || action) && (
        <div className="relative mb-4 flex items-center justify-between">
          <div>
            {title && (
              <h3 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-500">
                {subtitle}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className="relative">{children}</div>
    </Wrapper>
  );
}
