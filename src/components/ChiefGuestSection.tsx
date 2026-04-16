import { motion } from "framer-motion";
import { useRef } from "react";
import { Calendar, Mic2, Clapperboard, Sparkles, Star } from "lucide-react";
import { usePublicSettings } from "@/hooks/usePublicSettings";
import { getMediaUrl } from "@/lib/api";

/* ─────────────────────────────────────────────────────────────────
   SPLIT-SCREEN CINEMATIC SHOWCASE
   • Two full-bleed photo halves — no card borders
   • Glowing vertical divider with diamond centre piece
   • Names float over photos with accent glow text
   • Scroll-driven zoom-out on photo mount
   • Animated spotlight sweep per half
───────────────────────────────────────────────────────────────── */

interface GuestHalfProps {
  name: string;
  designation?: string;
  description?: string;
  photoUrl?: string | null;
  role?: string;
  eventDate?: string;
  side: "left" | "right";
  index: number;
}

const GuestHalf = ({
  name, designation, description, photoUrl, role, eventDate, side, index,
}: GuestHalfProps) => {
  const isLeft = side === "left";

  const accent = isLeft
    ? {
        text: "#fbbf24",
        glow: "rgba(251,191,36,0.6)",
        dimGlow: "rgba(251,191,36,0.14)",
        icon: <Clapperboard className="w-3 h-3" />,
        bar: "bg-amber-400",
      }
    : {
        text: "#a78bfa",
        glow: "rgba(167,139,250,0.6)",
        dimGlow: "rgba(167,139,250,0.14)",
        icon: <Mic2 className="w-3 h-3" />,
        bar: "bg-violet-400",
      };

  return (
    <motion.div
      initial={{ opacity: 0, x: isLeft ? -100 : 100 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: index * 0.14 }}
      className="relative flex-1 min-h-[70vh] md:min-h-[88vh] overflow-hidden group"
    >
      {/* ── Photo — zoom-out on enter ── */}
      {photoUrl && (
        <motion.img
          src={photoUrl}
          alt={name}
          initial={{ scale: 1.15 }}
          whileInView={{ scale: 1.0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.14 }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* subtle dark base */}
      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors duration-700" />

      {/* inner-edge gradient so halves contrast each other */}
      <div
        className="absolute inset-0"
        style={{
          background: isLeft
            ? "linear-gradient(to right, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)"
            : "linear-gradient(to left,  rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 100%)",
        }}
      />

      {/* bottom + top page fades */}
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#050505] to-transparent pointer-events-none" />

      {/* hover colour wash */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at ${isLeft ? "85% 65%" : "15% 65%"}, ${accent.dimGlow} 0%, transparent 60%)`,
        }}
      />

       

      {/* ── Text block — bottom inner edge ── */}
      <div
        className={`absolute bottom-10 ${isLeft ? "right-8 text-right items-end" : "left-8 text-left items-start"} flex flex-col gap-2 max-w-[280px]`}
      >
        {/* eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.14 + 0.58, duration: 0.4 }}
          className="text-[8px] font-black uppercase tracking-[0.32em] text-white/35"
        >
          Guest of Honour
        </motion.p>

        {/* accent bar */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.14 + 0.62, duration: 0.45 }}
          className={`h-[2px] w-10 rounded-full ${accent.bar} ${isLeft ? "self-end" : "self-start"}`}
          style={{ boxShadow: `0 0 12px ${accent.glow}` }}
        />

        {/* name */}
        <motion.h3
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.14 + 0.68, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-[2.2rem] md:text-[2.8rem] lg:text-[3.2rem] font-black tracking-tight leading-[0.88]"
          style={{ color: accent.text, textShadow: `0 0 45px ${accent.glow}, 0 4px 24px rgba(0,0,0,0.8)` }}
        >
          {name}
        </motion.h3>

        {/* designation */}
        {designation && (
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.14 + 0.78 }}
            className="text-white/50 text-xs font-semibold tracking-wide"
          >
            {designation}
          </motion.p>
        )}

        {/* description */}
        {description && (
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.14 + 0.84 }}
            className="text-white/30 text-[11px] leading-relaxed line-clamp-2"
          >
            {description}
          </motion.p>
        )}

        {/* date */}
        {eventDate && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.14 + 0.9 }}
            className="inline-flex items-center gap-1.5 bg-black/45 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-1.5"
          >
            <Calendar className="w-3 h-3 text-white/35" />
            <span className="text-white/50 text-[10px] font-medium">{eventDate}</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

/* ─── Section ────────────────────────────────────────────────────── */
const ChiefGuestSection = () => {
  const { data: settings } = usePublicSettings();
  const sectionRef = useRef<HTMLElement>(null);

  if (!settings || settings.chief_guest_enabled !== "true" || !settings.chief_guest_name) {
    return null;
  }

  const {
    chief_guest_name, chief_guest_designation, chief_guest_description,
    chief_guest_photo, chief_guest_event_date,
    guest2_name, guest2_designation, guest2_description, guest2_photo, guest2_role,
  } = settings;

  const photo1 = chief_guest_photo ? getMediaUrl(chief_guest_photo) : null;
  const photo2 = guest2_photo      ? getMediaUrl(guest2_photo)      : null;
  const hasGuest2 = !!guest2_name;

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-[#050505]">

      {/* Page-blend fades */}
      <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-background to-transparent z-20 pointer-events-none" />
      <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-background to-transparent z-20 pointer-events-none" />

      {/* ── Floating header ── */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.85 }}
        className="relative z-10 flex flex-col items-center pt-20 pb-2 pointer-events-none select-none"
      >
       

        {/* giant display title */}
        <h2
          className="text-[13vw] sm:text-8xl md:text-[9rem] font-black uppercase tracking-tighter leading-none font-heading"
        >
          <span
            style={{
              background: "linear-gradient(to bottom, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.15) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {hasGuest2 ? "KRIVVAS " : "CHIEF "}
          </span>
          <span
            style={{
              WebkitTextStroke: "1.5px rgba(251,191,36,0.8)",
              WebkitTextFillColor: "transparent",
            }}
          >
            {hasGuest2 ? "STARS" : "GUEST"}
          </span>
        </h2>

        {/* star row */}
        <div className="flex items-center gap-3 mt-3 mb-8 opacity-35">
          {[...Array(7)].map((_, i) => (
            <Star
              key={i}
              className="fill-amber-400 text-amber-400"
              style={{ width: i === 3 ? 14 : 8, height: i === 3 ? 14 : 8 }}
            />
          ))}
        </div>
      </motion.div>

      {/* ── Split screen ── */}
      <div className={`relative flex flex-col ${hasGuest2 ? "md:flex-row" : ""}`}>

        <GuestHalf
          name={chief_guest_name}
          designation={chief_guest_designation}
          description={chief_guest_description}
          photoUrl={photo1}
          eventDate={chief_guest_event_date}
          side="left"
          index={0}
        />

        {hasGuest2 && (
          <GuestHalf
            name={guest2_name}
            designation={guest2_designation}
            description={guest2_description}
            photoUrl={photo2}
            side="right"
            index={1}
          />
        )}
      </div>
    </section>
  );
};

export default ChiefGuestSection;
