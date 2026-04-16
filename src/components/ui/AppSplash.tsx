import { motion, AnimatePresence } from "framer-motion";
import MagicLoader from "@/components/ui/MagicLoader";

interface AppSplashProps {
  /** Show the splash screen */
  visible?: boolean;
  /** Primary colour hue range fed to MagicLoader — matches site's lime theme */
  hueRange?: [number, number];
}

/**
 * Full-screen branded splash screen shown during initial data fetches
 * (maintenance check, auth verification, etc.).
 * Fades out smoothly once `visible` goes false.
 */
const AppSplash = ({ visible = true, hueRange = [65, 160] }: AppSplashProps) => (
  <AnimatePresence>
    {visible && (
      <motion.div
        key="app-splash"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.55, ease: "easeInOut" } }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background select-none"
      >
        {/* Ambient glows */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-primary/8 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-secondary/6 blur-[100px] rounded-full pointer-events-none" />

        {/* Dot-grid texture */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, hsl(73 100% 47%) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* Canvas loader */}
        <MagicLoader
          size={160}
          particleCount={2}
          speed={1.1}
          hueRange={hueRange}
          className="mb-6"
        />

        {/* KRIVVAS wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.5 } }}
          className="flex flex-col items-center gap-2"
        >
          <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tighter leading-none font-heading text-white">
            KRIVV<span className="text-gradient">AS</span>
            <span className="text-white/30 font-light not-italic text-xl ml-1 tracking-widest">
              '26
            </span>
          </h1>
          <p className="text-[9px] font-black uppercase tracking-[0.45em] text-white/30">
            Loading experience…
          </p>
        </motion.div>

        {/* Bottom shimmer bar */}
        <motion.div
          className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    )}
  </AnimatePresence>
);

export default AppSplash;
