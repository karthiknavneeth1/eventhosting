import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Calendar, MapPin, Play, Trophy, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEvents } from "@/hooks/useEvents";
import { useState, useEffect, useMemo } from "react";
import { getMediaUrl } from "@/lib/api";
import { usePublicSettings } from "@/hooks/usePublicSettings";

const LOGO_URL = "https://res.cloudinary.com/dwkelokhv/image/upload/f_auto,q_auto,w_800/v1770837165/krivvas26-logo_zoyxul.png";

const HeroSection = () => {
  const { isAuthenticated } = useAuth();
  const { data: eventsData } = useEvents();
  const events = eventsData?.events || [];
  const [heroVideo, setHeroVideo] = useState("");
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const [isLive, setIsLive] = useState(false);
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(35);
  const springX = useSpring(pointerX, { stiffness: 140, damping: 22 });
  const springY = useSpring(pointerY, { stiffness: 140, damping: 22 });
  const spotlightBg = useMotionTemplate`radial-gradient(circle at ${springX}% ${springY}%, rgba(255,255,255,0.03), transparent 55%)`;
  const logoParallaxX = useTransform(springX, [0, 100], [-10, 10]);
  const logoParallaxY = useTransform(springY, [0, 100], [-6, 6]);
  const contentParallaxX = useTransform(springX, [0, 100], [-8, 8]);
  const contentParallaxY = useTransform(springY, [0, 100], [-4, 4]);

  const totalEventsCount = events?.length || 0;
  const resolvedHeroVideo = heroVideo ? getMediaUrl(heroVideo) : "";
  const hasValidHeroVideo = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(resolvedHeroVideo);

  const highlights = [
    { icon: <Zap className="w-5 h-5" />, label: `${totalEventsCount > 0 ? totalEventsCount : "15"}+ Events`, color: "text-yellow-400" },
    { icon: <Trophy className="w-5 h-5" />, label: "Rs. 3L+ Prizes", color: "text-primary" },
    { icon: <Users className="w-5 h-5" />, label: "2k+ Attendees", color: "text-secondary" },
  ];

  const { data: publicSettings } = usePublicSettings();

  useEffect(() => {
    if (publicSettings?.hero_video_url) {
      setHeroVideo(publicSettings.hero_video_url);
    }
  }, [publicSettings]);

  useEffect(() => {
    const targetDate = new Date(2026, 2, 13, 9, 0, 0).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance <= 0) {
        setIsLive(true);
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
    };

    const timer = setInterval(updateTimer, 1000);
    updateTimer();

    return () => clearInterval(timer);
  }, []);

  const handleHeroPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    pointerX.set(Math.min(100, Math.max(0, x)));
    pointerY.set(Math.min(100, Math.max(0, y)));
  };

  const resetHeroPointer = () => {
    pointerX.set(50);
    pointerY.set(35);
  };

  return (
    <section
      id="home"
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-background"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={resetHeroPointer}
    >
      <div className="absolute inset-0 z-0 overflow-hidden">

        {/* ── Animated floating orbs (pure CSS for GPU compositing) ── */}
        <div className="hero-orb hero-orb--primary absolute top-[15%] left-[10%] w-[35vw] h-[35vw] max-w-[500px] max-h-[500px] rounded-full bg-primary/[0.08] blur-[80px] pointer-events-none" />
        <div className="hero-orb hero-orb--secondary absolute bottom-[10%] right-[5%] w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] rounded-full bg-secondary/[0.07] blur-[80px] pointer-events-none" />
        <div className="hero-orb hero-orb--accent absolute top-[40%] right-[20%] w-[25vw] h-[25vw] max-w-[350px] max-h-[350px] rounded-full bg-violet-500/[0.06] blur-[60px] pointer-events-none" />

        {/* ── Pulsing center glow ── */}
        <div className="hero-pulse absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] rounded-full bg-gradient-to-br from-primary/20 via-transparent to-secondary/20 blur-[80px] pointer-events-none" />

        {/* ── Floating confetti particles (reduced to 6, CSS-only) ── */}
        {useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={`confetti-${i}`}
            className="hero-confetti absolute pointer-events-none z-[1]"
            style={{
              left: `${10 + (i * 14) % 80}%`,
              width: 8 + (i % 3) * 4,
              height: 8 + (i % 3) * 4,
              background: ["#c7ff2e", "#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#a78bfa"][i],
              borderRadius: i % 3 === 0 ? "50%" : i % 3 === 1 ? "2px" : "0",
              animationDelay: `${i * 1.8}s`,
              animationDuration: `${10 + (i % 3) * 3}s`,
            }}
          />
        )), [])}

        {/* ── Sparkle bursts (reduced to 4, CSS-only) ── */}
        {useMemo(() => [0, 1, 2, 3].map((i) => (
          <div
            key={`sparkle-${i}`}
            className="hero-sparkle absolute pointer-events-none"
            style={{
              left: `${15 + (i * 20) % 70}%`,
              top: `${20 + (i * 18) % 60}%`,
              animationDelay: `${i * 2.2}s`,
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 0L13.5 10.5L24 12L13.5 13.5L12 24L10.5 13.5L0 12L10.5 10.5L12 0Z"
                fill={["#c7ff2e", "#feca57", "#48dbfb", "#a78bfa"][i]}
                fillOpacity="0.8"
              />
            </svg>
          </div>
        )), [])}

        {/* ── Rotating geometric rings (CSS rotation) ── */}
        <div className="hero-rings absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vw] max-w-[1200px] max-h-[1200px] pointer-events-none z-[1] opacity-[0.08]">
          <div className="absolute inset-0 rounded-full border border-dashed border-primary/40" />
          <div className="absolute inset-[8%] rounded-full border border-dotted border-secondary/30" />
          <div className="absolute inset-[16%] rounded-full border border-dashed border-violet-400/20" />
        </div>

        {/* ── Floating emoji decorations (reduced to 4, CSS-only) ── */}
        {useMemo(() => ["🎭", "🎤", "💃", "🎪"].map((emoji, i) => (
          <div
            key={`emoji-${i}`}
            className="hero-emoji absolute text-2xl md:text-4xl pointer-events-none z-[1] opacity-40"
            style={{
              left: `${5 + i * 24}%`,
              top: `${15 + (i % 2) * 55}%`,
              animationDelay: `${i * 1.5}s`,
              animationDuration: `${6 + i}s`,
            }}
          >
            {emoji}
          </div>
        )), [])}

        {/* ── Wave animation at bottom (CSS-only) ── */}
        <div className="absolute bottom-0 left-0 right-0 h-32 overflow-hidden pointer-events-none z-[1]">
          <div
            className="hero-wave absolute bottom-0 w-[200%] h-full opacity-10"
            style={{
              background: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 120'%3E%3Cpath fill='%23c7ff2e' d='M0,60 C300,120 600,0 900,60 C1050,90 1150,90 1200,60 L1200,120 L0,120 Z'/%3E%3C/svg%3E\")",
              backgroundSize: "600px 100%",
              backgroundRepeat: "repeat-x",
            }}
          />
        </div>

        {/* ── Video layer (when admin sets a hero video) ── */}
        <div className={`absolute inset-0 w-full h-full pointer-events-none transition-all duration-1000 ${isVideoPlaying ? "opacity-100 brightness-100" : "opacity-60 brightness-[0.7]"} contrast-110`}>
          {hasValidHeroVideo && (
            <video
              key={resolvedHeroVideo}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              onPlaying={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onEnded={() => setIsVideoPlaying(false)}
              onError={() => setIsVideoPlaying(false)}
              className="w-full h-full object-cover"
            >
              <source src={resolvedHeroVideo} type="video/mp4" />
            </video>
          )}
        </div>

        {/* ── Dark overlay so text stays readable ── */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/65 to-[hsl(235,45%,5%)] pointer-events-none z-[2]" />

        {/* ── Lime top-center glow ── */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[55vw] h-[28vw] max-w-2xl bg-[radial-gradient(ellipse_at_top,rgba(199,255,46,0.11)_0%,transparent_70%)] pointer-events-none z-[2]" />

        {/* ── Dot grid ── */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.10] z-[2]"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(199,255,46,0.5) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        {/* ── Subtle noise grain ── */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.10] mix-blend-overlay z-[2]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "180px 180px",
          }}
        />

        {/* ── Animated scan line (CSS-only) ── */}
        <div className="hero-scanline absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary/30 to-transparent blur-[1px] pointer-events-none z-[2]" />

        {/* ── Diagonal shimmer sweep (CSS-only) ── */}
        <div className="hero-shimmer absolute inset-y-0 w-[30%] bg-gradient-to-r from-transparent via-white/[0.03] to-transparent skew-x-12 pointer-events-none z-[2]" />

        {/* ── Pointer spotlight ── */}
        <motion.div className="absolute inset-0 pointer-events-none z-[2]" style={{ backgroundImage: spotlightBg }} />
      </div>

      <div className="container mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-12 relative z-10 transition-all duration-500">
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-2.5">

          {/* Logo */}
          <div className="w-full flex items-end justify-center gap-0">

            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              style={{ x: logoParallaxX, y: logoParallaxY }}
              transition={{ type: "spring", stiffness: 70, damping: 15, delay: 0.1 }}
              className="relative group flex justify-center flex-1 lg:flex-none"
            >
              <img
                src={LOGO_URL}
                alt="KRIVVAS '26"
                width={640}
                height={360}
                decoding="async"
                // @ts-expect-error - valid HTML attribute, React does not have a typed camelCase version yet
                fetchpriority="high"
                className="w-[min(92vw,760px)] sm:w-[min(84vw,840px)] md:w-[min(72vw,900px)] lg:w-[min(52vw,800px)] h-auto mx-auto relative z-20 drop-shadow-[0_28px_55px_rgba(0,0,0,0.85)] transition-transform duration-700 hover:scale-[1.02]"
              />
              <h1 className="sr-only">KRIVVAS '26</h1>
            </motion.div>

          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ x: contentParallaxX, y: contentParallaxY }}
            transition={{
              delay: 0.3,
              duration: 0.6,
              ease: "easeOut"
            }}
            className="w-full max-w-4xl"
          >
            {!isLive ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 md:gap-4 w-full">
                {[
                  { label: "DAYS", value: timeLeft.days },
                  { label: "HRS", value: timeLeft.hours },
                  { label: "MIN", value: timeLeft.minutes },
                  { label: "SEC", value: timeLeft.seconds }
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="relative group/item overflow-hidden bg-[#0a0a0a]/60 backdrop-blur-md p-2 sm:p-4 md:p-6 rounded-xl border border-white/10 text-center hover:border-primary/40 hover:bg-[#0a0a0a]/80 transition-all duration-300 hover:scale-105"
                  >
                    <div className="text-lg sm:text-2xl md:text-5xl lg:text-6xl font-bold text-white leading-none mb-0.5 sm:mb-2 group-hover/item:text-primary transition-colors tabular-nums tracking-tighter font-mono-display">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="text-[7px] sm:text-[9px] md:text-xs font-semibold text-white/40 tracking-[0.18em] sm:tracking-[0.24em] uppercase transition-colors group-hover/item:text-white/60">
                      {item.label}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative py-8 md:py-10 text-center flex flex-col items-center gap-5 bg-[#0a0a0a]/60 backdrop-blur-md rounded-xl border border-white/10 px-6"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/40 blur-2xl animate-pulse rounded-full" />
                  <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-2xl">
                    <Play className="w-8 h-8 md:w-10 md:h-10 text-black fill-black ml-1" />
                  </div>
                </div>
                <div>
                  <h4 className="text-2xl md:text-3xl text-white uppercase tracking-wide font-heading">Festival Is Live!</h4>
                  <p className="text-white/60 text-xs md:text-sm font-medium mt-2">Head over to the main stage now.</p>
                </div>
                <Button
                  className="w-full max-w-sm mt-2 bg-white hover:bg-primary text-black hover:text-white font-semibold uppercase tracking-[0.16em] h-12 md:h-14 rounded-xl group transition-all duration-500"
                  asChild
                >
                  <Link to="/events">
                    Get Started
                    <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-2 transition-transform" />
                  </Link>
                </Button>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center gap-3 md:gap-4 mt-5 w-full max-w-2xl"
          >
            <div className="flex items-center gap-3 md:gap-4 group/info bg-[#0a0a0a]/60 backdrop-blur-md p-3 md:p-4 rounded-xl border border-white/10 hover:border-primary/30 transition-all flex-1 w-full">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover/info:bg-primary/20 transition-all shrink-0">
                <Calendar className="w-5 h-5 md:w-6 md:h-6 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-primary uppercase tracking-[0.24em] mb-0.5">Save The Date</span>
                <span className="text-sm md:text-base font-semibold text-white uppercase tracking-wide">March 13, 2026</span>
              </div>
            </div>
            <div className="flex items-center gap-3 md:gap-4 group/info bg-[#0a0a0a]/60 backdrop-blur-md p-3 md:p-4 rounded-xl border border-white/10 hover:border-secondary/30 transition-all flex-1 w-full">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-secondary/10 flex items-center justify-center group-hover/info:bg-secondary/20 transition-all shrink-0">
                <MapPin className="w-5 h-5 md:w-6 md:h-6 text-secondary" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-secondary uppercase tracking-[0.24em] mb-0.5">Location</span>
                <span className="text-sm md:text-base font-semibold text-white uppercase tracking-wide">Sona College, Salem</span>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between gap-8 pt-8 md:pt-12 w-full">
            <div className="max-w-3xl text-center lg:text-left space-y-5">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <span className="inline-flex items-center rounded-full border border-secondary/50 bg-secondary/10 px-4 py-1 text-xs uppercase tracking-[0.2em] text-secondary">
                  National Cultural Festival 2026
                </span>
                <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl xl:text-6xl text-white tracking-tight leading-[1.02] mb-3 font-heading">
                  Where <span className="text-primary">Culture</span> Meets <span className="text-secondary">Competition</span>
                </h2>
                <p className="text-sm md:text-lg text-white/70 font-medium max-w-2xl px-2 lg:px-0 leading-relaxed">
                  Join KRIVVAS&apos;26 for stage battles, live workshops, and high-energy finals built for performers,
                  creators, and teams from across India.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap justify-center lg:justify-start gap-2.5 md:gap-3"
              >
                {highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-3 px-3.5 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl bg-white/[0.03] border border-white/10 backdrop-blur-xl hover:bg-white/[0.08] transition-all cursor-default group">
                    <div className={`${h.color} group-hover:scale-110 transition-transform duration-500 scale-90`}>{h.icon}</div>
                    <span className="text-[9px] md:text-[10px] font-semibold text-white uppercase tracking-[0.18em]">{h.label}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right side: CTA buttons only */}
            <div className="flex flex-col items-center gap-6 w-full lg:w-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ x: contentParallaxX, y: contentParallaxY }}
                transition={{ delay: 0.6, type: "spring", stiffness: 100 }}
                className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto"
              >
                {!isAuthenticated && (
                  <Button
                    variant="hero"
                    size="xl"
                    className="group h-14 md:h-16 w-full sm:w-auto px-8 md:px-12 text-base md:text-lg font-semibold uppercase tracking-[0.18em] rounded-xl md:rounded-2xl shadow-[0_15px_35px_rgba(var(--primary),0.3)] hover:shadow-primary/50 transition-all duration-500"
                    asChild
                  >
                    <Link to="/register">
                      Apply Now
                      <ArrowRight className="ml-3 w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-2 transition-transform duration-300" />
                    </Link>
                  </Button>
                )}
                <Button
                  variant="heroOutline"
                  size="xl"
                  className="group h-14 md:h-16 w-full sm:w-auto px-8 md:px-12 text-base md:text-lg font-semibold uppercase tracking-[0.18em] rounded-xl md:rounded-2xl backdrop-blur-md border border-white/20 hover:bg-white/10 transition-all duration-500 flex items-center"
                  asChild
                >
                  <Link to="/events">
                    Explore Events
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;