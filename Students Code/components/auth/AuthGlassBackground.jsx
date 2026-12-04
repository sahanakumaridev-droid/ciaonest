import { motion } from "framer-motion";

const floatSlow = {
  animate: {
    y: [0, -18, 0],
    rotate: [0, 3, 0],
    transition: { duration: 9, repeat: Infinity, ease: "easeInOut" },
  },
};

const floatMedium = {
  animate: {
    y: [0, 14, 0],
    x: [0, 8, 0],
    transition: { duration: 7, repeat: Infinity, ease: "easeInOut" },
  },
};

const floatFast = {
  animate: {
    y: [0, -10, 0],
    rotate: [0, -4, 0],
    transition: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
  },
};

const sparkles = [
  { top: "12%", left: "18%", size: 3, delay: 0 },
  { top: "28%", left: "72%", size: 2, delay: 0.8 },
  { top: "62%", left: "14%", size: 2, delay: 1.2 },
  { top: "78%", left: "68%", size: 3, delay: 0.4 },
];

export default function AuthGlassBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <motion.div
        className="absolute -left-20 top-[6%] h-80 w-80 rounded-full bg-[#A51C30]/30 blur-[100px]"
        {...floatSlow}
      />
      <motion.div
        className="absolute -right-24 top-[28%] h-96 w-96 rounded-full bg-[#2d8fd4]/25 blur-[110px]"
        {...floatMedium}
      />
      <motion.div
        className="absolute bottom-[2%] left-[15%] h-72 w-72 rounded-full bg-[#C93A4E]/22 blur-[90px]"
        {...floatFast}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,rgba(165,28,48,0.14),transparent_55%),radial-gradient(ellipse_at_85%_75%,rgba(45,143,212,0.16),transparent_50%)]" />

      {sparkles.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white"
          style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          animate={{ opacity: [0.15, 0.9, 0.15], scale: [1, 1.4, 1] }}
          transition={{ duration: 3 + s.delay, repeat: Infinity, delay: s.delay }}
        />
      ))}

      <motion.svg
        className="absolute left-[1%] top-[16%] opacity-85 drop-shadow-[0_18px_36px_rgba(0,0,0,0.35)]"
        viewBox="0 0 120 160"
        fill="none"
        style={{ width: "min(92px, 17vw)", height: "auto" }}
        {...floatFast}
      >
        <path
          d="M20 20 H90 V50 H40 V80 H100 V110 H30 V140 H90"
          stroke="url(#authBlobZ)"
          strokeWidth="26"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="authBlobZ" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8ecae6" />
            <stop offset="100%" stopColor="#15314A" />
          </linearGradient>
        </defs>
      </motion.svg>

      <motion.svg
        className="absolute bottom-[3%] left-0 opacity-80 drop-shadow-[0_18px_36px_rgba(165,28,48,0.3)]"
        viewBox="0 0 200 120"
        fill="none"
        style={{ width: "min(180px, 34vw)", height: "auto" }}
        {...floatMedium}
      >
        <path
          d="M30 20 V70 C30 95 170 95 170 70 V20"
          stroke="url(#authBlobU)"
          strokeWidth="28"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="authBlobU" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E85D75" />
            <stop offset="100%" stopColor="#15314A" />
          </linearGradient>
        </defs>
      </motion.svg>

      <motion.svg
        className="absolute left-[7%] top-[3%] opacity-60"
        viewBox="0 0 80 80"
        fill="none"
        style={{ width: 60, height: 60 }}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="40" cy="40" r="22" stroke="rgba(255,255,255,0.45)" strokeWidth="11" />
      </motion.svg>

      <motion.svg
        className="absolute bottom-[10%] right-[4%] opacity-80 drop-shadow-[0_14px_28px_rgba(0,0,0,0.3)]"
        viewBox="0 0 140 80"
        fill="none"
        style={{ width: "min(130px, 24vw)", height: "auto" }}
        {...floatSlow}
      >
        <path
          d="M10 40 C30 10 50 70 70 40 S110 10 130 40"
          stroke="url(#authBlobSquiggle)"
          strokeWidth="20"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="authBlobSquiggle" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C93A4E" />
            <stop offset="100%" stopColor="#4a9fd4" />
          </linearGradient>
        </defs>
      </motion.svg>
    </div>
  );
}
