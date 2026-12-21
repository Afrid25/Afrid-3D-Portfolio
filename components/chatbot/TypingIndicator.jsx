"use client";

import { motion } from "framer-motion";

const TypingIndicator = () => (
  <div className="flex justify-start">
    <div
      className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-raised px-4 py-3 text-muted"
      aria-label="Assistant is typing"
      role="status"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.16 }}
          className="h-1.5 w-1.5 rounded-full bg-muted"
        />
      ))}
    </div>
  </div>
);

export default TypingIndicator;
