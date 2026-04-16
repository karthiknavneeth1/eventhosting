import { motion } from "framer-motion";
import { Calendar, MapPin, Users, ArrowRight, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface EventCardProps {
  id: string;
  title: string;
  category: string;
  date: string;
  venue: string;
  participants: string;
  image: string;
  description?: string;
  price?: number;
  isOnline?: boolean;
  isFeatured?: boolean;
  isRegistered?: boolean;
  registrationStatus?: string;
}

const EventCard = ({
  id,
  title,
  category,
  date,
  venue,
  participants,
  image,
  description,
  price,
  isOnline = false,
  isFeatured = false,
  isRegistered = false,
  registrationStatus = "registered",
}: EventCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -12, scale: 1.01 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className={`relative overflow-hidden rounded-[2rem] shadow-xl h-full transition-all duration-500 hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)] ${
        isFeatured 
          ? "border-2 border-primary shadow-[0_0_25px_rgba(73,255,0,0.15)]" 
          : "border border-white/5 hover:border-primary/50"
      }`}
    >
      <Link
        to={`/events/${id}`}
        aria-label={`View details for ${title}`}
        className="group block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
      {/* Premium Glow for Featured Items */}
      {isFeatured && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 pointer-events-none z-10" />
      )}

      {/* Image Overlay logic for consistent look */}
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-colors duration-500 z-10" />

      {/* Background Image */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110"
        style={{ backgroundImage: `url(${image})` }}
      />

      {/* Dynamic Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent z-20" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/80 to-transparent z-20 opacity-90" />

      {/* Content */}
      <div
        className={`relative z-30 p-4 md:p-6 h-full flex flex-col justify-end min-h-[300px] ${
          isFeatured ? "min-h-[380px] md:min-h-[340px]" : "md:min-h-[320px]"
        }`}
      >
        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap gap-2 z-40">
          <span className="px-2.5 py-1 text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-black rounded-lg bg-primary text-black shadow-[0_4px_12px_rgba(73,255,0,0.3)] border border-primary/20 font-heading">
            {category}
          </span>
          {isOnline && (
            <span className="px-2.5 py-1 text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-black rounded-lg bg-blue-500 text-white shadow-[0_4px_12px_rgba(59,130,246,0.3)] border border-blue-400/20 font-heading">
              Online
            </span>
          )}
          {price !== undefined && (
            <span className="px-2.5 py-1 text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-black rounded-lg bg-white/10 backdrop-blur-md text-white border border-white/20 font-heading">
              {price === 0 ? "Free" : `Rs. ${price}`}
            </span>
          )}
          {isRegistered && (
            <span className={`px-2.5 py-1 text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-black rounded-lg shadow-lg flex items-center gap-1.5 border font-heading ${
              registrationStatus === 'checked_in' 
                ? 'bg-green-500/10 text-green-400 border-green-500/30 backdrop-blur-md' 
                : 'bg-blue-500/10 text-blue-400 border-blue-500/30 backdrop-blur-md'
            }`}>
              <UserCheck size={10} />
              <span className="hidden xs:inline">{registrationStatus === 'checked_in' ? 'Checked In' : 'Registered'}</span>
              <span className="xs:hidden">{registrationStatus === 'checked_in' ? 'In' : 'Reg'}</span>
            </span>
          )}
          {isFeatured && (
            <span className="px-2.5 py-1 text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-black rounded-lg bg-primary/10 backdrop-blur-md text-primary border border-primary/30 flex items-center gap-1.5 animate-pulse shadow-[0_4px_12px_rgba(73,255,0,0.2)] font-heading">
              <Sparkles size={10} />
              Featured
            </span>
          )}
        </div>

        {/* Title & Info */}
        <div className="transform transition-transform duration-500 group-hover:-translate-y-2">
          <h3
            className={`font-black mb-2 text-white leading-[1.1] transition-colors group-hover:text-primary font-heading uppercase tracking-tight ${
              isFeatured ? "text-lg md:text-2xl" : "text-base md:text-xl"
            }`}
          >
            {title}
          </h3>

          {description && (
            <p className={`text-white/60 font-medium mb-4 line-clamp-2 standout-text leading-relaxed ${
              isFeatured ? "text-[11px] md:text-sm max-w-xl" : "text-[10px]"
            }`}>
              {description}
            </p>
          )}

          <div className="flex flex-wrap gap-x-3 gap-y-2 mb-4 text-[9px] md:text-[10px] font-bold text-white/90 uppercase tracking-widest font-heading">
            <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10">
              <Calendar className="w-3 h-3 text-primary" />
              <span>{date}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/5 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10">
              <MapPin className="w-3 h-3 text-secondary" />
              <span className="truncate max-w-[80px]">{isOnline ? "Online" : venue}</span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
             <div className="flex items-center gap-2">
               {participants && (
                 <>
                   <div className="flex -space-x-1.5">
                     {[1,2,3].map(i => (
                       <div key={i} className="w-5 h-5 md:w-6 md:h-6 rounded-full border border-black bg-muted flex items-center justify-center text-[7px] md:text-[8px] font-black">
                         {String.fromCharCode(64 + i)}
                       </div>
                     ))}
                   </div>
                   <span className="text-[9px] md:text-[10px] font-black text-white/40 tracking-tight uppercase whitespace-nowrap font-heading">
                     {participants} joined
                   </span>
                 </>
               )}
             </div>

             <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-primary flex items-center justify-center text-black shadow-[0_0_15px_rgba(73,255,0,0.3)] group-hover:scale-110 group-hover:rotate-[-45deg] transition-all duration-500">
               <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
             </div>
          </div>
        </div>
      </div>

      {/* Decorative inner glow hover */}
      <div className="absolute inset-0 border-[1px] border-white/0 group-hover:border-white/20 rounded-[2rem] transition-colors duration-500 pointer-events-none z-40" />
      </Link>
    </motion.div>
  );
};

export default EventCard;

