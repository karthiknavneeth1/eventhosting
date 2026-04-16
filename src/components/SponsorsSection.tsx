import { motion } from "framer-motion";
import { Handshake, ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPublicSponsors, getMediaUrl, Sponsor } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

const TIER_STYLES: Record<string, { heading: string; border: string; glow: string; size: string }> = {
  title: {
    heading: "Title Sponsor",
    border: "border-yellow-500/30 hover:border-yellow-400/50",
    glow: "shadow-yellow-500/10 hover:shadow-yellow-500/20",
    size: "w-full max-w-md"
  },
  gold: {
    heading: "Gold Sponsors",
    border: "border-amber-500/20 hover:border-amber-400/40",
    glow: "shadow-amber-500/5 hover:shadow-amber-500/15",
    size: "w-64 md:w-80"
  },
  silver: {
    heading: "Silver Sponsors",
    border: "border-slate-400/20 hover:border-slate-300/40",
    glow: "shadow-slate-400/5 hover:shadow-slate-400/10",
    size: "w-52 md:w-64"
  },
  bronze: {
    heading: "Bronze Sponsors",
    border: "border-orange-700/20 hover:border-orange-600/35",
    glow: "shadow-orange-700/5 hover:shadow-orange-700/10",
    size: "w-44 md:w-56"
  }
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: "easeOut" as const } }
};

const SponsorsSection = () => {
  const { data: sponsors, isLoading } = useQuery({
    queryKey: ["sponsors-public"],
    queryFn: getPublicSponsors,
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <section className="py-20 bg-black">
        <div className="container mx-auto px-4 text-center">
          <Skeleton className="h-10 w-56 mx-auto mb-12 bg-white/5" />
          <div className="flex justify-center flex-wrap gap-6">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="w-48 h-28 rounded-2xl bg-white/5" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!sponsors || sponsors.length === 0) return null;

  // Group sponsors by tier in display order
  const tiers = ["title", "gold", "silver", "bronze"] as const;
  const grouped = tiers.reduce((acc, tier) => {
    const items = sponsors.filter(s => s.tier === tier);
    if (items.length > 0) acc.push({ tier, items });
    return acc;
  }, [] as { tier: string; items: Sponsor[] }[]);

  if (grouped.length === 0) return null;

  return (
    <section className="relative py-16 md:py-24 bg-black overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(73,255,0,0.02)_0%,transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)', backgroundSize: '44px 44px' }} />
      </div>

      {/* Section fades */}
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none" />

      <div className="container mx-auto px-4 relative z-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 md:mb-16"
        >
          <div className="inline-flex items-center gap-2 mb-4">
            <Handshake className="w-4 h-4 text-primary" />
            <span className="text-primary/80 font-bold uppercase tracking-[0.35em] text-[10px] md:text-xs">
              Proudly Supported By
            </span>
            <Handshake className="w-4 h-4 text-primary" />
          </div>
          <h2 className="text-[8vw] sm:text-5xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none font-heading">
            Our <span className="text-gradient">Sponsors</span>
          </h2>
        </motion.div>

        {/* Tiered Sponsor Groups */}
        <div className="space-y-12 md:space-y-16">
          {grouped.map(({ tier, items }) => {
            const style = TIER_STYLES[tier];
            return (
              <div key={tier} className="space-y-5">
                {/* Tier Label */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  className="flex items-center justify-center gap-3"
                >
                  <span className="h-px flex-1 max-w-[80px] bg-white/10" />
                  <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-white/30">
                    {style.heading}
                  </span>
                  <span className="h-px flex-1 max-w-[80px] bg-white/10" />
                </motion.div>

                {/* Sponsor Cards */}
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-40px" }}
                  className="flex flex-wrap justify-center gap-5 md:gap-6"
                >
                  {items.map(sponsor => (
                    <motion.div
                      key={sponsor.id}
                      variants={itemVariants}
                      className={style.size}
                    >
                      <SponsorCard sponsor={sponsor} tier={tier} />
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const SponsorCard = ({ sponsor, tier }: { sponsor: Sponsor; tier: string }) => {
  const style = TIER_STYLES[tier];
  const isTitle = tier === "title";

  const content = (
    <div
      className={`group relative flex flex-col items-center justify-center rounded-2xl ${isTitle ? "p-8 md:p-10" : "p-5 md:p-6"} border ${style.border} bg-white/[0.02] backdrop-blur-sm shadow-lg ${style.glow} transition-all duration-500 hover:bg-white/[0.04] h-full`}
    >
      {/* Logo */}
      {sponsor.logo ? (
        <img
          src={getMediaUrl(sponsor.logo)}
          alt={sponsor.name}
          className={`${tier === "title"
              ? "h-36 md:h-48"
              : tier === "gold"
                ? "h-28 md:h-36"
                : tier === "silver"
                  ? "h-22 md:h-28"
                  : "h-18 md:h-24"
            } w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-105 filter brightness-90 group-hover:brightness-110`}
        />
      ) : (
        <div className={`${isTitle ? "text-xl md:text-2xl" : "text-base md:text-lg"} font-bold text-white/60 group-hover:text-white/80 transition-colors text-center`}>
          {sponsor.name}
        </div>
      )}

      {/* Name (below logo) */}
      {sponsor.logo && (
        <p className={`${isTitle ? "mt-4 text-sm md:text-base" : "mt-3 text-xs md:text-sm"} font-semibold text-white/40 group-hover:text-white/60 transition-colors tracking-wide text-center`}>
          {sponsor.name}
        </p>
      )}

      {/* External link indicator */}
      {sponsor.website && (
        <ExternalLink className="absolute top-2.5 right-2.5 w-3 h-3 text-white/10 group-hover:text-white/30 transition-colors" />
      )}
    </div>
  );

  if (sponsor.website) {
    return (
      <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className="block h-full">
        {content}
      </a>
    );
  }

  return content;
};

export default SponsorsSection;
