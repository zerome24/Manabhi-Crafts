import { motion, useReducedMotion } from "motion/react";
import { MICRO_EASE } from "../animations/variants";

export function AdminStatCard({ label, value, helper, icon: Icon }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: MICRO_EASE }}
      className="border border-[#4A3028]/14 bg-white p-5 transition-colors duration-200 hover:border-[#B99A62]/60"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81766F]">
            {label}
          </p>
          <p className="mt-2 font-editorial text-3xl text-[#4A3028] sm:text-4xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#4A3028]/12 bg-[#F7F1E9] text-[#B99A62]">
            <Icon className="h-5 w-5" strokeWidth={1.6} />
          </div>
        )}
      </div>
      {helper && (
        <p className="mt-3 border-t border-[#4A3028]/10 pt-2.5 text-xs text-[#81766F]">
          {helper}
        </p>
      )}
    </motion.div>
  );
}
